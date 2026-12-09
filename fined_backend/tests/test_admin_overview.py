"""Admin home site numbers (routes/admin_overview.py): counting only."""
from datetime import datetime, timedelta, timezone

from app.routes.admin_overview import summarize

IST = timezone(timedelta(hours=5, minutes=30))
NOW = datetime(2026, 12, 7, 10, 0, tzinfo=IST)


def run(**kw):
    args = dict(users=[], certificates=[], courses=[], articles=[], feedback=[], latest_feedback=[], contacts=[],
                subscribers=[], waitlist=[], now=NOW)
    args.update(kw)
    return summarize(**args)


def test_learners_counted_by_ist_day():
    users = [
        # 6 Dec 20:00 UTC is 7 Dec 01:30 IST: joined today
        {"created_at": "2026-12-06T20:00:00+00:00", "last_active_date": "2026-12-07", "ongoing_course_id": "c1"},
        {"created_at": "2026-12-02T10:00:00+05:30", "last_active_date": "2026-12-01", "ongoing_course_id": "c1"},
        {"created_at": "2026-11-12T10:00:00+05:30", "last_active_date": "2026-11-20", "ongoing_course_id": None},
        {"created_at": None, "last_active_date": None},
    ]
    out = run(users=users)
    assert out["learners"] == {"total": 4, "joined_today": 1, "joined_7d": 2, "active_today": 1, "active_7d": 2, "active_30d": 3}
    days = {d["day"]: d["count"] for d in out["signups"]}
    assert len(days) == 14 and days["2026-12-07"] == 1 and days["2026-12-02"] == 1
    assert "2026-11-12" not in days  # the back-filled day stays off the chart


def test_courses_learning_now_and_certificates():
    courses = [
        {"id": "c1", "title": "Basics", "slug": "basics", "status": "published"},
        {"id": "c2", "title": "Draft one", "slug": "d", "status": "draft"},
        {"id": "wa", "title": "WinterArc", "slug": "winterarc", "status": "draft"},
    ]
    users = [{"ongoing_course_id": "c1", "last_active_date": "2026-12-01"}, {"ongoing_course_id": "c1", "last_active_date": "2026-11-01"},
             {"ongoing_course_id": "c2"}]
    certs = [{"course_id": "c1", "issued_at": "2026-12-05T10:00:00+05:30"}, {"course_id": "c1", "issued_at": "2026-10-01T10:00:00+05:30"}]
    out = run(users=users, courses=courses, certificates=certs)
    assert [c["id"] for c in out["courses"]] == ["c1", "c2"]  # WinterArc has its own section
    assert out["courses"][0]["learning_now"] == 2 and out["courses"][0]["certificates"] == 2
    assert out["courses"][0]["learning_active"] == 1  # the other one last came on 1 Nov: stalled
    assert out["certificates"] == {"total": 2, "last_7d": 1}


def test_articles_feedback_and_lists():
    out = run(
        articles=[{"status": "published"}, {"status": "published"}, {"status": "draft"}, {"status": None}],
        feedback=[{"q1_helpfulness": 5, "q7_returnLikelihood": 4}, {"q1_helpfulness": 4, "q7_returnLikelihood": None}],
        latest_feedback=[{"created_at": "x", "name": "A", "q1_helpfulness": 5, "additionalFeedback": "  Nice  "}],
        subscribers=[{"enteredEmail": "a@x.com"}, {"enteredEmail": "A@x.com"}, {"enteredEmail": "b@x.com"}],
        waitlist=[{"id": 1}],
    )
    assert out["articles"] == {"published": 3, "draft": 1, "other": 0}
    assert out["feedback"]["helpfulness"] == 4.5 and out["feedback"]["return_likelihood"] == 4.0
    assert out["feedback"]["latest"][0]["text"] == "Nice"
    assert out["newsletter_subscribers"] == 2 and out["waitlist"] == 1


def test_unreadable_sources_are_none_not_errors():
    out = run(users=None, certificates=None, courses=None, articles=None, feedback=None, contacts=None,
              subscribers=None, waitlist=None)
    assert out["learners"] is None and out["signups"] is None and out["courses"] is None
    assert out["feedback"] is None and out["messages"] is None and out["newsletter_subscribers"] is None


def test_empty_database():
    out = run()
    assert out["learners"]["total"] == 0 and out["feedback"]["helpfulness"] is None
    assert sum(d["count"] for d in out["signups"]) == 0
