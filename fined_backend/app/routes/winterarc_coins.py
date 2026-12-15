# WinterArc Phase 2: FinCoins wallet (needs migration 030). Rules:
# services/winterarc_coins.py.
#
#   Member   GET /winterarc/wallet   my FinCoins and the store, with how many
#                                    coins each reward still needs
#
# Works before migration 030 has run: it then answers {"enabled": false} and
# the hub shows no wallet.
import asyncio

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends

from app.dependencies import AuthUser, get_current_user
from app.integrations.supabase_client import supabase
from app.routes import winterarc_days as days_api
from app.services import winterarc_coins as C

router = APIRouter(prefix="/winterarc", tags=["WinterArc"])

ITEMS = "winterarc_store_items"


def _items() -> list:
    return days_api._cached(
        ("store_items",),
        lambda: supabase.from_(ITEMS).select("key, name, cost, per_person, limited, sort, active")
        .execute().data or [],
    )


def _balance(email: str) -> dict:
    res = supabase.rpc("winterarc_coin_balance", {"p_email": email}).execute()
    row = (res.data or [{}])[0] if isinstance(res.data, list) else (res.data or {})
    return {k: int(row.get(k) or 0) for k in ("earned", "spent", "balance", "pending", "bonus")}


def wallet(email: str) -> dict:
    now = days_api._now()
    head = {
        "name": C.NAME,
        "store_name": C.STORE_NAME,
        "starts_at": C.PHASE2_STARTS.isoformat(),
        "earning_ends_at": C.EARNING_ENDS.isoformat(),
        "store_closes_at": C.STORE_CLOSES.isoformat(),
        "phase2": C.phase2(now),
        "redeem_open": C.REDEEM_OPEN,
        "store_week": C.store_week(now),
        "now": now.isoformat(),
        "daily_cap": C.DAILY_CAP,
    }
    try:
        items_f = days_api._io.submit(_items)
        bal_f = days_api._io.submit(_balance, email)
        items, bal = items_f.result(), bal_f.result()
    except Exception as exc:  # migration 030 not run yet
        print(f"[winterarc] wallet unavailable (migration 030?): {exc}")
        return {**head, "enabled": False}
    states = C.item_states(bal["balance"], items)
    # The joining bonus exists once the Phase 1 snapshot is taken (16 Dec noon):
    # the site's one-time welcome popup waits for this
    try:
        ready = days_api._phase1_snapshot_ready(now)
    except Exception:
        ready = False
    return {**head, "enabled": True, **bal, "bonus_ready": ready, "items": states, "next": C.next_reward(states)}


@router.get("/wallet")
async def my_wallet(user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    await asyncio.to_thread(days_api._require_member, user, email)
    return await asyncio.to_thread(wallet, email)
