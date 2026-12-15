"""Phase 2 referral approvals (migration 030): the friend gets +10 FinCoins,
and self-referrals (same inbox or same phone) are refused."""
import asyncio
from datetime import datetime, timedelta, timezone

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import winterarc_admin as wadmin
from app.routes import winterarc_days as wd
from test_winterarc_engine import DB

IST = timezone(timedelta(hours=5, minutes=30))
ADMIN = AuthUser(email="boss@x.com", sub="a1", roles=["Admin"])


def run(coro):
    return asyncio.run(coro)


@pytest.fixture
def db(monkeypatch):
    fake = DB()
    monkeypatch.setattr(wd, "supabase", fake)
    monkeypatch.setattr(wadmin, "supabase", fake)
    monkeypatch.setattr(wadmin, "_day_done_emails", lambda emails, by=None: set(emails))
    monkeypatch.setattr(wd, "_now", lambda: datetime(2026, 12, 17, 10, 0, tzinfo=IST))
    wd.clear_cache()
    fake.tables["winterarc_waitlist"] = [
        {"id": "o1", "email": "owner@x.com", "name": "Owner", "referral_code": "OWN111", "phone": "+919800000001",
         "created_at": "2026-11-20T10:00:00+05:30"},
        {"id": "f1", "email": "friend@x.com", "name": "Friend", "referral_code": "FRD111", "referred_by_code": "OWN111",
         "phone": "+919800000002", "created_at": "2026-12-16T10:00:00+05:30"},
        {"id": "f2", "email": "alt@x.com", "name": "Alt", "referral_code": "ALT111", "referred_by_code": "OWN111",
         "phone": "+919800000001", "created_at": "2026-12-16T11:00:00+05:30"},
        {"id": "f3", "email": "o.w.n.e.r@gmail.com", "name": "Same", "referral_code": "SAM111", "referred_by_code": "GML111",
         "phone": "+919800000003", "created_at": "2026-12-16T12:00:00+05:30"},
        {"id": "o2", "email": "owner@gmail.com", "name": "Gmail owner", "referral_code": "GML111", "phone": "+919800000004",
         "created_at": "2026-11-20T10:00:00+05:30"},
    ]
    fake.tables["winterarc_points"] = []
    return fake


def test_friend_gets_welcome_coins(db):
    res = run(wadmin.decide_referral(wadmin.DecideRequest(friend_id="f1", decision="approve"), ADMIN))
    assert res["status"] == "approved" and res["friend_coins"] == 10
    rows = db.tables["winterarc_points"]
    assert any(r["email"] == "owner@x.com" and r["kind"] == "referral" and r["points"] == 10 for r in rows)
    assert any(r["email"] == "friend@x.com" and r["kind"] == "coin_welcome" and r["points"] == 10 for r in rows)


def test_same_phone_refused(db):
    with pytest.raises(HTTPException) as e:
        run(wadmin.decide_referral(wadmin.DecideRequest(friend_id="f2", decision="approve"), ADMIN))
    assert e.value.status_code == 409 and "phone" in e.value.detail
    assert db.tables["winterarc_points"] == []


def test_same_inbox_refused(db):
    with pytest.raises(HTTPException) as e:
        run(wadmin.decide_referral(wadmin.DecideRequest(friend_id="f3", decision="approve"), ADMIN))
    assert e.value.status_code == 409 and "same person" in e.value.detail


def test_no_welcome_before_phase2(db, monkeypatch):
    monkeypatch.setattr(wd, "_now", lambda: datetime(2026, 12, 15, 10, 0, tzinfo=IST))
    res = run(wadmin.decide_referral(wadmin.DecideRequest(friend_id="f1", decision="approve"), ADMIN))
    assert res["friend_coins"] == 0
    assert not any(r["kind"] == "coin_welcome" for r in db.tables["winterarc_points"])
