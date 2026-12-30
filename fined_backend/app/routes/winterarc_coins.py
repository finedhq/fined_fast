# WinterArc Phase 2: FinCoins wallet and store (migrations 030 + 032). Rules:
# services/winterarc_coins.py.
#
#   Member   GET  /winterarc/wallet              my FinCoins and the store, with
#                                                how many coins each reward needs
#   Member   POST /winterarc/store/redeem        spend coins on a reward
#   Anyone   GET  /winterarc/store/feed          latest redemptions: first name,
#                                                college, reward (no email/phone)
#   Admin    GET  /winterarc/admin/store         items, weekly stock, redeemed
#   Admin    PUT  /winterarc/admin/store/stock   set one item's stock for a week
#   Admin    PUT  /winterarc/admin/store/item    switch a reward on or off
#
# Works before migration 030 has run: the wallet then answers {"enabled": false}
# and the hub shows no wallet. Before 032 has run, redeeming answers 503.
import asyncio
import re
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.dependencies import AuthUser, get_current_user, require_admin
from app.integrations.supabase_client import supabase
from app.routes import winterarc_days as days_api
from app.routes.winterarc_rewards import CLAIM_PATH, mask_phone
from app.services import winterarc_coins as C
from app.services.notification_service import notification_service

router = APIRouter(prefix="/winterarc", tags=["WinterArc"])

ITEMS = "winterarc_store_items"
STOCK = "winterarc_store_stock"
REDEMPTIONS = "winterarc_store_redemptions"
STORE_PATH = "/fincoins"


class RedeemRequest(BaseModel):
    item: str = Field(min_length=1, max_length=40)


class StockRequest(BaseModel):
    item: str = Field(min_length=1, max_length=40)
    week_no: int = Field(ge=1, le=3)
    stock: int = Field(ge=0, le=10000)


class ItemRequest(BaseModel):
    item: str = Field(min_length=1, max_length=40)
    active: bool


def _items(fresh: bool = False) -> list:
    return days_api._cached(
        ("store_items",),
        lambda: supabase.from_(ITEMS).select("key, name, prize, cost, per_person, limited, sort, active")
        .execute().data or [],
        fresh,
    )


def _store_rows(fresh: bool = False) -> tuple:
    """(stock rows, every redemption as email + item + week). The store is
    small (a few hundred redemptions at most), so it is read whole and cached
    for a minute; a redeem clears the cache."""
    def load():
        stock = supabase.from_(STOCK).select("item, week_no, stock").execute().data or []
        used = supabase.from_(REDEMPTIONS).select("email, item, week_no").execute().data or []
        # each redeemer's phone, so one number shares the per-person limits (as in 032)
        canons = sorted({days_api.canonical_email(r.get("email") or "") for r in used})
        phones = {}
        if canons:
            rows = (supabase.from_(days_api.WAITLIST).select("email_canonical, phone")
                    .in_("email_canonical", canons).execute().data or [])
            for w in rows:
                p = _phone10(w.get("phone"))
                if p:
                    phones.setdefault(w["email_canonical"], set()).add(p)
        for r in used:
            r["phones"] = phones.get(days_api.canonical_email(r.get("email") or ""), set())
        return stock, used
    return days_api._cached(("store_rows",), load, fresh)


def _phone10(phone: Optional[str]) -> Optional[str]:
    digits = re.sub(r"\D", "", phone or "")[-10:]
    return digits if len(digits) == 10 else None


def _my_phones(email: str) -> set:
    rows = (supabase.from_(days_api.WAITLIST).select("phone")
            .eq("email_canonical", days_api.canonical_email(email)).execute().data or [])
    return {p for p in (_phone10(w.get("phone")) for w in rows) if p}


def _forget_store():
    days_api._cache.pop(("store_rows",), None)
    days_api._cache.pop(("store_feed",), None)


def _balance(email: str) -> dict:
    res = supabase.rpc("winterarc_coin_balance", {"p_email": email}).execute()
    row = (res.data or [{}])[0] if isinstance(res.data, list) else (res.data or {})
    return {k: int(row.get(k) or 0) for k in ("earned", "spent", "balance", "pending", "bonus")}


def days_done(email: str) -> int:
    """Days with every question answered (any of the 30, on time or not)."""
    progress = days_api._progress(email, days_api._now())
    return sum(1 for d in progress["days"].values() if d.get("done_at"))


def wallet(email: str) -> dict:
    now = days_api._now()
    week = C.store_week(now)
    head = {
        "name": C.NAME,
        "store_name": C.STORE_NAME,
        "starts_at": C.PHASE2_STARTS.isoformat(),
        "earning_ends_at": C.EARNING_ENDS.isoformat(),
        "store_closes_at": C.STORE_CLOSES.isoformat(),
        "redeem_opens_at": C.REDEEM_OPENS.isoformat(),
        "phase2": C.phase2(now),
        "redeem_open": C.redeem_open(now),
        "store_week": week,
        "now": now.isoformat(),
        "daily_cap": C.DAILY_CAP,
        "cert_min_days": C.CERT_MIN_DAYS,
    }
    try:
        items_f = days_api._io.submit(_items)
        bal_f = days_api._io.submit(_balance, email)
        items, bal = items_f.result(), bal_f.result()
    except Exception as exc:  # migration 030 not run yet
        print(f"[winterarc] wallet unavailable (migration 030?): {exc}")
        return {**head, "enabled": False}
    states = C.item_states(bal["balance"], items)
    # The certificate can also be had for ₹199, paid to the team (migration 038)
    from app.routes import winterarc_certificate_requests as cert_requests  # late: it imports this module
    cert_request = cert_requests.member_view(email)

    # Per reward: mine already (once, or this week for cash), sold out this week
    try:
        rows_f = days_api._io.submit(_store_rows)
        done_f = days_api._io.submit(days_done, email)
        phone_f = days_api._io.submit(days_api._phone_missing, email)
        phones_f = days_api._io.submit(_my_phones, email)
        (stock, used), done, phone_missing = rows_f.result(), done_f.result(), phone_f.result()
        my_phones = phones_f.result()
    except Exception as exc:
        print(f"[winterarc] store details unavailable: {exc}")
        stock, used, done, phone_missing, my_phones = [], [], 0, False, set()
    canon = days_api.canonical_email(email)
    mine = [r for r in used if days_api.canonical_email(r.get("email") or "") == canon
            or (my_phones & r.get("phones", set()))]
    for s in states:
        taken = [r for r in mine if r["item"] == s["key"]]
        s["redeemed"] = bool(taken) if s["per_person"] == "once" else any(int(r["week_no"]) == week for r in taken)
        s["redeemed_count"] = len(taken)
        s["sold_out"] = bool(s["limited"]) and C.stock_left(s["key"], week, stock, used) <= 0
        if s["key"] == C.CERT_ITEM:
            s["days_left"] = C.cert_days_left(done)
            s["redeemed"] = s["redeemed"] or cert_request["status"] == "paid"
    # The joining bonus is released with Day 16 (16 Dec 00:00 IST); the site's
    # one-time welcome popup waits for this
    ready = C.phase2(now)
    return {**head, "enabled": True, **bal, "bonus_ready": ready, "items": states, "next": C.next_reward(states),
            "days_done": done, "phone_missing": phone_missing, "cert_request": cert_request}


@router.get("/wallet")
async def my_wallet(user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    await asyncio.to_thread(days_api._require_member, user, email)
    return await asyncio.to_thread(wallet, email)


def _phone_on_file(email: str) -> Optional[str]:
    res = (supabase.from_(days_api.WAITLIST).select("phone")
           .eq("email_canonical", days_api.canonical_email(email)).limit(1).execute())
    return (res.data or [{}])[0].get("phone") if res and res.data else None


def _call_list(email: str, phone: Optional[str]):
    """Put the phone on the new Prizes row so the team can call straight away."""
    if not phone:
        return
    (supabase.from_("winterarc_rewards").update({"phone": phone, "claimed_at": days_api._now().isoformat()})
     .eq("email", email).eq("created_by", "fincoins").is_("claimed_at", "null").is_("paid_at", "null").execute())


@router.post("/store/redeem")
async def redeem(body: RedeemRequest, user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    await asyncio.to_thread(days_api._require_member, user, email)
    if not C.redeem_open(days_api._now()):
        raise HTTPException(status.HTTP_409_CONFLICT, "Redeeming isn't open right now.")
    items = await asyncio.to_thread(_items)
    item = next((i for i in items if i["key"] == body.item and i.get("active") is not False), None)
    if not item:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such reward.")

    # The certificate needs 60% of WinterArc done first (owner, 16 Dec)
    if item["key"] == C.CERT_ITEM:
        from app.routes.winterarc_certificate_requests import has_paid
        if await asyncio.to_thread(has_paid, email):
            raise HTTPException(status.HTTP_409_CONFLICT, "You've already paid for your certificate. Keep your coins.")
        done = await asyncio.to_thread(days_done, email)
        left = C.cert_days_left(done)
        if left:
            raise HTTPException(status.HTTP_409_CONFLICT,
                                f"The certificate needs {C.CERT_MIN_DAYS} of 30 days done. "
                                f"You've done {done}, so {left} more to go.")

    try:
        res = await asyncio.to_thread(lambda: supabase.rpc("winterarc_redeem_item",
                                                           {"p_email": email, "p_item": item["key"]}).execute())
    except Exception as exc:
        print(f"[winterarc] redeem failed (migration 032?): {exc}")
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Couldn't redeem right now. Please try again in a minute.")
    result = res.data[0] if isinstance(res.data, list) and res.data else res.data  # a scalar text result
    if result != "ok":
        code, message = C.REDEEM_ERRORS.get(result, (500, "Couldn't redeem the reward. Please try again."))
        raise HTTPException(code, message)

    _forget_store()
    certificate = item["key"] == C.CERT_ITEM
    phone = None
    if certificate:
        text = "You unlocked your WinterArc certificate with FinCoins. Get it from the FinCoins Store."
    else:
        phone = await asyncio.to_thread(_phone_on_file, email)
        await asyncio.to_thread(_call_list, email, phone)
        text = (f"You redeemed {item['name']} with FinCoins. The FinEd team will contact you on "
                f"{mask_phone(phone) or 'your number'} within 48 hours.")
    try:
        await asyncio.to_thread(notification_service.send, email, text, STORE_PATH if certificate else CLAIM_PATH)
    except Exception as exc:  # the redemption stands; the rewards page shows it
        print(f"[ERROR] FinCoins notification to {email} failed: {exc}")
    return {"ok": True, "item": item["key"], "certificate": certificate, "phone": mask_phone(phone) if phone else None,
            "message": text, "wallet": await asyncio.to_thread(wallet, email)}


def _feed() -> list:
    res = supabase.rpc("winterarc_store_feed", {"p_limit": 12}).execute()
    return [{"first_name": r.get("first_name") or "A member", "college": r.get("college"),
             "item": r.get("item"), "at": r.get("at")} for r in (res.data or [])]


@router.get("/store/feed")
async def store_feed():
    """Public: the latest redemptions, first name + college only."""
    try:
        return {"feed": await asyncio.to_thread(days_api._cached, ("store_feed",), _feed)}
    except Exception as exc:  # migration 032 not run yet
        print(f"[winterarc] store feed unavailable (migration 032?): {exc}")
        return {"feed": []}


# --- Admin: stock ------------------------------------------------------------

def _admin_store() -> dict:
    items = _items(fresh=True)
    stock, used = _store_rows(fresh=True)
    week = C.store_week(days_api._now())
    out = []
    for it in sorted(items, key=lambda i: (i.get("cost") or 0)):
        weeks = [{
            "week_no": w,
            "stock": next((int(s["stock"]) for s in stock if s["item"] == it["key"] and int(s["week_no"]) == w), 0),
            "redeemed": sum(1 for r in used if r["item"] == it["key"] and int(r["week_no"]) == w),
        } for w in (1, 2, 3)]
        out.append({**it, "weeks": weeks, "redeemed": sum(x["redeemed"] for x in weeks),
                    "left_now": C.stock_left(it["key"], week, stock, used) if it.get("limited") else None})
    return {"enabled": True, "store_week": week, "items": out}


@router.get("/admin/store")
async def admin_store(user: AuthUser = Depends(require_admin)):
    try:
        return await asyncio.to_thread(_admin_store)
    except Exception as exc:
        print(f"[winterarc] admin store unavailable (migration 030?): {exc}")
        return {"enabled": False, "items": []}


@router.put("/admin/store/stock")
async def admin_set_stock(body: StockRequest, user: AuthUser = Depends(require_admin)):
    items = await asyncio.to_thread(_items, True)
    item = next((i for i in items if i["key"] == body.item), None)
    if not item or not item.get("limited"):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No limited reward has that key.")
    await asyncio.to_thread(lambda: supabase.from_(STOCK).upsert(
        [{"item": body.item, "week_no": body.week_no, "stock": body.stock}], on_conflict="item,week_no").execute())
    _forget_store()
    return await asyncio.to_thread(_admin_store)


@router.put("/admin/store/item")
async def admin_set_item(body: ItemRequest, user: AuthUser = Depends(require_admin)):
    res = await asyncio.to_thread(lambda: supabase.from_(ITEMS).update({"active": body.active})
                                  .eq("key", body.item).execute())
    if not res.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No reward has that key.")
    days_api._cache.pop(("store_items",), None)
    return await asyncio.to_thread(_admin_store)
