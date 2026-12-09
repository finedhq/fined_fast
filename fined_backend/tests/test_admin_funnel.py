"""Course funnel for the admin (routes/admin_funnel.py): counting only."""
from datetime import datetime, timedelta, timezone

from app.routes.admin_funnel import summarize_funnel

IST = timezone(timedelta(hours=5, minutes=30))
NOW = datetime(2026, 12, 9, 10, 0, tzinfo=IST)
COURSE = {"id": "c1", "title": "Basics", "status": "published"}
MODULES = [
    {"id": "m1", "title": "One", "order_index": 1, "status": "published"},
    {"id": "m2", "title": "Two", "order_index": 2, "status": "published"},
    {"id": "m3", "title": "Hidden", "order_index": 3, "status": "draft"},
]
QUIZ = {"card_type": "quiz", "options": [{"id": "a", "is_correct": False}, {"id": "b", "is_correct": True}]}
CARDS = [
    {"card_id": "k1", "module_id": "m1", "title": "Intro", "order_index": 1, "card_template": "cinematic", "card_data": {}},
    {"card_id": "k2", "module_id": "m1", "title": "Quiz", "order_index": 2, "card_template": "quiz", "card_data": QUIZ},
    {"card_id": "k3", "module_id": "m2", "title": "Two-a", "order_index": 1, "card_template": "cinematic", "card_data": {}},
    {"card_id": "kx", "module_id": "m3", "title": "Draft card", "order_index": 1, "card_template": "cinematic", "card_data": {}},
]


def row(email, card, day, answer=None, status="completed"):
    mod = next(c["module_id"] for c in CARDS if c["card_id"] == card)
    return {"email": email, "module_id": mod, "card_id": card, "status": status, "user_answer": answer,
            "completion_date": f"2026-{day}", "created_at": f"2026-{day}T10:00:00+05:30"}


def run(progress, certs=(), users=10):
    return summarize_funnel(COURSE, MODULES, CARDS, progress, list(certs), [{"email": f"u{i}"} for i in range(users)], NOW)


PROGRESS = [
    # a: finished everything, got the certificate
    row("a", "k1", "12-01"), row("a", "k2", "12-01", "b"), row("a", "k3", "12-03"),
    # b: finished module 1 (wrong answer), active (8 Dec)
    row("b", "k1", "12-08"), row("b", "k2", "12-08", "a"),
    # c: only the first card, long ago -> stalled at k1
    row("c", "k1", "11-01"),
    # d: opened the quiz but never completed it, long ago -> stalled, nothing done
    row("d", "k2", "11-02", status="in_progress"),
]


def test_funnel_steps_and_biggest_drop():
    out = run(PROGRESS, certs=[{"email": "A", "issued_at": "2026-12-03"}])
    steps = [(s["label"], s["count"]) for s in out["steps"]]
    assert steps == [("Signed up to FinEd", 10), ("Started the course", 4), ("Finished Module 1: One", 2),
                     ("Finished Module 2: Two", 1), ("Got the certificate", 1)]
    assert out["steps"][1]["of_previous"] == 40.0
    assert out["steps"][2].get("biggest_drop") is True  # 4 -> 2 is the biggest fall after starting
    assert out["totals"] == {"started": 4, "finished_all": 1, "certificates": 1,
                             "in_progress_active": 1, "in_progress_stalled": 2}


def test_module_and_card_rows():
    out = run(PROGRESS)
    assert len(out["modules"]) == 2  # the draft module is left out
    m1 = out["modules"][0]
    assert (m1["started"], m1["finished"], m1["finish_rate"]) == (3, 2, 66.7)
    k1, k2 = m1["card_rows"]
    assert (k1["reached"], k1["lost"], k1["stopped_here"]) == (3, 0, 1)
    assert (k2["reached"], k2["lost"]) == (2, 1)
    assert (k2["answered"], k2["right"], k2["right_pct"]) == (2, 1, 50.0)
    m2 = out["modules"][1]
    assert m2["median_days"] == 0


def test_hard_questions_need_five_answers_and_weeks():
    progress = [row(f"p{i}", "k2", "12-07", "b" if i < 2 else "a") for i in range(6)]
    out = run(progress)
    assert [(q["title"], q["right_pct"]) for q in out["hard_questions"]] == [("Quiz", 33.3)]
    assert len(out["weeks"]) == 12
    this_week = out["weeks"][-1]
    assert this_week["week"] == "2026-12-07" and this_week["started"] == 6


def test_empty_course():
    out = summarize_funnel(COURSE, [], [], [], [], [], NOW)
    assert out["totals"]["started"] == 0 and out["modules"] == [] and out["hard_questions"] == []
