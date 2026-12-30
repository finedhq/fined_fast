# Requests to buy the WinterArc certificate (migration 038): ₹199, or ₹99 for
# E-Cell RBU (ECP), FCC VJTI and FinEd community members (owner, 30 Dec 2026). There is no
# payment gateway: the member asks for it, the FinEd team sends them the UPI QR,
# and an admin marks the request paid, which unlocks the certificate
# (certificates.winterarc_state).
#
#   Member   POST /winterarc/certificate/request             ask for it (needs 18 days)
#   Admin    GET  /winterarc/admin/certificate-requests      everyone who asked
#   Admin    POST /winterarc/admin/certificate-requests/{id}/step   contacted / paid / undo
#
# Paying unlocks the certificate and nothing else: no FinCoins, points, boards
# or prizes. No bank or UPI details are kept.
import asyncio
from datetime import datetime, timezone
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.config import settings
from app.dependencies import AuthUser, get_current_user, require_admin
from app.integrations.supabase_client import supabase
from app.routes import winterarc_coins as store
from app.routes import winterarc_days as days_api
from app.routes.winterarc_rewards import _all_people, mask_phone, normalize_phone
from app.services import winterarc_coins as C
from app.services.winterarc_ecp import PARTNERS
from app.services.notification_service import notification_service

router = APIRouter(prefix="/winterarc", tags=["WinterArc"])

TABLE = "winterarc_certificate_requests"
PRICE = 199  # rupees; the site shows WINTERARC.certificatePrice
PARTNER_PRICE = 99  # clubs and the FinEd community; the site shows certificatePartnerPrice
DISCOUNT_LABELS = {"ecell_rbu": "ECP discount", "fcc_vjti": "FCC discount",
                   "fined_community": "FinEd community discount"}
COLUMNS = "id, email, email_canonical, phone, amount_rupees, requested_at, contacted_at, contacted_by, paid_at, paid_by"


class StepRequest(BaseModel):
    step: str = Field(pattern="^(contacted|paid|undo)$")


def price_for(heard_from: Optional[str]) -> tuple:
    """(rupees, discount label or None). A club member is whoever picked the
    club when joining, or was marked by an admin (services/winterarc_ecp.py);
    the team checks the club's list before sending the QR. The price follows
    that mark until the request is paid."""
    label = DISCOUNT_LABELS.get(heard_from)
    return (PARTNER_PRICE, label) if label else (PRICE, None)


def _heard(email: str) -> Optional[str]:
    return (days_api._member(email) or {}).get("heard_from")


def request_status(r: Optional[dict]) -> Optional[str]:
    if not r:
        return None
    if r.get("paid_at"):
        return "paid"
    return "contacted" if r.get("contacted_at") else "requested"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def find(email: str) -> Optional[dict]:
    """This inbox's request (any spelling of it), or None."""
    rows = (supabase.from_(TABLE).select(COLUMNS).eq("email_canonical", days_api.canonical_email(email))
            .limit(1).execute().data or [])
    return rows[0] if rows else None


def has_paid(email: str) -> bool:
    """False, not an error, if the table can't be read (038 not run yet)."""
    try:
        return request_status(find(email)) == "paid"
    except Exception as exc:
        print(f"[winterarc] certificate requests unavailable (migration 038?): {exc}")
        return False


def member_view(email: str) -> dict:
    """For the wallet. enabled is False (no button) before 038 has run."""
    try:
        r = find(email)
        price, discount = price_for(_heard(email))
    except Exception as exc:
        print(f"[winterarc] certificate requests unavailable (migration 038?): {exc}")
        return {"enabled": False, "status": None, "price": PRICE, "full_price": PRICE, "discount": None}
    return {"enabled": True, "status": request_status(r), "price": price, "full_price": PRICE, "discount": discount,
            "phone": mask_phone(r.get("phone")) if r else None}


def _coin_canons() -> set:
    """Inboxes that unlocked the certificate with FinCoins."""
    rows = (supabase.from_(store.REDEMPTIONS).select("email").eq("item", C.CERT_ITEM).execute().data or [])
    return {days_api.canonical_email(r.get("email") or "") for r in rows}


def _issued_canons() -> set:
    """Inboxes whose WinterArc certificate has been made (name confirmed)."""
    course = (supabase.from_("courses").select("id").eq("slug", settings.WINTERARC_COURSE_SLUG)
              .limit(1).execute().data or [])
    if not course:
        return set()
    rows = supabase.from_("certificates").select("email").eq("course_id", course[0]["id"]).execute().data or []
    return {days_api.canonical_email(r.get("email") or "") for r in rows}


# --- The member --------------------------------------------------------------

def _request(email: str):
    try:
        existing = find(email)
    except Exception as exc:
        print(f"[winterarc] certificate requests unavailable (migration 038?): {exc}")
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Couldn't send your request right now. Please try again in a minute.")
    if existing:  # a second click, or another login of the same inbox
        return
    if days_api.canonical_email(email) in _coin_canons():
        raise HTTPException(status.HTTP_409_CONFLICT, "You've already unlocked your certificate with FinCoins.")
    done = store.days_done(email)
    left = C.cert_days_left(done)
    if left:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            f"The certificate needs {C.CERT_MIN_DAYS} of 30 days done. You've done {done}, so {left} more to go.")
    phone = normalize_phone(store._phone_on_file(email))
    if not phone:
        raise HTTPException(status.HTTP_409_CONFLICT, "Add your mobile number first, so we can send you the payment QR.")
    try:
        supabase.from_(TABLE).insert([{"email": email, "email_canonical": days_api.canonical_email(email),
                                       "phone": phone, "amount_rupees": price_for(_heard(email))[0]}]).execute()
    except Exception:
        if not find(email):  # not a double click that won the race
            raise


@router.post("/certificate/request")
async def request_certificate(user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    await asyncio.to_thread(days_api._require_member, user, email)
    await asyncio.to_thread(_request, email)
    return {"ok": True, "wallet": await asyncio.to_thread(store.wallet, email)}


# --- Admin -------------------------------------------------------------------

def _admin_list() -> dict:
    rows = (supabase.from_(TABLE).select(COLUMNS).order("requested_at", desc=True).limit(1000).execute().data or [])
    people = {days_api.canonical_email(p["email"]): p for p in _all_people()} if rows else {}
    coins = _coin_canons() if rows else set()
    issued = _issued_canons() if rows else set()
    out, counts = [], {}
    for r in rows:
        canon = r["email_canonical"]
        p = people.get(canon) or {}
        st = request_status(r)
        price, discount = price_for(p.get("heard_from"))
        if st != "paid" and canon in coins:
            st = "coins"  # unlocked it with FinCoins since asking: nothing to collect
        counts[st] = counts.get(st, 0) + 1
        out.append({**r, "status": st, "phone": normalize_phone(p.get("phone")) or r.get("phone"),
                    "amount_rupees": r["amount_rupees"] if st == "paid" else price, "club_discount": discount,
                    "person_id": p.get("id"), "name": p.get("name"), "college": p.get("college"),
                    # clubs have a member list to check before sending the QR
                    "check_club": p.get("heard_from") in PARTNERS,
                    "issued": canon in issued})
    return {"enabled": True, "price": PRICE, "counts": counts, "requests": out}


@router.get("/admin/certificate-requests")
async def list_requests(user: AuthUser = Depends(require_admin)):
    try:
        await asyncio.to_thread(lambda: supabase.from_(TABLE).select("id").limit(1).execute())
    except Exception as exc:
        print(f"[winterarc] certificate requests unavailable (migration 038?): {exc}")
        return {"enabled": False, "price": PRICE, "counts": {}, "requests": []}
    return await asyncio.to_thread(_admin_list)


def _step(request_id: str, step: str, admin: str) -> Optional[str]:
    """Apply one step. Returns the email to notify when it was just paid."""
    rows = supabase.from_(TABLE).select(COLUMNS).eq("id", request_id).limit(1).execute().data or []
    if not rows:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such request.")
    r, now = rows[0], _now()
    st = request_status(r)
    if step == "undo":
        if st == "requested":
            raise HTTPException(status.HTTP_409_CONFLICT, "Nothing to undo.")
        if st == "paid":
            if r["email_canonical"] in _issued_canons():
                raise HTTPException(status.HTTP_409_CONFLICT, "They've already made their certificate, so this can't be undone.")
            change = {"paid_at": None, "paid_by": None}
        else:
            change = {"contacted_at": None, "contacted_by": None}
    elif st == "paid":
        return None  # already done, e.g. a double click
    elif r["email_canonical"] in _coin_canons():
        raise HTTPException(status.HTTP_409_CONFLICT, "They've already unlocked it with FinCoins. Don't take a payment.")
    elif step == "contacted":
        change = {"contacted_at": now, "contacted_by": admin}
    else:
        days_api._cache.pop(("member", r["email"]), None)  # the club mark may have just changed
        change = {"paid_at": now, "paid_by": admin, "amount_rupees": price_for(_heard(r["email"]))[0]}
        if st == "requested":
            change.update({"contacted_at": now, "contacted_by": admin})
    supabase.from_(TABLE).update(change).eq("id", request_id).execute()
    return r["email"] if step == "paid" else None


@router.post("/admin/certificate-requests/{request_id}/step")
async def request_step(request_id: str, body: StepRequest, user: AuthUser = Depends(require_admin)):
    email = await asyncio.to_thread(_step, request_id, body.step, user.email)
    if email:
        text = "Payment received. Your WinterArc certificate is unlocked. Open the FinCoins Store to get it."
        try:
            await asyncio.to_thread(notification_service.send, email, text, f"{store.STORE_PATH}#certificate")
        except Exception as exc:  # it's unlocked anyway; the store shows it
            print(f"[ERROR] certificate notification to {email} failed: {exc}")
    return {"ok": True}
