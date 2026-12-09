# Referral Rush (needs migration 025). Rules: services/winterarc_rush.py.
#
#   Member   GET  /winterarc/rush         my Rush points, friends and vouchers
#            POST /winterarc/rush/redeem  redeem one voucher (once each, while
#                                         stock lasts); it then shows on
#                                         /winterarc/rewards like any prize
#   Admin    GET  /winterarc/admin/rush   stock left and every redemption
#
# Stock numbers never leave the admin endpoint: members only see 'sold_out'.
import asyncio

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.dependencies import AuthUser, get_current_user, require_admin
from app.integrations.supabase_client import supabase
from app.routes import winterarc_days as days_api
from app.routes.winterarc import canonical_email
from app.routes.winterarc_rewards import CLAIM_PATH, mask_phone, normalize_phone
from app.services import winterarc_rush as RUSH
from app.services.notification_service import notification_service

router = APIRouter(prefix="/winterarc", tags=["WinterArc"])

WAITLIST = "winterarc_waitlist"
POINTS = "winterarc_points"
VOUCHERS = "winterarc_vouchers"
REDEMPTIONS = "winterarc_voucher_redemptions"


class RedeemRequest(BaseModel):
    voucher: str = Field(max_length=32)


def _friends(code) -> list:
    """My friends who joined during the Rush, each with their decision ref."""
    if not code:
        return []
    rows = (supabase.from_(WAITLIST).select("email, email_canonical, created_at")
            .eq("referred_by_code", code).execute().data or [])
    return [{"ref": f"referral:{r.get('email_canonical') or canonical_email(r.get('email'))}"}
            for r in rows if RUSH.joined_in_window(r.get("created_at"))]


def _decisions(email: str) -> dict:
    rows = (supabase.from_(POINTS).select("kind, ref").eq("email", email)
            .in_("kind", [RUSH.KIND, "referral_rejected"]).execute().data or [])
    return {r["ref"]: r["kind"] for r in rows}


def _redemptions(email: str) -> list:
    return (supabase.from_(REDEMPTIONS).select("voucher, cost, created_at")
            .eq("email", email).execute().data or [])


def _sold_out() -> set:
    rows = supabase.from_(VOUCHERS).select("key, stock").execute().data or []
    return {r["key"] for r in rows if (r.get("stock") or 0) <= 0}


def _summary(email: str) -> dict:
    member = days_api._member(email) or {}
    friends_f = days_api._io.submit(_friends, member.get("referral_code"))
    decided_f = days_api._io.submit(_decisions, email)
    redeemed_f = days_api._io.submit(_redemptions, email)
    sold_f = days_api._io.submit(_sold_out)
    decided = decided_f.result()
    counts = RUSH.friend_counts(friends_f.result(), decided)
    # Points come from every Rush approval on record, exactly as the redeem
    # function in the database counts them (migration 025)
    approved = sum(1 for kind in decided.values() if kind == RUSH.KIND)
    redemptions = redeemed_f.result()
    now = days_api._now()
    return {
        "opens_at": RUSH.OPENS.isoformat(),
        "closes_at": RUSH.CLOSES.isoformat(),
        "now": now.isoformat(),
        "open": RUSH.is_open(now),
        "points_each": RUSH.POINTS_EACH,
        "code": member.get("referral_code"),
        "friends": counts,
        "points": RUSH.balance(approved, redemptions),
        "earned": approved * RUSH.POINTS_EACH,
        "vouchers": RUSH.voucher_states(approved, redemptions, sold_f.result()),
    }


@router.get("/rush")
async def my_rush(user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    await asyncio.to_thread(days_api._require_member, user, email)
    return await asyncio.to_thread(_summary, email)


@router.post("/rush/redeem")
async def redeem(body: RedeemRequest, user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    member = await asyncio.to_thread(days_api._member, email)
    if not member or member.get("disqualified_at"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Join WinterArc to redeem vouchers.")
    if body.voucher not in RUSH.VOUCHER_KEYS:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such voucher.")
    res = await asyncio.to_thread(lambda: supabase.rpc("winterarc_redeem_voucher",
                                                       {"p_email": email, "p_voucher": body.voucher}).execute())
    result = res.data[0] if isinstance(res.data, list) and res.data else res.data  # a scalar text result
    if result != "ok":
        code, message = RUSH.REDEEM_ERRORS.get(result, (500, "Couldn't redeem the voucher. Please try again."))
        raise HTTPException(code, message)

    voucher = next(v for v in RUSH.VOUCHERS if v["key"] == body.voucher)
    phone = await asyncio.to_thread(_put_on_call_list, email)
    text = (f"You redeemed the {voucher['name']} voucher ({voucher['offer']}). "
            + (f"The FinEd team will call you on your number {mask_phone(phone)} to send it."
               if phone else "Open your rewards and leave your phone number so the FinEd team can send it."))
    try:
        await asyncio.to_thread(notification_service.send, email, text, CLAIM_PATH)
    except Exception as exc:  # the redemption stands; the rewards page shows it
        print(f"[ERROR] Referral Rush notification to {email} failed: {exc}")
    return {"ok": True, "phone": mask_phone(phone), **(await asyncio.to_thread(_summary, email))}


def _put_on_call_list(email: str):
    """Use the number given when joining (as the rewards page does), so the
    team can call straight away. None when there isn't one."""
    try:
        row = (supabase.from_(WAITLIST).select("phone").eq("email_canonical", canonical_email(email))
               .limit(1).execute().data or [{}])[0]
    except Exception:
        return None
    phone = normalize_phone(row.get("phone"))
    if not phone:
        return None
    red = (supabase.from_(REDEMPTIONS).select("reward_id").eq("email", email).execute().data or [])
    ids = [r["reward_id"] for r in red if r.get("reward_id")]
    if ids:
        (supabase.from_("winterarc_rewards").update({"phone": phone, "claimed_at": days_api._now().isoformat()})
         .in_("id", ids).is_("claimed_at", "null").execute())
    return phone


@router.get("/admin/rush")
async def admin_rush(user: AuthUser = Depends(require_admin)):
    vouchers, redemptions = await asyncio.gather(
        asyncio.to_thread(lambda: supabase.from_(VOUCHERS).select("key, name, cost, stock").order("sort").execute().data or []),
        asyncio.to_thread(lambda: supabase.from_(REDEMPTIONS).select("email, voucher, cost, created_at")
                          .order("created_at", desc=True).execute().data or []),
    )
    return {"opens_at": RUSH.OPENS.isoformat(), "closes_at": RUSH.CLOSES.isoformat(),
            "vouchers": vouchers, "redemptions": redemptions}
