"""The ₹199 WinterArc certificate without a gateway (migration 038): ask,
the team sends the QR, an admin marks it paid, the certificate unlocks."""
import asyncio
from datetime import datetime, timedelta, timezone

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import certificates as certs
from app.routes import winterarc_certificate_requests as reqs
from app.routes import winterarc_coins as store
from app.routes import winterarc_days as days_api

IST = timezone(timedelta(hours=5, minutes=30))
USER = AuthUser(email="Riya@Gmail.com", sub="s1", roles=[])
ADMIN = AuthUser(email="admin@fined.com", sub="s2", roles=["Admin"])
ITEMS = [{"key": "certificate", "name": "Certificate", "cost": 1000, "per_person": "once", "limited": False, "sort": 4}]


class Query:
    """Just enough of the Supabase client: eq filters, insert, update."""
    def __init__(self, db, table):
        self.db, self.table, self.filters, self.change = db, table, [], None

    def select(self, *a): return self
    def order(self, *a, **k): return self
    def limit(self, *a): return self

    def eq(self, col, val):
        self.filters.append((col, val))
        return self

    def insert(self, rows):
        self.change = ("insert", rows)
        return self

    def update(self, values):
        self.change = ("update", values)
        return self

    def execute(self):
        if self.table not in self.db:
            raise RuntimeError("no such table")
        rows = self.db[self.table]
        if self.change and self.change[0] == "insert":
            for r in self.change[1]:
                rows.append({"id": str(len(rows) + 1), "requested_at": "2026-12-30T10:00:00+00:00", **r})
            hit = rows[-len(self.change[1]):]
        else:
            hit = [r for r in rows if all(r.get(c) == v for c, v in self.filters)]
            if self.change:
                for r in hit:
                    r.update(self.change[1])
        return type("R", (), {"data": [dict(r) for r in hit]})()


@pytest.fixture
def world(monkeypatch):
    w = {"done": 18, "heard": "friend", "phone": "+919876543210", "sent": [], "db": {
        reqs.TABLE: [], store.REDEMPTIONS: [], "certificates": [],
        "courses": [{"id": "wa", "slug": reqs.settings.WINTERARC_COURSE_SLUG}]}}
    # every module shares one supabase client
    monkeypatch.setattr(reqs.supabase, "from_", lambda table: Query(w["db"], table))
    monkeypatch.setattr(days_api, "_now", lambda: datetime(2026, 12, 30, 12, tzinfo=IST))
    monkeypatch.setattr(days_api, "_require_member", lambda user, email: None)
    monkeypatch.setattr(days_api, "_member", lambda email: {"id": "p1", "heard_from": w["heard"]})
    monkeypatch.setattr(days_api, "_phone_missing", lambda email: False)
    monkeypatch.setattr(days_api, "_progress", lambda email, now: {"days": {
        d: {"done_at": datetime(2026, 12, 1, tzinfo=IST) + timedelta(days=d)} for d in range(w["done"])}})
    monkeypatch.setattr(store, "_items", lambda fresh=False: ITEMS)
    monkeypatch.setattr(store, "_balance", lambda email: {"earned": 1200, "spent": 0, "balance": 1200, "pending": 0, "bonus": 0})
    monkeypatch.setattr(store, "_store_rows", lambda fresh=False: ([], []))
    monkeypatch.setattr(store, "_my_phones", lambda email: set())
    monkeypatch.setattr(store, "_phone_on_file", lambda email: w["phone"])
    monkeypatch.setattr(reqs, "_all_people", lambda: [{"id": "p1", "email": "riya@gmail.com", "name": "Riya", "college": "VJTI", "phone": w["phone"], "heard_from": w["heard"]}])
    monkeypatch.setattr(reqs.notification_service, "send", lambda *a: w["sent"].append(a))
    return w


def ask():
    return asyncio.run(reqs.request_certificate(USER))["wallet"]


def step(name, request_id="1"):
    return asyncio.run(reqs.request_step(request_id, reqs.StepRequest(step=name), ADMIN))


def listing():
    return asyncio.run(reqs.list_requests(ADMIN))


def refused(fn, words):
    with pytest.raises(HTTPException) as e:
        fn()
    assert e.value.status_code == 409 and words in e.value.detail


def test_ask_qr_paid_unlocks(world):
    w = ask()
    assert w["cert_request"]["status"] == "requested" and w["cert_request"]["phone"] == "ending 3210"
    assert w["items"][0]["redeemed"] is False
    assert certs.winterarc_state("riya@gmail.com")["eligible"] is False
    row = listing()["requests"][0]
    assert (row["status"], row["name"], row["phone"], row["amount_rupees"]) == ("requested", "Riya", "+919876543210", 199)

    step("contacted")
    assert store.wallet("riya@gmail.com")["cert_request"]["status"] == "contacted"
    assert certs.winterarc_state("riya@gmail.com")["eligible"] is False and not world["sent"]

    step("paid")
    assert certs.winterarc_state("r.iya+x@gmail.com")["eligible"] is True  # any login of the inbox
    assert store.wallet("riya@gmail.com")["items"][0]["redeemed"] is True
    step("paid")  # a double click tells them once
    assert len(world["sent"]) == 1 and world["sent"][0][2] == "/fincoins#certificate"
    assert listing()["counts"] == {"paid": 1}


def test_only_clubs_have_a_list_to_check(world):
    ask()
    for heard, check in (("friend", False), ("fined_community", False), ("ecell_rbu", True), ("fcc_vjti", True)):
        world["heard"] = heard
        assert listing()["requests"][0]["check_club"] is check


@pytest.mark.parametrize("club, label", [("ecell_rbu", "ECP discount"), ("fcc_vjti", "FCC discount"),
                                         ("fined_community", "FinEd community discount")])
def test_discounted_members_pay_99(world, club, label):
    world["heard"] = club
    c = ask()["cert_request"]
    assert (c["price"], c["full_price"], c["discount"]) == (99, 199, label)
    row = listing()["requests"][0]
    assert (row["amount_rupees"], row["club_discount"]) == (99, label)
    step("paid")
    assert world["db"][reqs.TABLE][0]["amount_rupees"] == 99


def test_price_follows_the_club_mark_until_paid(world):
    world["heard"] = "ecell_rbu"
    ask()
    world["heard"] = "other"  # not on the club's list: an admin took the mark off
    assert listing()["requests"][0]["amount_rupees"] == 199
    assert store.wallet("riya@gmail.com")["cert_request"]["price"] == 199
    step("paid")
    world["heard"] = "ecell_rbu"
    assert listing()["requests"][0]["amount_rupees"] == 199


def test_everyone_else_pays_199(world):
    c = ask()["cert_request"]
    assert (c["price"], c["discount"]) == (199, None)


def test_asking_twice_keeps_one_request(world):
    ask()
    ask()
    assert len(world["db"][reqs.TABLE]) == 1


def test_ask_refused(world):
    world["done"] = 17
    refused(ask, "1 more to go")
    world.update(done=18, phone=None)
    refused(ask, "mobile number")
    world["phone"] = "+919876543210"
    world["db"][store.REDEMPTIONS].append({"email": "riya@gmail.com", "item": "certificate"})
    refused(ask, "already unlocked")
    assert not world["db"][reqs.TABLE]


def test_paid_still_needs_18_days(world):
    ask()
    step("paid")
    world["done"] = 17
    assert certs.winterarc_state("riya@gmail.com")["eligible"] is False


def test_no_double_charge(world):
    ask()
    world["db"][store.REDEMPTIONS].append({"email": "riya@gmail.com", "item": "certificate"})
    assert listing()["requests"][0]["status"] == "coins"
    refused(lambda: step("paid"), "Don't take a payment")


def test_coins_not_spent_after_paying(world):
    ask()
    step("paid")
    refused(lambda: asyncio.run(store.redeem(store.RedeemRequest(item="certificate"), USER)), "already paid")


def test_undo(world):
    ask()
    refused(lambda: step("undo"), "Nothing to undo")
    step("paid")
    step("undo")
    assert certs.winterarc_state("riya@gmail.com")["eligible"] is False
    assert listing()["requests"][0]["status"] == "contacted"
    step("paid")
    world["db"]["certificates"].append({"email": "riya@gmail.com", "course_id": "wa"})
    refused(lambda: step("undo"), "already made")


def test_before_migration(world):
    del world["db"][reqs.TABLE]
    assert store.wallet("riya@gmail.com")["cert_request"]["enabled"] is False
    assert certs.winterarc_state("riya@gmail.com")["eligible"] is False
    assert listing()["enabled"] is False
    with pytest.raises(HTTPException) as e:
        ask()
    assert e.value.status_code == 503
