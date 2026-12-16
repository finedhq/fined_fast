"""WinterArc Phase 2 Drop 2 (migration 032): redeeming FinCoins, the feed,
admin stock and the WinterArc certificate rule."""
import asyncio
from datetime import datetime, timedelta, timezone

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import certificates as certs
from app.routes import winterarc_coins as store
from app.routes import winterarc_days as days_api
from app.services import winterarc_coins as C

IST = timezone(timedelta(hours=5, minutes=30))
USER = AuthUser(email="Riya@Gmail.com", sub="s1", roles=[])

ITEMS = [
    {"key": "shoutout", "name": "Shout-out", "prize": "p", "cost": 300, "per_person": "once", "limited": False, "sort": 1},
    {"key": "aguafuel", "name": "Aguafuel", "prize": "p", "cost": 500, "per_person": "once", "limited": True, "sort": 2},
    {"key": "cash50", "name": "₹50 UPI cash", "prize": "p", "cost": 750, "per_person": "weekly", "limited": True, "sort": 3},
    {"key": "certificate", "name": "Certificate", "prize": "p", "cost": 1000, "per_person": "once", "limited": False, "sort": 4},
    {"key": "imagicaa", "name": "Imagicaa", "prize": "p", "cost": 1400, "per_person": "once", "limited": True, "sort": 5},
]
STOCK = [
    {"item": "aguafuel", "week_no": 1, "stock": 1}, {"item": "aguafuel", "week_no": 2, "stock": 2},
    {"item": "cash50", "week_no": 1, "stock": 6}, {"item": "imagicaa", "week_no": 1, "stock": 0},
]


def run(coro):
    return asyncio.run(coro)


@pytest.fixture
def world(monkeypatch):
    """A member with 900 coins, 10 days done, on 18 Dec (store week 1)."""
    state = {"now": datetime(2026, 12, 18, 10, 0, tzinfo=IST), "used": [], "rpc": [], "result": "ok",
             "done": 10, "sent": []}
    monkeypatch.setattr(days_api, "_now", lambda: state["now"])
    monkeypatch.setattr(days_api, "_require_member", lambda user, email: None)
    monkeypatch.setattr(store, "_items", lambda fresh=False: ITEMS)
    monkeypatch.setattr(store, "_balance", lambda email: {"earned": 900, "spent": 0, "balance": 900, "pending": 0, "bonus": 0})
    monkeypatch.setattr(store, "_store_rows", lambda fresh=False: (STOCK, state["used"]))
    monkeypatch.setattr(store, "days_done", lambda email: state["done"])
    monkeypatch.setattr(days_api, "_phone_missing", lambda email: False)
    monkeypatch.setattr(store, "_phone_on_file", lambda email: "+919876543210")
    monkeypatch.setattr(store, "_call_list", lambda email, phone: None)
    monkeypatch.setattr(store.notification_service, "send", lambda *a: state["sent"].append(a))

    class Rpc:
        def __init__(self, name, args):
            state["rpc"].append((name, args))

        def execute(self):
            return type("R", (), {"data": state["result"]})()
    monkeypatch.setattr(store.supabase, "rpc", lambda name, args: Rpc(name, args))
    return state


# --- Rules -------------------------------------------------------------------

def test_redeem_window():
    assert not C.redeem_open(datetime(2026, 12, 17, 23, 59, tzinfo=IST))
    assert C.redeem_open(datetime(2026, 12, 18, 0, 0, tzinfo=IST))
    assert C.redeem_open(datetime(2027, 1, 5, 23, 59, tzinfo=IST))
    assert not C.redeem_open(datetime(2027, 1, 6, 0, 0, tzinfo=IST))


def test_stock_rolls_over():
    used = [{"item": "aguafuel", "week_no": 1}]
    assert C.stock_left("aguafuel", 1, STOCK, used) == 0
    assert C.stock_left("aguafuel", 2, STOCK, used) == 2          # week 2's batch
    assert C.stock_left("aguafuel", 2, STOCK, []) == 3            # week 1's unused one rolls in
    assert C.stock_left("imagicaa", 1, STOCK, []) == 0
    assert C.stock_left("aguafuel", None, STOCK, []) == 0         # store closed


def test_certificate_needs_18_days():
    assert C.CERT_MIN_DAYS == 18                                  # 60% of 30
    assert C.cert_days_left(10) == 8 and C.cert_days_left(18) == 0 and C.cert_days_left(25) == 0


# --- Wallet --------------------------------------------------------------------

def test_wallet_item_states(world):
    world["used"] = [
        {"email": "r.i.y.a@gmail.com", "item": "shoutout", "week_no": 1},   # me, another spelling
        {"email": "riya@gmail.com", "item": "cash50", "week_no": 1},
        {"email": "someone@x.com", "item": "aguafuel", "week_no": 1},       # the last week-1 Aguafuel
    ]
    w = store.wallet("riya@gmail.com")
    by = {i["key"]: i for i in w["items"]}
    assert w["redeem_open"] is True and w["store_week"] == 1 and w["days_done"] == 10
    assert by["shoutout"]["redeemed"] is True
    assert by["cash50"]["redeemed"] is True and by["cash50"]["redeemed_count"] == 1
    assert by["aguafuel"]["redeemed"] is False and by["aguafuel"]["sold_out"] is True
    assert by["imagicaa"]["sold_out"] is True
    assert by["certificate"]["days_left"] == 8 and by["certificate"]["sold_out"] is False
    assert w["cert_min_days"] == 18 and w["phone_missing"] is False


def test_wallet_cash_back_next_week(world):
    world["now"] = datetime(2026, 12, 22, 10, 0, tzinfo=IST)
    world["used"] = [{"email": "riya@gmail.com", "item": "cash50", "week_no": 1}]
    by = {i["key"]: i for i in store.wallet("riya@gmail.com")["items"]}
    assert by["cash50"]["redeemed"] is False and by["cash50"]["redeemed_count"] == 1


# --- Redeem --------------------------------------------------------------------

def test_redeem_ok(world):
    out = run(store.redeem(store.RedeemRequest(item="cash50"), USER))
    assert out["ok"] and out["item"] == "cash50" and out["certificate"] is False
    assert world["rpc"][0] == ("winterarc_redeem_item", {"p_email": "riya@gmail.com", "p_item": "cash50"})
    assert "48 hours" in out["message"] and "30 days" not in out["message"]
    assert world["sent"] and world["sent"][0][2] == store.CLAIM_PATH
    assert out["wallet"]["enabled"] is True


def test_redeem_closed_before_18_dec(world):
    world["now"] = datetime(2026, 12, 17, 22, 0, tzinfo=IST)
    with pytest.raises(HTTPException) as e:
        run(store.redeem(store.RedeemRequest(item="shoutout"), USER))
    assert e.value.status_code == 409 and not world["rpc"]


def test_redeem_unknown_item(world):
    with pytest.raises(HTTPException) as e:
        run(store.redeem(store.RedeemRequest(item="yacht"), USER))
    assert e.value.status_code == 404 and not world["rpc"]


@pytest.mark.parametrize("code,status", [("short", 409), ("sold_out", 409), ("already", 409), ("this_week", 409),
                                         ("no_phone", 409), ("disqualified", 403), ("closed", 409), ("weird", 500)])
def test_redeem_refusals(world, code, status):
    world["result"] = code
    with pytest.raises(HTTPException) as e:
        run(store.redeem(store.RedeemRequest(item="shoutout"), USER))
    assert e.value.status_code == status and not world["sent"]


def test_certificate_blocked_under_18_days(world):
    world["done"] = 17
    with pytest.raises(HTTPException) as e:
        run(store.redeem(store.RedeemRequest(item="certificate"), USER))
    assert e.value.status_code == 409 and "18 of 30" in e.value.detail and "1 more" in e.value.detail
    assert not world["rpc"]


def test_certificate_unlocks_at_18_days(world):
    world["done"] = 18
    out = run(store.redeem(store.RedeemRequest(item="certificate"), USER))
    assert out["certificate"] is True and out["phone"] is None
    assert world["sent"][0][2] == store.STORE_PATH


def test_redeem_before_migration_032(world, monkeypatch):
    def boom(*a):
        raise RuntimeError("function winterarc_redeem_item does not exist")
    monkeypatch.setattr(store.supabase, "rpc", boom)
    with pytest.raises(HTTPException) as e:
        run(store.redeem(store.RedeemRequest(item="shoutout"), USER))
    assert e.value.status_code == 503


# --- Feed ----------------------------------------------------------------------

def test_feed_has_no_private_fields(world, monkeypatch):
    days_api._cache.pop(("store_feed",), None)
    world["result"] = [{"first_name": "Riya", "college": "VJTI", "item": "cash50", "at": "2026-12-18T05:00:00Z",
                        "email": "leak@x.com"}]
    out = run(store.store_feed())
    assert out["feed"] == [{"first_name": "Riya", "college": "VJTI", "item": "cash50", "at": "2026-12-18T05:00:00Z"}]
    days_api._cache.pop(("store_feed",), None)


def test_feed_before_migration(monkeypatch):
    days_api._cache.pop(("store_feed",), None)

    def boom(*a):
        raise RuntimeError("no function")
    monkeypatch.setattr(store.supabase, "rpc", boom)
    assert run(store.store_feed()) == {"feed": []}


# --- Admin stock ---------------------------------------------------------------

def test_admin_store(world):
    world["used"] = [{"email": "a@x.com", "item": "aguafuel", "week_no": 1}]
    out = store._admin_store()
    ag = next(i for i in out["items"] if i["key"] == "aguafuel")
    assert [w["stock"] for w in ag["weeks"]] == [1, 2, 0]
    assert [w["redeemed"] for w in ag["weeks"]] == [1, 0, 0] and ag["left_now"] == 0
    assert next(i for i in out["items"] if i["key"] == "shoutout")["left_now"] is None


# --- WinterArc certificate rule --------------------------------------------------

def _progress(n):
    t = datetime(2026, 12, 20, tzinfo=IST)
    return {"days": {d: {"done_at": t + timedelta(hours=d) if d <= n else None} for d in range(1, 21)}}


def _redemptions(monkeypatch, rows):
    class Q:
        def select(self, *a):
            return self

        def eq(self, *a):
            return self

        def execute(self):
            return type("R", (), {"data": rows})()
    monkeypatch.setattr(certs.supabase, "from_", lambda table: Q())


def test_winterarc_certificate_state(monkeypatch):
    monkeypatch.setattr(days_api, "_now", lambda: datetime(2026, 12, 20, tzinfo=IST))
    monkeypatch.setattr(days_api, "_progress", lambda email, now: _progress(18))
    _redemptions(monkeypatch, [])
    s = certs.winterarc_state("riya@gmail.com")
    assert s["eligible"] is False and "FinCoins Store" in s["reason"] and s["modules_count"] == 18

    _redemptions(monkeypatch, [{"email": "r.iya+x@gmail.com"}])
    s = certs.winterarc_state("riya@gmail.com")
    assert s["eligible"] is True and s["completed_at"] and s["modules_count"] == 18

    monkeypatch.setattr(days_api, "_progress", lambda email, now: _progress(12))
    s = certs.winterarc_state("riya@gmail.com")
    assert s["eligible"] is False and "18 of 30" in s["reason"] and "done 12" in s["reason"]


def test_winterarc_course_routes_to_its_rule(monkeypatch):
    monkeypatch.setattr(certs, "winterarc_state", lambda email: {"eligible": True, "tag": "wa"})
    assert certs.completion_state({"slug": "winterarc", "id": "c"}, "a@x.com")["tag"] == "wa"
    assert certs._may_view({"slug": "winterarc", "status": "draft"}, USER) is True
    assert certs._may_view({"slug": "other", "status": "draft"}, USER) is False
    assert certs._title({"slug": "winterarc", "title": "WinterArc (practice test)"}) == "WinterArc 2026"


def test_winterarc_certificate_allows_one_name_change(monkeypatch):
    wa, course = {"slug": "winterarc", "id": "w"}, {"slug": "money-basics", "id": "m"}
    assert certs._owner_view({"name_changes": 0}, wa)["name_changes_left"] == 1
    assert certs._owner_view({"name_changes": 1}, wa)["name_changes_left"] == 0
    assert certs._owner_view({"name_changes": 1}, course)["name_changes_left"] == 2

    monkeypatch.setattr(certs, "_course_by_slug", lambda slug: wa)
    monkeypatch.setattr(certs, "_existing", lambda email, cid, course=None: {"id": 1, "recipient_name": "Riya S", "name_changes": 1})
    with pytest.raises(HTTPException) as e:
        asyncio.run(certs.claim_certificate("winterarc", certs.ClaimRequest(name="Riya Sharma"), USER))
    assert e.value.status_code == 409
