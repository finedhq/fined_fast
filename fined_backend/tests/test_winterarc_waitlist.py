"""WinterArc waitlist: first-touch source, one row per email, referral codes."""
import asyncio

import pytest
from fastapi import HTTPException

from app.routes import winterarc as wa


class FakeQuery:
    def __init__(self, table):
        self.table, self.filters, self.payload = table, [], None

    def select(self, *_):
        return self

    def ilike(self, col, val):
        self.filters.append((col, val.lower()))
        return self

    def eq(self, col, val):
        self.filters.append((col, val))
        return self

    def limit(self, _):
        return self

    def insert(self, rows):
        self.payload = rows
        return self

    def update(self, change):
        self.change = change
        return self

    def execute(self):
        class R:
            pass
        r = R()
        if self.payload is not None:
            for row in self.payload:
                if any(x["email"] == row["email"] or x["referral_code"] == row["referral_code"] for x in self.table):
                    raise Exception("duplicate key")
                self.table.append({"id": f"id{len(self.table) + 1}", **row})
            r.data = self.payload
        elif getattr(self, "change", None) is not None:
            hits = [x for x in self.table if all(str(x.get(c, "")).lower() == str(v).lower() for c, v in self.filters)]
            for x in hits:
                x.update(self.change)
            r.data = hits
        else:
            r.data = [x for x in self.table if all(str(x.get(c, "")).lower() == str(v).lower() for c, v in self.filters)]
        return r


class FakeSupabase:
    def __init__(self):
        self.rows = []

    def from_(self, _):
        return FakeQuery(self.rows)


@pytest.fixture
def db(monkeypatch):
    fake = FakeSupabase()
    monkeypatch.setattr(wa, "supabase", fake)
    return fake


def join(**kw):
    base = {"email": "a@x.com", "age_confirmed": True, "consent": True}
    base.update(kw)
    return asyncio.run(wa.join_waitlist(wa.WaitlistRequest(**base)))


def test_join_creates_row_with_source(db):
    res = join(utm_source="ig", utm_campaign="launch", heard_from="instagram")
    assert res["already_joined"] is False
    assert len(res["referral_code"]) == wa.CODE_LENGTH
    row = db.rows[0]
    assert row["utm_source"] == "ig" and row["heard_from"] == "instagram"
    assert row["consent_version"] == wa.CONSENT_VERSION


def test_same_email_counted_once_and_source_kept(db):
    first = join(email="A@x.com", utm_source="college")
    again = join(email="a@X.com ", utm_source="instagram")
    assert again == {"referral_code": first["referral_code"], "already_joined": True}
    assert len(db.rows) == 1 and db.rows[0]["utm_source"] == "college"


def test_referral_code_stored_only_if_real(db):
    friend = join(email="f@x.com")["referral_code"]
    join(email="b@x.com", ref=f" {friend.lower()[:3]}-{friend.lower()[3:]} ")   # typed loosely
    with pytest.raises(HTTPException) as e:
        join(email="c@x.com", ref="NOPE99")
    assert e.value.status_code == 400 and "couldn't find" in e.value.detail
    by_email = {r["email"]: r for r in db.rows}
    assert by_email["b@x.com"]["referred_by_code"] == friend
    assert "c@x.com" not in by_email                                 # nothing saved
    join(email="c@x.com", ref="")                                     # box left empty: joins
    assert {r["email"] for r in db.rows} >= {"c@x.com"}


def test_rejoining_ignores_the_code_box(db):
    first = join(email="a@x.com")
    again = join(email="a@x.com", ref="NOPE99")
    assert again == {"referral_code": first["referral_code"], "already_joined": True}


@pytest.mark.parametrize("kw", [
    {"email": "not-an-email"},
    {"age_confirmed": False},
    {"consent": False},
])
def test_rejects_bad_input(db, kw):
    with pytest.raises(HTTPException):
        join(**kw)
    assert db.rows == []


def test_unknown_heard_from_becomes_other(db):
    join(heard_from="tiktok")
    assert db.rows[0]["heard_from"] == "other"


def test_gmail_variants_count_as_one_person(db):
    first = join(email="a.b@gmail.com")
    again = join(email="ab+winterarc@gmail.com")
    assert again == {"referral_code": first["referral_code"], "already_joined": True}
    assert db.rows[0]["email_canonical"] == "ab@gmail.com" and len(db.rows) == 1


def test_newsletter_tick_box_subscribes_only_when_ticked(db, monkeypatch):
    subscribed = []
    monkeypatch.setattr(wa, "_subscribe", subscribed.append)
    join(email="a@x.com")
    assert subscribed == []
    join(email="b@x.com", newsletter=True)
    assert subscribed == ["b@x.com"]
    # Already joined and ticking it now: still subscribed
    join(email="a@x.com", newsletter=True)
    assert subscribed == ["b@x.com", "a@x.com"]


def test_newsletter_failure_never_stops_the_join(db):
    # The fake has no upsert, so the subscribe fails; the join still works
    res = join(email="c@x.com", newsletter=True)
    assert res["already_joined"] is False


def test_e_cell_rbu_is_kept(db):
    join(heard_from="ecell_rbu")
    assert db.rows[0]["heard_from"] == "ecell_rbu"


def test_joined_people_can_switch_to_e_cell_rbu(db):
    # Joined before the option existed: coming back and picking it marks them ECP
    first = join(email="a@x.com", heard_from="college")
    again = join(email="A@x.com", heard_from="ecell_rbu")
    assert again == {"referral_code": first["referral_code"], "already_joined": True}
    assert db.rows[0]["heard_from"] == "ecell_rbu"
    # ...but any other answer on a second visit changes nothing
    join(email="a@x.com", heard_from="instagram")
    assert db.rows[0]["heard_from"] == "ecell_rbu"


def test_joined_people_can_switch_to_fcc_vjti(db):
    # FCC VJTI (2026-11-30) works like E-Cell RBU: picking it later marks them
    join(email="b@x.com", heard_from="friend")
    join(email="b@x.com", heard_from="fcc_vjti")
    assert db.rows[0]["heard_from"] == "fcc_vjti"
