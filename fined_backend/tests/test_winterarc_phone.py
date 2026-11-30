"""WinterArc phone numbers: the format check, the join form, the popup's save,
and the phone list admins use for the WhatsApp groups."""
import asyncio

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import winterarc as wa
from app.routes import winterarc_admin as wadm
from app.routes import winterarc_days as wd
from test_winterarc_engine import DB, MEMBER, STRANGER, at, ist

ADMIN = AuthUser(email="boss@x.com", sub="s3", roles=["Admin"])


def run(coro):
    return asyncio.run(coro)


@pytest.mark.parametrize("raw", ["9876543210", "+91 98765 43210", "91-98765-43210", "09876543210", "(+91) 98765 43210"])
def test_valid_numbers_are_stored_one_way(raw):
    assert wa.normalize_phone(raw) == "+919876543210"


@pytest.mark.parametrize("raw", ["", None, "12345", "5876543210", "98765432100", "+1 415 555 0100", "abcdefghij"])
def test_anything_else_is_refused(raw):
    assert wa.normalize_phone(raw) is None


@pytest.fixture
def db(monkeypatch):
    fake = DB()
    for mod in (wa, wd, wadm):
        monkeypatch.setattr(mod, "supabase", fake)
    wd.clear_cache()
    fake.tables["winterarc_waitlist"] = [
        {"id": "w1", "email": "member@x.com", "email_canonical": "member@x.com", "name": "Mem", "created_at": "2026-11-01",
         "heard_from": "college", "phone": None},
        {"id": "w2", "email": "has@x.com", "email_canonical": "has@x.com", "name": "Has", "created_at": "2026-11-02",
         "heard_from": "fcc_vjti", "phone": "+919999999999"},
        {"id": "w3", "email": "gone@x.com", "email_canonical": "gone@x.com", "name": "Gone", "created_at": "2026-11-03",
         "heard_from": "college", "phone": "+918888888888", "disqualified_at": "2026-11-20"},
    ]
    return fake


def join(**kw):
    base = {"email": "new@x.com", "age_confirmed": True, "consent": True}
    base.update(kw)
    return run(wa.join_waitlist(wa.WaitlistRequest(**base)))


def test_join_saves_the_number(db):
    join(phone="98765 43210")
    row = next(r for r in db.tables["winterarc_waitlist"] if r["email"] == "new@x.com")
    assert row["phone"] == "+919876543210" and row["phone_added_at"]


def test_join_with_a_bad_number_saves_nothing(db):
    with pytest.raises(HTTPException) as e:
        join(phone="12345")
    assert e.value.status_code == 400 and "mobile number" in e.value.detail
    assert not any(r["email"] == "new@x.com" for r in db.tables["winterarc_waitlist"])


def test_join_without_a_number_still_works(db):
    # an older browser build sends no phone; the hub asks for it later
    join()
    row = next(r for r in db.tables["winterarc_waitlist"] if r["email"] == "new@x.com")
    assert "phone" not in row


def test_member_without_a_number_is_asked_until_they_save_one(db, monkeypatch):
    at(monkeypatch, ist(1, 9))
    assert wd._phone_missing("member@x.com") is True
    res = run(wd.save_phone(wd.PhoneRequest(phone="+91 98765 43210"), MEMBER))
    assert res["phone"] == "+919876543210"
    assert db.tables["winterarc_waitlist"][0]["phone"] == "+919876543210"
    assert wd._phone_missing("member@x.com") is False  # the cache is updated too


def test_member_with_a_number_is_not_asked(db):
    assert wd._phone_missing("has@x.com") is False


def test_save_refuses_bad_numbers_and_non_members(db):
    with pytest.raises(HTTPException) as e:
        run(wd.save_phone(wd.PhoneRequest(phone="555"), MEMBER))
    assert e.value.status_code == 400
    with pytest.raises(HTTPException) as e:
        run(wd.save_phone(wd.PhoneRequest(phone="9876543210"), STRANGER))
    assert e.value.status_code == 403


def test_no_phone_column_yet_means_nobody_is_asked(db, monkeypatch):
    real = db.from_

    def from_(table):
        q = real(table)
        orig = q.select

        def select(cols, *a):
            if cols == "phone":
                raise Exception('column "phone" does not exist')
            return orig(cols, *a)
        q.select = select
        return q
    monkeypatch.setattr(db, "from_", from_)
    assert wd._phone_missing("member@x.com") is False


def test_admin_phone_list(db, monkeypatch):
    monkeypatch.setattr(wadm, "_all", lambda table, cols, **eq: [dict(r) for r in db.tables[table]])
    out = run(wadm.phone_list(None, ADMIN))
    assert out["counts"] == {"members": 2, "with_phone": 1, "missing": 1}  # disqualified left out
    assert [r["email"] for r in out["rows"]] == ["member@x.com", "has@x.com"]
    club = run(wadm.phone_list("fcc_vjti", ADMIN))
    assert [r["phone"] for r in club["rows"]] == ["+919999999999"]


def test_claim_page_starts_with_the_joined_number(monkeypatch):
    from app.routes import winterarc_rewards as rw
    fake = DB()
    monkeypatch.setattr(rw, "supabase", fake)
    fake.tables["winterarc_waitlist"] = [{"email": "member@x.com", "email_canonical": "member@x.com", "phone": "+919876543210"}]
    fake.tables["winterarc_rewards"] = []
    assert run(rw.my_rewards(MEMBER))["saved_phone"] == "9876543210"
    assert run(rw.my_rewards(STRANGER))["saved_phone"] is None
