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
    assert RUSH.joined_in_window("2026-12-13T23:59:59+05:30")        # extended to 13 Dec (028)
    assert not RUSH.joined_in_window("2026-12-14T00:00:00+05:30")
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


def test_game_score_counts_as_rush_points():
    # 3 friends + a 60-point Money Ladder game = 90
    assert RUSH.balance(3, [], 60) == 90
    states = {v["key"]: v for v in RUSH.voucher_states(15, [], set(), 60)}
    assert states["aguafuel"]["state"] == "ready" and states["aguafuel"]["progress"] == 200


# Codes made by the frontend (pages/Play/gameCode.js makeCode), copied here
# so the two checks can't drift apart
JS_CODES = {"ES20-AE2U": 20, "ES40-RTGV": 40, "ES60-BYYT": 60, "ES80-7NT6": 80, "ES100-4BB3": 100}


def test_game_codes():
    for raw, score in JS_CODES.items():
        assert RUSH.parse_game_code(raw) == (raw, score)
    assert RUSH.parse_game_code(" es60-%s " % list(JS_CODES)[2][5:].lower()) == (list(JS_CODES)[2], 60)
    good = list(JS_CODES)[0]
    assert RUSH.parse_game_code(good[:-1] + ("A" if good[-1] != "A" else "B")) is None   # wrong check letter
    assert RUSH.parse_game_code("ES50-" + good[5:]) is None                            # not a level score
    assert RUSH.parse_game_code("K7MP3X") is None                                      # a referral code
    assert RUSH.parse_game_code("") is None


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
