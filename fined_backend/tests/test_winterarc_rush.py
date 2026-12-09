"""Referral Rush (migration 025): the window, Rush points and voucher states."""
from datetime import datetime, timezone

from app.routes import winterarc_days as days_api
from app.routes.winterarc_admin import build_referrals
from app.services import winterarc_rush as RUSH


def test_window_edges():
    assert not RUSH.joined_in_window("2026-12-09T08:59:59+05:30")
    assert RUSH.joined_in_window("2026-12-09T09:00:00+05:30")
    assert RUSH.joined_in_window("2026-12-09T03:30:00+00:00")        # 09:00 IST, stored in UTC
    assert RUSH.joined_in_window("2026-12-12T23:59:59+05:30")
    assert not RUSH.joined_in_window("2026-12-13T00:00:00+05:30")
    assert not RUSH.joined_in_window(None)


def test_balance_and_states():
    # 3 friends approved = 30 points: nothing ready
    states = {v["key"]: v for v in RUSH.voucher_states(3, [], set())}
    assert states["aguafuel"]["state"] == "locked" and states["aguafuel"]["progress"] == 30
    # 45 friends = 450: both ready, bars capped at the cost
    states = {v["key"]: v for v in RUSH.voucher_states(45, [], set())}
    assert states["aguafuel"]["state"] == "ready" and states["aguafuel"]["progress"] == 200
    assert states["imagicaa"]["state"] == "ready" and states["imagicaa"]["progress"] == 400
    # After redeeming Imagicaa, 50 left: Aguafuel bar drops back
    spent = [{"voucher": "imagicaa", "cost": 400}]
    assert RUSH.balance(45, spent) == 50
    states = {v["key"]: v for v in RUSH.voucher_states(45, spent, set())}
    assert states["imagicaa"]["state"] == "redeemed"
    assert states["aguafuel"]["state"] == "locked" and states["aguafuel"]["progress"] == 50


def test_sold_out_hides_stock():
    states = {v["key"]: v for v in RUSH.voucher_states(20, [], {"aguafuel"})}
    assert states["aguafuel"]["state"] == "sold_out"
    assert "stock" not in states["aguafuel"]
    # Something already redeemed stays 'redeemed' even once sold out
    states = {v["key"]: v for v in RUSH.voucher_states(20, [{"voucher": "aguafuel", "cost": 200}], {"aguafuel"})}
    assert states["aguafuel"]["state"] == "redeemed"


def test_friend_counts():
    friends = [{"ref": f"referral:f{i}@x.com"} for i in range(5)]
    decided = {"referral:f0@x.com": RUSH.KIND, "referral:f1@x.com": RUSH.KIND,
               "referral:f2@x.com": "referral_rejected", "referral:other@x.com": RUSH.KIND}
    assert RUSH.friend_counts(friends, decided) == {"joined": 5, "approved": 2, "rejected": 1, "waiting": 2}


def row(i, **kw):
    base = {"id": f"id{i}", "email": f"p{i}@x.com", "name": f"Person {i}", "college": "",
            "referral_code": f"C{i}", "created_at": "2026-12-01T10:00:00+05:30"}
    base.update(kw)
    return base


def test_admin_list_marks_rush(monkeypatch):
    monkeypatch.setattr(days_api, "_now", lambda: datetime(2026, 12, 10, tzinfo=timezone.utc))
    rows = [row(0),
            row(1, referred_by_code="C0"),                                          # normal
            row(2, referred_by_code="C0", created_at="2026-12-10T12:00:00+05:30"),  # rush, day done in time
            row(3, referred_by_code="C0", created_at="2026-12-11T12:00:00+05:30"),  # rush, no day yet
            row(4, referred_by_code="C0", created_at="2026-12-11T13:00:00+05:30")]  # rush, approved
    decisions = [{"email": "p0@x.com", "kind": RUSH.KIND, "ref": "referral:p4@x.com", "reason": ""}]
    out = {r["friend_id"]: r for r in build_referrals(rows, decisions, {"p1@x.com"}, {"p2@x.com"})}
    assert not out["id1"]["rush"] and out["id1"]["status"] == "ready"
    assert out["id2"]["rush"] and out["id2"]["status"] == "ready"
    assert out["id3"]["status"] == "waiting"
    assert out["id4"]["status"] == "approved"


def test_admin_list_late_after_window(monkeypatch):
    monkeypatch.setattr(days_api, "_now", lambda: datetime(2026, 12, 14, tzinfo=timezone.utc))
    rows = [row(0), row(1, referred_by_code="C0", created_at="2026-12-10T12:00:00+05:30")]
    # Finished a day only after the Rush (in day_done, not rush_done): late, counts nowhere
    out = build_referrals(rows, [], {"p1@x.com"}, set())
    assert out[0]["status"] == "late"
