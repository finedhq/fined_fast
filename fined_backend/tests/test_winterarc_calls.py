"""WinterArc call list: who has dropped off, the order the team calls them
in, and the call log (migration 022)."""
import asyncio

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import winterarc_admin as wadm
from app.routes import winterarc_days as wd
from app.services import winterarc_rules as R
from test_winterarc_engine import DB, Query, at, ist, quiz

ADMIN = AuthUser(email="boss@x.com", sub="s3", roles=["Admin"])


def run(coro):
    return asyncio.run(coro)


class PagedQuery(Query):
    def range(self, start, end):
        return self


class PagedDB(DB):
    def __init__(self, missing=()):
        super().__init__()
        self.missing = set(missing)

    def from_(self, table):
        if table in self.missing:
            raise Exception(f'relation "{table}" does not exist')
        return PagedQuery(self, table)


def person(pid, email, joined="2026-11-20T10:00:00+05:30", **kw):
    return {"id": pid, "email": email, "email_canonical": email, "name": pid.upper(), "created_at": joined,
            "phone": "+919999999999", **kw}


def finished(email, day, when, n=3):
    return [{"email": email, "card_id": f"c{day}{k}", "module_id": f"m{day}", "day_no": day, "week_no": 1,
             "finished": True, "points": 10, "finished_at": when, "updated_at": when, "first_try_at": when}
            for k in range(1, n + 1)]


@pytest.fixture
def db(monkeypatch):
    fake = PagedDB()
    for mod in (wd, wadm):
        monkeypatch.setattr(mod, "supabase", fake)
    wd.clear_cache()
    monkeypatch.setattr(R.settings, "WINTERARC_START", "2026-12-01T00:00:00+05:30")
    fake.tables["courses"] = [{"id": "course", "slug": R.settings.WINTERARC_COURSE_SLUG}]
    fake.tables["modules"] = [
        {"id": f"m{n}", "course_id": "course", "order_index": n, "title": f"Day {n}", "slug": f"d{n}",
         "status": "published" if n <= 6 else "draft"}
        for n in range(1, 31)
    ]
    fake.tables["cards"] = [quiz(f"c{n}{k}", f"m{n}", order=k) for n in range(1, 31) for k in (1, 2, 3)]
    fake.tables["winterarc_waitlist"] = [
        person("busy", "busy@x.com"),        # did every day up to yesterday
        person("gone", "gone@x.com"),        # stopped after Day 2
        person("early", "early@x.com"),      # stopped after Day 1 (longer ago)
        person("never", "never@x.com"),      # joined, never answered
        person("fresh", "fresh@x.com", joined="2026-12-05T20:00:00+05:30"),  # joined last night
        person("dq", "dq@x.com", disqualified_at="2026-12-03"),
    ]
    answers = []
    for d in range(1, 6):
        answers += finished("busy@x.com", d, ist(d, 21).isoformat())
    answers += finished("gone@x.com", 1, ist(1, 20).isoformat()) + finished("gone@x.com", 2, ist(2, 19).isoformat())
    answers += finished("early@x.com", 1, ist(1, 9).isoformat())
    answers += finished("gone@x.com", 3, ist(3, 9).isoformat(), n=1)  # tried Day 3, didn't finish
    fake.tables["winterarc_answers"] = answers
    fake.tables["winterarc_points"] = [{"email": "gone@x.com", "points": 5, "kind": "admin_grant"}]
    fake.tables["winterarc_calls"] = []
    at(monkeypatch, ist(6, 11))
    return fake


def rows_by_id(res):
    return {r["id"]: r for r in res["rows"]}


def test_who_has_dropped_off(db):
    res = run(wadm.call_list(ADMIN))
    rows = rows_by_id(res)
    assert not rows["busy"]["dropped"]          # finished Day 5 last night
    assert rows["gone"]["dropped"] and rows["gone"]["missed"] == [3, 4, 5]
    assert rows["early"]["dropped"]
    assert rows["never"]["dropped"] and rows["never"]["days_done"] == 0
    assert not rows["fresh"]["dropped"]         # joined less than 2 days ago
    assert not rows["dq"]["dropped"] and rows["dq"]["disqualified"]
    assert res["counts"] == {"members": 5, "dropped": 3, "to_call": 3, "contacted": 0}


def test_progress_numbers(db):
    rows = rows_by_id(run(wadm.call_list(ADMIN)))
    g = rows["gone"]
    assert g["days_done"] == 2 and g["days_open"] == 6
    assert g["points"] == 75  # 7 answer rows x 10 + 5 granted
    assert g["last_done_at"].startswith("2026-12-02")
    assert g["last_active_at"].startswith("2026-12-03")  # the unfinished Day 3 try


def test_dropped_first_most_recently_active_first(db):
    order = [r["id"] for r in run(wadm.call_list(ADMIN))["rows"]]
    assert order[:3] == ["gone", "early", "never"]


def test_logging_calls(db, monkeypatch):
    res = run(wadm.log_call("gone", wadm.CallRequest(outcome="no_answer"), ADMIN))
    assert res["call"]["created_by"] == "boss@x.com"
    rows = rows_by_id(run(wadm.call_list(ADMIN)))
    assert rows["gone"]["call"]["outcome"] == "no_answer" and not rows["gone"]["contacted"]

    at(monkeypatch, ist(6, 15))  # the second call is later
    run(wadm.log_call("gone", wadm.CallRequest(outcome="talked", note="  Exams till 10 Dec, will catch up  "), ADMIN))
    res = run(wadm.call_list(ADMIN))
    g = rows_by_id(res)["gone"]
    assert g["call"]["outcome"] == "talked" and g["call"]["note"] == "Exams till 10 Dec, will catch up"
    assert g["calls"] == 2 and g["contacted"]
    assert res["counts"]["to_call"] == 2 and res["counts"]["contacted"] == 1

    history = run(wadm.person_calls("gone", ADMIN))["calls"]
    assert [c["outcome"] for c in history] == ["talked", "no_answer"]


def test_unknown_outcome_is_refused():
    with pytest.raises(Exception):
        wadm.CallRequest(outcome="maybe")


def test_call_for_nobody_is_refused(db):
    with pytest.raises(HTTPException) as e:
        run(wadm.log_call("nobody", wadm.CallRequest(outcome="talked"), ADMIN))
    assert e.value.status_code == 404


def test_without_migration_022_the_list_still_works(db, monkeypatch):
    db.missing.add("winterarc_calls")
    res = run(wadm.call_list(ADMIN))
    assert res["calls_ready"] is False and res["counts"]["dropped"] == 3
    with pytest.raises(HTTPException) as e:
        run(wadm.log_call("gone", wadm.CallRequest(outcome="talked"), ADMIN))
    assert e.value.status_code == 503
    assert run(wadm.person_calls("gone", ADMIN)) == {"calls": [], "calls_ready": False}
