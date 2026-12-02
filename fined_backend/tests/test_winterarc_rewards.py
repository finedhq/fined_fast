"""WinterArc reward claims: phone numbers, statuses and the winner's email."""
from app.routes.winterarc_rewards import mask_phone, normalize_phone, public_reward, reward_email, reward_status


def test_normalize_phone():
    for raw in ["9876543210", "+91 98765 43210", "91-9876543210", "09876543210", "(987) 654-3210"]:
        assert normalize_phone(raw) == "+919876543210", raw
    for raw in ["", None, "12345", "5876543210", "98765432101", "+1 9876543210", "abcdefghij"]:
        assert normalize_phone(raw) is None, raw


def test_status_and_mask():
    assert reward_status({}) == "waiting"
    assert reward_status({"claimed_at": "x"}) == "to_call"
    assert reward_status({"claimed_at": "x", "contacted_at": "y"}) == "contacted"
    assert reward_status({"claimed_at": "x", "contacted_at": "y", "paid_at": "z"}) == "paid"
    assert mask_phone("+919876543210") == "ending 3210"
    assert mask_phone(None) is None


def test_public_reward_hides_the_number():
    out = public_reward({"id": "r1", "prize": "Day 4 top scorer", "phone": "+919876543210", "claimed_at": "x"})
    assert out["phone"] == "ending 3210"
    assert "9876543210" not in str(out)


def test_email_is_escaped_and_warns_about_scams():
    subject, text, body = reward_email("Asha Rao", "Rs 100 <b>", "Well done", "https://fined.example/winterarc/rewards")
    assert subject.startswith("You've won")
    assert "Hi Asha," in text and "OTP" in text
    assert "<b>" not in body.split("Congratulations")[1].split("</strong>")[0]
    assert "&lt;b&gt;" in body


# --- The endpoints, against an in-memory stand-in for Supabase --------------
import asyncio
import uuid

import pytest
from fastapi import BackgroundTasks, HTTPException

from app.dependencies import AuthUser
from app.routes import winterarc_rewards as W


class FakeQuery:
    def __init__(self, db, table):
        self.db, self.table, self.filters, self.op, self.payload = db, table, [], "select", None

    def select(self, *_):
        return self

    def eq(self, k, v):
        self.filters.append(lambda r: r.get(k) == v)
        return self

    def in_(self, k, vs):
        self.filters.append(lambda r: r.get(k) in vs)
        return self

    def order(self, *_, **__):
        return self

    def limit(self, *_):
        return self

    def range(self, start, end):
        self.slice = (start, end + 1)
        return self

    def insert(self, rows):
        self.op, self.payload = "insert", rows
        return self

    def update(self, change):
        self.op, self.payload = "update", change
        return self

    def execute(self):
        rows = self.db.setdefault(self.table, [])
        if self.op == "insert":
            new = [{"id": str(uuid.uuid4()), "created_at": "2026-12-05T10:00:00+05:30", **r} for r in self.payload]
            rows.extend(new)
            return type("R", (), {"data": new})
        hit = [r for r in rows if all(f(r) for f in self.filters)]
        if getattr(self, "slice", None):
            hit = hit[self.slice[0]:self.slice[1]]
        if self.op == "update":
            for r in hit:
                r.update(self.payload)
        return type("R", (), {"data": [dict(r) for r in hit]})


class FakeSupabase:
    def __init__(self, db):
        self.db = db

    def from_(self, table):
        return FakeQuery(self.db, table)


@pytest.fixture
def db(monkeypatch):
    data = {"winterarc_waitlist": [
        {"id": "p1", "email": "Asha@X.com", "name": "Asha Rao", "disqualified_at": None},
        {"id": "p2", "email": "dq@x.com", "name": "Dee", "disqualified_at": "2026-12-02"},
    ]}
    monkeypatch.setattr(W, "supabase", FakeSupabase(data))
    sent = []
    monkeypatch.setattr(W.notification_service, "send", lambda email, text, link=None: sent.append((email, link)))
    data["_notified"] = sent
    return data


ADMIN = AuthUser(email="team@fined.example", sub="a", roles=["admin"])
ASHA = AuthUser(email="asha@x.com", sub="u")


def run(coro):
    return asyncio.run(coro)


def test_send_claim_and_follow_up(db):
    tasks = BackgroundTasks()
    out = run(W.send_rewards(W.SendRequest(person_ids=["p1", "p2", "nobody"], prize="Day 4 top scorer: Rs 100"), tasks, ADMIN))
    assert [s["person_id"] for s in out["sent"]] == ["p1"]
    assert {s["person_id"]: s["reason"] for s in out["skipped"]} == {"p2": "Disqualified.", "nobody": "Not on the WinterArc list."}
    assert db["_notified"] == [("asha@x.com", "/winterarc/rewards")]
    assert len(tasks.tasks) == 0 and out["emailed"] is False  # emails are paused

    again = run(W.send_rewards(W.SendRequest(person_ids=["p1"], prize="Day 4  top scorer: Rs 100"), BackgroundTasks(), ADMIN))
    assert again["skipped"][0]["reason"] == "Already told about this prize."

    mine = run(W.my_rewards(ASHA))["rewards"]
    assert len(mine) == 1 and mine[0]["status"] == "waiting"
    rid = mine[0]["id"]

    with pytest.raises(HTTPException):
        run(W.claim_reward(rid, W.ClaimRequest(phone="98765 43210", consent=False), ASHA))
    with pytest.raises(HTTPException):
        run(W.claim_reward(rid, W.ClaimRequest(phone="12345", consent=True), ASHA))
    with pytest.raises(HTTPException) as other:
        run(W.claim_reward(rid, W.ClaimRequest(phone="9876543210", consent=True), AuthUser(email="eve@x.com", sub="e")))
    assert other.value.status_code == 404

    assert run(W.claim_reward(rid, W.ClaimRequest(phone="98765 43210", consent=True), ASHA))["phone"] == "ending 3210"
    assert db["winterarc_rewards"][0]["phone"] == "+919876543210"

    with pytest.raises(HTTPException):  # number only deleted once paid
        run(W.reward_step(rid, W.StepRequest(step="forget_phone"), ADMIN))
    run(W.reward_step(rid, W.StepRequest(step="contacted"), ADMIN))
    with pytest.raises(HTTPException):  # can't change the number after the call
        run(W.claim_reward(rid, W.ClaimRequest(phone="9123456789", consent=True), ASHA))
    run(W.reward_step(rid, W.StepRequest(step="paid"), ADMIN))
    listed = run(W.list_rewards(ADMIN))
    assert listed["counts"] == {"paid": 1} and listed["rewards"][0]["name"] == "Asha Rao"
    run(W.reward_step(rid, W.StepRequest(step="forget_phone"), ADMIN))
    assert db["winterarc_rewards"][0]["phone"] is None


def test_email_goes_out_when_switched_on(db, monkeypatch):
    monkeypatch.setattr(W.settings, "WINTERARC_REWARD_EMAILS", True)
    tasks = BackgroundTasks()
    out = run(W.send_rewards(W.SendRequest(person_ids=["p1"], prize="Day 1 top scorer"), tasks, ADMIN))
    assert out["emailed"] is True and len(tasks.tasks) == 1


def test_number_on_file_goes_straight_to_the_call_list(db, monkeypatch):
    db["winterarc_waitlist"][0]["phone"] = "+919876543210"
    texts = []
    monkeypatch.setattr(W.notification_service, "send", lambda email, text, link=None: texts.append(text))
    out = run(W.send_rewards(W.SendRequest(person_ids=["p1"], prize="Day 1 top scorer"), BackgroundTasks(), ADMIN))
    assert out["sent"][0]["to_call"] is True
    row = db["winterarc_rewards"][0]
    assert row["phone"] == "+919876543210" and row["claimed_at"]
    assert "ending 3210" in texts[0] and "leave your phone" not in texts[0]
    listed = run(W.list_rewards(ADMIN))
    assert listed["counts"] == {"to_call": 1}
    run(W.reward_step(row["id"], W.StepRequest(step="contacted"), ADMIN))
    assert db["winterarc_rewards"][0]["contacted_at"]


def test_older_prize_uses_the_number_on_file(db, monkeypatch):
    # Told before numbers were used directly: no phone on the prize row
    db["winterarc_rewards"] = [{"id": "r1", "email": "asha@x.com", "prize": "Day 1 top scorer", "created_at": "x"}]
    db["winterarc_waitlist"][0]["phone"] = "+919876543210"
    listed = run(W.list_rewards(ADMIN))
    assert listed["rewards"][0]["status"] == "to_call" and listed["rewards"][0]["phone"] == "+919876543210"
    monkeypatch.setattr(W, "_joined_phone", lambda email: "9876543210")
    run(W.reward_step("r1", W.StepRequest(step="contacted"), ADMIN))
    r = db["winterarc_rewards"][0]
    assert r["contacted_at"] and r["phone"] == "+919876543210" and r["claimed_at"]
    assert run(W.my_rewards(ASHA))["rewards"][0]["status"] == "contacted"


def test_public_winners_show_board_names_only(db):
    db["winterarc_rewards"] = [
        {"id": "r1", "email": "asha@x.com", "prize": "Day 1 top scorer: Rs 100", "created_at": "2026-12-02", "phone": "+919876543210"},
        {"id": "r2", "email": "gone@x.com", "prize": "Day 1 top scorer: Rs 100", "created_at": "2026-12-02"},
    ]
    db["winterarc_board_final"] = [{"email": "asha@x.com", "display_name": "Asha R."}]
    out = run(W.public_winners())["winners"]
    assert out == [{"name": "Asha R.", "prize": "Day 1 top scorer: Rs 100", "at": "2026-12-02"}]
    assert "asha@x.com" not in str(out) and "9876" not in str(out)
