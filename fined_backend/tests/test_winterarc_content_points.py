"""WinterArc Day 11 trial: points per article / module (owner 2026-12-10, migration 027).

Each article pays R.ARTICLE_POINTS and each course module R.MODULE_POINTS, once
per person, after a minimum time since it was opened, a module only once the
course records show it finished, at most R.CONTENT_HOURLY_CAP points an hour.
"""
from datetime import timedelta

import pytest

from app.routes import winterarc_days as wd
from app.services import winterarc_rules as R
from test_winterarc_engine import MEMBER, STRANGER, at, db, ist, run  # noqa: F401  (db is a fixture)


def open_item(kind, ref, user=MEMBER):
    return run(wd.content_open(wd.BonusRequest(kind=kind, ref=ref), user))


def claim(kind, ref, user=MEMBER):
    return run(wd.content_bonus(wd.BonusRequest(kind=kind, ref=ref), user))


WORDS = 1100  # 5 minutes at 220 wpm: needs 3 minutes (60%)


@pytest.fixture
def lib(db):
    db.tables["articles"] = [
        {"id": f"a{n}", "slug": f"art-{n}", "status": "published", "content": " ".join(["w"] * WORDS)} for n in range(1, 9)
    ] + [{"id": "short", "slug": "short", "status": "published", "content": "just a few words"}]
    db.tables["modules"] += [{"id": f"cm{n}", "course_id": "other-course", "order_index": n, "status": "published"}
                             for n in (1, 2, 3)]
    db.tables["cards"] += [{"card_id": f"done{n}", "module_id": f"cm{n}", "order_index": 9, "slug": f"done-{n}",
                            "card_template": "completion", "card_data": {}} for n in (1, 2, 3)]
    db.tables["userCourses"] = []
    return db


def finish_module(db, n, when, email="Member@x.com"):
    db.tables["userCourses"].append({"email": email, "card_id": f"done{n}", "module_id": f"cm{n}", "progress_type": "card",
                                     "status": "completed", "completion_date": when.astimezone(R.start().tzinfo).isoformat()})


def content_rows(db):
    return [p for p in db.tables.get("winterarc_points", []) if p["kind"] == "content_bonus"]


def test_rules_numbers():
    assert R.content_min_seconds("article", 1100) == 180
    assert R.content_min_seconds("article", 10) == R.ARTICLE_MIN_S
    assert R.content_min_seconds("module") == R.MODULE_MIN_S
    assert not R.content_per_item(10) and R.content_per_item(11) and not R.content_per_item(None)
    assert not R.content_per_item(12)                                   # Day 11 only


def test_article_pays_once_after_its_minimum_time(lib, monkeypatch):
    at(monkeypatch, ist(11, 10))
    o = open_item("article", "art-1")
    assert o == {"open": True, "per_item": True, "points": 3, "earned": False, "min_seconds": 180, "ready_in": 180}
    at(monkeypatch, ist(11, 10, 2))
    r = claim("article", "art-1")
    assert r["awarded"] is False and r["reason"] == "too_early" and r["wait"] == 60
    at(monkeypatch, ist(11, 10, 3))
    assert claim("article", "art-1") == {"awarded": True, "points": 3, "day": 11}
    assert claim("article", "art-1") == {"awarded": False, "already": True}
    assert open_item("article", "art-1")["earned"] is True
    assert [(p["ref"], p["points"], p["day_no"]) for p in content_rows(lib)] == [("article:art-1", 3, 11)]


def test_reopening_does_not_restart_the_clock(lib, monkeypatch):
    at(monkeypatch, ist(11, 10))
    open_item("article", "art-1")
    at(monkeypatch, ist(11, 10, 1))
    assert open_item("article", "art-1")["ready_in"] == 120   # counted from the first opening
    at(monkeypatch, ist(11, 12))
    assert open_item("article", "art-1")["ready_in"] == 0     # the first opening stands
    assert claim("article", "art-1")["awarded"] is True


def test_not_opened_is_refused(lib, monkeypatch):
    at(monkeypatch, ist(11, 10))
    assert claim("article", "art-1") == {"awarded": False, "reason": "not_opened"}


def test_many_articles_in_a_day_up_to_the_hourly_limit(lib, monkeypatch):
    at(monkeypatch, ist(11, 9))
    for n in range(1, 8):
        open_item("article", f"art-{n}")
    at(monkeypatch, ist(11, 10))
    paid = [claim("article", f"art-{n}") for n in range(1, 6)]
    assert all(p["awarded"] for p in paid)                       # 5 x 3 = 15: the limit
    over = claim("article", "art-6")
    assert over["reason"] == "hourly_limit" and over["limit"] == 15
    assert over["retry_at"] == (ist(11, 11)).astimezone(over_tz(over)).isoformat()
    at(monkeypatch, ist(11, 11))
    assert claim("article", "art-6")["awarded"] is True          # room again an hour later
    assert sum(p["points"] for p in content_rows(lib)) == 18


def over_tz(res):
    from datetime import datetime
    return datetime.fromisoformat(res["retry_at"]).tzinfo


def test_module_needs_its_time_and_a_finish_recorded_on_the_server(lib, monkeypatch):
    at(monkeypatch, ist(11, 10))
    assert open_item("module", "cm1")["points"] == 10
    at(monkeypatch, ist(11, 10, 2))
    assert claim("module", "cm1")["reason"] == "too_early"
    at(monkeypatch, ist(11, 10, 4))
    assert claim("module", "cm1")["reason"] == "not_finished"     # the app said so, the records don't
    finish_module(lib, 1, ist(11, 10, 3))
    assert claim("module", "cm1") == {"awarded": True, "points": 10, "day": 11}


def test_module_finished_before_day_11_pays_nothing_new(lib, monkeypatch):
    finish_module(lib, 2, ist(5, 10))
    at(monkeypatch, ist(11, 10))
    open_item("module", "cm2")
    at(monkeypatch, ist(11, 11))
    assert claim("module", "cm2")["reason"] == "not_finished"


def test_module_finished_just_after_midnight_ist_counts(lib, monkeypatch):
    at(monkeypatch, ist(11, 0, 1))
    open_item("module", "cm3")
    finish_module(lib, 3, ist(11, 0, 10))                         # still 10 Dec in UTC
    at(monkeypatch, ist(11, 0, 10))
    assert claim("module", "cm3")["awarded"] is True


def test_item_paid_under_the_old_daily_bonus_does_not_pay_again(lib, monkeypatch):
    at(monkeypatch, ist(5, 10))
    assert claim("article", "art-1") == {"awarded": True, "points": R.CONTENT_BONUS, "day": 5}   # old +3
    assert open_item("article", "art-2") == {"open": True, "per_item": False, "points": R.CONTENT_BONUS}
    at(monkeypatch, ist(11, 10))
    assert open_item("article", "art-1")["earned"] is True
    at(monkeypatch, ist(11, 11))
    assert claim("article", "art-1") == {"awarded": False, "already": True}
    assert [p["ref"] for p in content_rows(lib)] == ["content:5"]   # Days 1-10 rows untouched


def test_days_1_to_10_keep_the_old_once_a_day_bonus(lib, monkeypatch):
    at(monkeypatch, ist(10, 10))
    assert claim("article", "art-1")["awarded"] is True
    assert claim("article", "art-2") == {"awarded": False, "already": True}


def test_refused_quietly_for_strangers_and_unknown_items(lib, monkeypatch):
    at(monkeypatch, ist(11, 10))
    assert open_item("article", "art-1", user=STRANGER) == {"open": False}
    assert claim("article", "art-1", user=STRANGER) == {"awarded": False}
    assert open_item("article", "nope") == {"open": False}
    assert open_item("module", "m3") == {"open": False}            # a WinterArc day itself
    at(monkeypatch, ist(30) + timedelta(days=1))
    assert open_item("article", "art-1") == {"open": False}


def test_day_article_card_per_item(lib, monkeypatch):
    lib.tables["articles"][0].update(title="Art 1")
    lib.tables["winterarc_day_articles"] = [{"day_no": 11, "article_slug": "art-1"}]
    lib.tables["modules"][10]["status"] = "published"                  # Day 11
    at(monkeypatch, ist(11, 9))
    b = run(wd.open_day(11, MEMBER))["bonus"]
    assert (b["points"], b["per_item"], b["earned"]) == (3, True, False)
    open_item("article", "art-1")
    at(monkeypatch, ist(11, 10))
    claim("article", "art-1")
    assert run(wd.open_day(11, MEMBER))["bonus"]["earned"] is True


def test_hourly_room():
    now = ist(11, 12)
    assert R.hourly_room([], now, 10) is None
    recent = [(ist(11, 11, 10), 10), (ist(11, 11, 30), 3)]
    assert R.hourly_room(recent, now, 3) == ist(11, 12, 10)       # the 10 drops out at 12:10
    assert R.hourly_room(recent, now, 2) is None
    assert R.hourly_room([(ist(11, 10), 15)], now, 3) is None       # older than an hour


def test_day_12_goes_back_to_the_old_once_a_day_bonus(lib, monkeypatch):
    at(monkeypatch, ist(11, 10))
    open_item("article", "art-1")
    at(monkeypatch, ist(11, 11))
    assert claim("article", "art-1")["points"] == 3                  # the trial
    at(monkeypatch, ist(12, 10))
    assert open_item("article", "art-2") == {"open": True, "per_item": False, "points": R.CONTENT_BONUS}
    assert claim("module", "cm1") == {"awarded": True, "points": R.CONTENT_BONUS, "day": 12}   # no wait, no record check
    assert claim("article", "art-2") == {"awarded": False, "already": True}                  # once a day again
    assert [p["ref"] for p in content_rows(lib)] == ["article:art-1", "content:12"]          # Day 11's points stay


def test_items_collected_at_the_same_moment_still_keep_the_hourly_limit(lib, monkeypatch):
    # Many tabs: every claim passes the first check before any of them is
    # written. The check after writing undoes the ones past the limit.
    at(monkeypatch, ist(11, 9))
    for n in range(1, 9):
        open_item("article", f"art-{n}")
    at(monkeypatch, ist(11, 10))
    real = wd._content_rows
    seen = real("member@x.com")                       # what each claim saw before any was written
    monkeypatch.setattr(wd, "_content_rows", lambda email: list(seen))
    results = []
    for n in range(1, 9):
        at(monkeypatch, ist(11, 10) + timedelta(seconds=n))           # a moment apart, as real requests are
        results.append(claim("article", f"art-{n}"))
    monkeypatch.setattr(wd, "_content_rows", real)
    assert sum(1 for r in results if r["awarded"]) == 5                    # 5 x 3 = 15
    assert all(r["reason"] == "hourly_limit" for r in results if not r["awarded"])
    assert sum(p["points"] for p in content_rows(lib)) == 15
