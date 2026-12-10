"""Referral Rush story bonus (migration 026): handle check, sending a story,
the admin approve / reject / undo, and the +10 Rush points counting once."""
import asyncio

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import winterarc_days as wd
from app.routes import winterarc_rush as wr
from app.services import winterarc_rush as RUSH
from test_winterarc_engine import DB, Query, ist

MEMBER = AuthUser(email="Member@x.com", sub="s1")
ADMIN = AuthUser(email="boss@x.com", sub="s3", roles=["Admin"])


def run(coro):
    return asyncio.run(coro)


class UpsertQuery(Query):
    def upsert(self, row, on_conflict=None):
        rows = self.db.tables.setdefault(self.table, [])
        hit = next((r for r in rows if r.get(on_conflict) == row.get(on_conflict)), None)
        if hit:
            hit.update(row)
        else:
            rows.append(dict(row))
        self.mode = "noop"
        return self

    def execute(self):
        if self.mode == "noop":
            return type("R", (), {"data": []})()
        return super().execute()


class FakeDB(DB):
    def from_(self, table):
        return UpsertQuery(self, table)


@pytest.mark.parametrize("raw, want", [
    ("@Arjun.Saves", "arjun.saves"), ("arjun_99", "arjun_99"), ("  @a.b  ", "a.b"),
    ("https://www.instagram.com/arjun.saves/?hl=en", "arjun.saves"), ("instagram.com/x_y", "x_y"),
])
def test_handles_are_cleaned(raw, want):
    assert RUSH.clean_handle(raw) == want


@pytest.mark.parametrize("raw", ["", None, "has space", "bad!char", "a" * 31, ".dot", "dot.", "@"])
def test_bad_handles_are_refused(raw):
    assert RUSH.clean_handle(raw) is None


@pytest.fixture
def db(monkeypatch):
    fake = FakeDB()
    monkeypatch.setattr(wd, "supabase", fake)
    monkeypatch.setattr(wr, "supabase", fake)
    monkeypatch.setattr(wr.notification_service, "send", lambda *a, **k: None)
    wd.clear_cache()
    monkeypatch.setattr(wd, "_now", lambda: ist(11, 12))
    monkeypatch.setattr(wd, "_require_member", lambda *a: None)
    fake.tables["winterarc_waitlist"] = [{"id": "w1", "email": "member@x.com", "email_canonical": "member@x.com",
                                          "name": "Mem", "college": "RBU", "referral_code": "MEM1"}]
    fake.tables["winterarc_vouchers"] = [{"key": "aguafuel", "stock": 5}, {"key": "imagicaa", "stock": 1}]
    return fake


def send(handle="@mem.ig", card="days"):
    return run(wr.send_story(wr.StoryRequest(handle=handle, card=card), MEMBER))


def decide(decision, reason=None):
    return run(wr.decide_story(wr.StoryDecideRequest(email="member@x.com", decision=decision, reason=reason), ADMIN))


def test_send_then_approve_gives_ten_rush_points_once(db):
    out = send()
    assert out["story"] == {"status": "waiting", "handle": "mem.ig", "card": "days", "reason": None}
    assert out["points"] == 0
    with pytest.raises(HTTPException) as e:
        send()
    assert e.value.status_code == 409

    listed = run(wr.admin_stories(ADMIN))
    assert listed["ready"] and listed["stories"][0]["name"] == "Mem" and listed["stories"][0]["ig_handle"] == "mem.ig"

    decide("approve")
    rows = [r for r in db.tables["winterarc_points"] if r["kind"] == RUSH.STORY_KIND]
    assert len(rows) == 1 and rows[0]["points"] == 0 and rows[0]["ref"] == "story"
    me = run(wr.my_rush(MEMBER))
    assert me["points"] == 10 and me["earned"] == 10 and me["story"]["status"] == "approved"
    # the story is not a friend
    assert me["friends"]["approved"] == 0
    with pytest.raises(HTTPException):
        decide("approve")
    with pytest.raises(HTTPException):
        send()


def test_story_adds_to_friend_points(db):
    db.tables["winterarc_points"] = [{"email": "member@x.com", "kind": RUSH.KIND, "ref": f"referral:f{i}@x.com", "points": 0}
                                     for i in range(19)]
    send()
    decide("approve")
    me = run(wr.my_rush(MEMBER))
    assert me["points"] == 200
    assert {v["key"]: v["state"] for v in me["vouchers"]}["aguafuel"] == "ready"


def test_reject_needs_a_reason_and_allows_resending(db):
    send()
    with pytest.raises(HTTPException) as e:
        decide("reject")
    assert e.value.status_code == 400
    decide("reject", "No tag of @fined.personalfinance")
    me = run(wr.my_rush(MEMBER))
    assert me["story"]["status"] == "rejected" and "No tag" in me["story"]["reason"]
    out = send(handle="mem.ig2", card="prize")
    assert out["story"]["status"] == "waiting" and out["story"]["handle"] == "mem.ig2" and out["story"]["reason"] is None


def test_undo_an_approval_takes_the_points_back(db):
    send()
    decide("approve")
    decide("undo")
    me = run(wr.my_rush(MEMBER))
    assert me["points"] == 0 and me["story"]["status"] == "waiting"


def test_undo_refused_once_the_points_are_spent(db):
    db.tables["winterarc_points"] = [{"email": "member@x.com", "kind": RUSH.KIND, "ref": f"referral:f{i}@x.com", "points": 0}
                                     for i in range(19)]
    db.tables["winterarc_voucher_redemptions"] = [{"email": "member@x.com", "voucher": "aguafuel", "cost": 200}]
    send()
    decide("approve")
    with pytest.raises(HTTPException) as e:
        decide("undo")
    assert e.value.status_code == 409


def test_closed_after_the_rush_and_bad_input(db, monkeypatch):
    with pytest.raises(HTTPException) as e:
        send(card="other")
    assert e.value.status_code == 400
    with pytest.raises(HTTPException) as e:
        send(handle="not a handle")
    assert e.value.status_code == 400
    monkeypatch.setattr(wd, "_now", lambda: ist(13, 0, 1))
    with pytest.raises(HTTPException) as e:
        send()
    assert e.value.status_code == 409


def test_strangers_cannot_send(db):
    with pytest.raises(HTTPException) as e:
        run(wr.send_story(wr.StoryRequest(handle="x", card="days"), AuthUser(email="new@x.com", sub="s9")))
    assert e.value.status_code == 403


def test_own_story_is_accepted(db):
    out = send(card="own")
    assert out["story"]["card"] == "own" and out["story"]["status"] == "waiting"
    decide("approve")
    assert run(wr.my_rush(MEMBER))["points"] == 10
