"""WinterArc Phase 2 FinCoins (migration 030): dates, store maths, wallet."""
from datetime import datetime, timedelta, timezone

from app.routes import winterarc_coins as wallet_api
from app.routes import winterarc_days as days_api
from app.services import winterarc_coins as C

IST = timezone(timedelta(hours=5, minutes=30))

ITEMS = [
    {"key": "imagicaa", "name": "Imagicaa passes", "cost": 1000, "per_person": "once", "limited": True, "sort": 5},
    {"key": "shoutout", "name": "Shout-out", "cost": 250, "per_person": "once", "limited": False, "sort": 1},
    {"key": "cash50", "name": "₹50 UPI cash", "cost": 600, "per_person": "weekly", "limited": True, "sort": 3},
    {"key": "old", "name": "Hidden", "cost": 10, "per_person": "once", "limited": False, "sort": 0, "active": False},
]


def test_dates():
    assert not C.phase2(datetime(2026, 12, 15, 23, 59, 59, tzinfo=IST))
    assert C.phase2(datetime(2026, 12, 16, 0, 0, tzinfo=IST))
    assert C.phase2(datetime(2026, 12, 15, 18, 30, tzinfo=timezone.utc))   # same moment in UTC
    assert not C.phase1_frozen(datetime(2026, 12, 16, 11, 59, tzinfo=IST))
    assert C.phase1_frozen(datetime(2026, 12, 16, 12, 0, tzinfo=IST))


def test_store_weeks():
    assert C.store_week(datetime(2026, 12, 15, 23, 0, tzinfo=IST)) is None
    assert C.store_week(datetime(2026, 12, 16, 0, 0, tzinfo=IST)) == 1
    assert C.store_week(datetime(2026, 12, 20, 23, 59, tzinfo=IST)) == 1
    assert C.store_week(datetime(2026, 12, 21, 0, 0, tzinfo=IST)) == 2
    assert C.store_week(datetime(2026, 12, 28, 0, 0, tzinfo=IST)) == 3
    assert C.store_week(datetime(2027, 1, 5, 23, 59, tzinfo=IST)) == 3
    assert C.store_week(datetime(2027, 1, 6, 0, 0, tzinfo=IST)) is None


def test_item_states_and_next():
    states = C.item_states(300, ITEMS)
    assert [s["key"] for s in states] == ["shoutout", "cash50", "imagicaa"]   # cheapest first, inactive hidden
    by = {s["key"]: s for s in states}
    assert by["shoutout"]["to_go"] == 0 and by["shoutout"]["progress"] == 250
    assert by["cash50"]["to_go"] == 300 and by["cash50"]["progress"] == 300
    assert C.next_reward(states)["key"] == "cash50"
    assert C.next_reward(C.item_states(5000, ITEMS)) is None
    assert C.next_reward(C.item_states(0, ITEMS))["key"] == "shoutout"


def test_wallet(monkeypatch):
    monkeypatch.setattr(days_api, "_now", lambda: datetime(2026, 12, 17, 10, 0, tzinfo=IST))
    monkeypatch.setattr(wallet_api, "_items", lambda: ITEMS)
    monkeypatch.setattr(wallet_api, "_balance", lambda email: {"earned": 330, "spent": 0, "balance": 330, "pending": 0, "bonus": 40})
    monkeypatch.setattr(wallet_api, "_store_rows", lambda fresh=False: ([], []))
    monkeypatch.setattr(wallet_api, "days_done", lambda email: 0)
    monkeypatch.setattr(days_api, "_phone_missing", lambda email: False)
    w = wallet_api.wallet("a@x.com")
    assert w["bonus"] == 40 and w["bonus_ready"] is True
    assert w["enabled"] and w["phase2"] and w["name"] == "FinCoins"
    assert w["balance"] == 330 and w["store_week"] == 1
    assert w["next"]["key"] == "cash50" and w["next"]["to_go"] == 270
    assert w["redeem_open"] is False


def test_wallet_without_migration(monkeypatch):
    monkeypatch.setattr(days_api, "_now", lambda: datetime(2026, 12, 17, tzinfo=IST))

    def boom(*a):
        raise RuntimeError("relation winterarc_store_items does not exist")
    monkeypatch.setattr(wallet_api, "_items", boom)
    monkeypatch.setattr(wallet_api, "_balance", lambda email: {"earned": 0, "spent": 0, "balance": 0})
    w = wallet_api.wallet("a@x.com")
    assert w["enabled"] is False and w["phase2"] is True


def test_snapshot_only_after_freeze(monkeypatch):
    days_api.clear_cache()
    assert days_api._phase1_snapshot_ready(datetime(2026, 12, 16, 11, 0, tzinfo=IST)) is False
