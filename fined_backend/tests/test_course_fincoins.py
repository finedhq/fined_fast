# FinCoins in a standard course (migration 036, services/course_coins.py):
# server-marked quick checks, 10 / 5 / 2 for a right 1st / 2nd / 3rd try,
# answers hidden until a question is finished, and each question paid once.
import asyncio
import uuid

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.repositories import course_repo as course_repo_module
from app.routes import courses as C
from app.services import course_coins as CC

MODULE = "11111111-1111-1111-1111-111111111111"
COURSE = "22222222-2222-2222-2222-222222222222"
Q1 = "33333333-3333-3333-3333-333333333331"
Q2 = "33333333-3333-3333-3333-333333333332"
ASHA = AuthUser(email="asha@x.com", sub="u")


def quiz(card_id, slug, right="b"):
    return {
        "card_id": card_id, "module_id": MODULE, "slug": slug, "order_index": 2, "card_template": "quiz",
        "card_data": {
            "card_type": "quiz", "question": "Which?", "explanation": "Because.",
            "options": [{"id": o, "text": o.upper(), "is_correct": o == right} for o in "abcd"],
        },
    }


def cards():
    return [
        {"card_id": "h", "module_id": MODULE, "slug": "hero", "order_index": 0, "card_template": "hero", "card_data": {"card_type": "hero"}},
        {"card_id": "n", "module_id": MODULE, "slug": "ch1", "order_index": 1, "card_template": "narrative", "card_data": {"card_type": "narrative"}},
        quiz(Q1, "q1"),
        quiz(Q2, "q2", right="c"),
        {"card_id": "z", "module_id": MODULE, "slug": "done", "order_index": 9, "card_template": "completion", "card_data": {"card_type": "completion"}},
    ]


class FakeQuery:
    def __init__(self, db, table):
        self.db, self.table, self.filters, self.op, self.payload = db, table, [], "select", None

    def select(self, *_):
        return self

    def eq(self, k, v):
        self.filters.append(lambda r: r.get(k) == v)
        return self

    def match(self, m):
        for k, v in m.items():
            self.eq(k, v)
        return self

    def in_(self, k, vs):
        self.filters.append(lambda r: r.get(k) in vs)
        return self

    def order(self, *_, **__):
        return self

    def limit(self, *_):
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
            new = [{"id": str(uuid.uuid4()), **r} for r in self.payload]
            rows.extend(new)
            return type("R", (), {"data": new})
        hit = [r for r in rows if all(f(r) for f in self.filters)]
        if self.op == "update":
            for r in hit:
                r.update(self.payload)
        return type("R", (), {"data": [dict(r) for r in hit]})


class FakeRpc:
    def __init__(self, db, name, args):
        self.db, self.name, self.args = db, name, args

    def execute(self):
        assert self.name == "course_add_coins"
        user = next(u for u in self.db["users"] if u["email"] == self.args["p_email"])
        user["fin_coins"] = (user.get("fin_coins") or 0) + max(0, self.args["p_coins"])
        return type("R", (), {"data": user["fin_coins"]})


class FakeSupabase:
    def __init__(self, db):
        self.db = db

    def from_(self, table):
        return FakeQuery(self.db, table)

    def rpc(self, name, args):
        return FakeRpc(self.db, name, args)


@pytest.fixture
def db(monkeypatch):
    data = {
        "modules": [{"id": MODULE, "slug": "m1", "course_id": COURSE, "status": "published", "order_index": 1, "title": "M1"}],
        "courses": [{"id": COURSE, "slug": "c1", "status": "published", "title": "C1"}],
        "cards": cards(),
        "users": [{"email": "asha@x.com", "fin_coins": 7}],
        "userCourses": [],
        "course_answers": [],
    }
    fake = FakeSupabase(data)
    monkeypatch.setattr(C, "supabase", fake)
    monkeypatch.setattr(course_repo_module, "supabase", fake)
    return data


def run(coro):
    return asyncio.run(coro)


def answer(card_id, a):
    return run(C.answer_question("m1", C.CourseAnswerRequest(card_id=card_id, answer=a), ASHA))


def coins(db):
    return db["users"][0]["fin_coins"]


def test_try_coins():
    assert [CC.coins_for(n, True) for n in (1, 2, 3, 4)] == [10, 5, 2, 0]
    assert CC.coins_for(1, False) == 0
    assert [CC.on_offer(n) for n in (0, 1, 2, 3)] == [10, 5, 2, 0]


def test_which_modules_are_graded():
    assert CC.is_graded_module(cards())
    test = cards()
    test[-1]["card_data"]["pass_mark"] = 1  # the course test keeps its own rules
    assert not CC.is_graded_module(test)
    assert not CC.is_graded_module([c for c in cards() if c["card_template"] != "quiz"])
    old = [{"card_template": "concept", "card_data": {}}, {"card_template": "quiz", "card_data": {}}]
    assert not CC.is_graded_module(old)  # card-by-card courses keep their per-card FinCoins


def test_right_first_try_pays_10_once(db):
    out = answer(Q1, "b")
    assert out["finished"] and out["right"] and out["coins"] == 10
    assert out["card_data"]["explanation"] == "Because." and out["fin_coins"] == 17
    assert coins(db) == 17
    with pytest.raises(HTTPException) as again:
        answer(Q1, "b")
    assert again.value.status_code == 409
    assert coins(db) == 17


def test_tries_pay_5_then_2_then_nothing(db):
    first = answer(Q1, "a")
    assert not first["finished"] and first["tries_left"] == 2 and first["on_offer"] == 5
    assert "card_data" not in first and first["tried"] == ["a"]
    second = answer(Q1, "b")
    assert second["finished"] and second["coins"] == 5
    answer(Q2, "a")
    answer(Q2, "b")
    third = answer(Q2, "c")
    assert third["coins"] == 2
    assert coins(db) == 7 + 5 + 2


def test_three_wrong_tries_finish_with_nothing(db):
    for a in ("a", "b", "d"):
        out = answer(Q2, a)
    assert out["finished"] and not out["right"] and out["coins"] == 0
    assert out["card_data"]["options"][2]["is_correct"] is True  # the answer is shown now
    assert coins(db) == 7


def test_malformed_answer_uses_no_try(db):
    with pytest.raises(HTTPException) as bad:
        answer(Q1, "zzz")
    assert bad.value.status_code == 400
    assert db["course_answers"] == []


def test_answered_before_grading_is_finished_and_unpaid(db):
    db["userCourses"].append({"email": "asha@x.com", "card_id": Q1, "module_id": MODULE, "progress_type": "card", "status": "completed", "user_answer": "a"})
    with pytest.raises(HTTPException) as done:
        answer(Q1, "b")
    assert done.value.status_code == 409
    assert coins(db) == 7


def test_bundle_hides_answers_until_finished(db):
    answer(Q1, "b")
    bundle = run(C._build_bundle_response(COURSE, "C1", "c1", MODULE, "M1", 1, "asha@x.com", write_ongoing=False, viewer=ASHA))
    assert bundle["graded"] is True
    by_id = {c["card_id"]: c for c in bundle["cards"]}
    assert by_id[Q1]["card_data"]["explanation"] == "Because."
    assert "explanation" not in by_id[Q2]["card_data"]
    assert all("is_correct" not in o for o in by_id[Q2]["card_data"]["options"])
    assert bundle["questions"][Q1]["coins"] == 10 and bundle["questions"][Q1]["finished"]
    assert bundle["questions"][Q2] == {**bundle["questions"][Q2], "finished": False, "on_offer": 10, "worth": 10}


def test_old_card_names_still_read():
    assert CC.card_fincoins({"allotted_finstars": 4}, "concept") == 4
    assert CC.card_fincoins({"allotted_fincoins": 3, "allotted_finstars": 9}, "concept") == 3
    assert CC.card_fincoins({}, "concept") == 2
    from app.models.card_data import validate_card_data
    saved = validate_card_data("quiz", {
        "title": "Q", "question": "Q?", "explanation": "E.", "allotted_finstars": 6,
        "options": [{"id": "a", "text": "A", "is_correct": True}, {"id": "b", "text": "B", "is_correct": False}],
    })
    assert saved["allotted_fincoins"] == 6 and "allotted_finstars" not in saved


def test_coin_logs_are_told_apart():
    assert CC.is_coin_log("Earned +20 FinCoins for Share an Article")
    assert CC.is_coin_log("Earned +20 FinStars for Share an Article")
    assert not CC.is_coin_log("+20 for completing module")


def test_bundle_parts_other_than_questions_pay_nothing(db):
    db["cards"][1]["card_data"]["allotted_finstars"] = 4
    bundle = run(C._build_bundle_response(COURSE, "C1", "c1", MODULE, "M1", 1, "asha@x.com", write_ongoing=False, viewer=ASHA))
    by_slug = {c["slug"]: c["card_data"] for c in bundle["cards"]}
    assert by_slug["hero"]["allotted_fincoins"] == 0
    assert by_slug["ch1"]["allotted_fincoins"] == 0 and "allotted_finstars" not in by_slug["ch1"]
    answer(Q1, "a")
    answer(Q1, "b")
    again = run(C._build_bundle_response(COURSE, "C1", "c1", MODULE, "M1", 1, "asha@x.com", write_ongoing=False, viewer=ASHA))
    assert again["questions"][Q1]["answer"] == "b" and again["questions"][Q1]["coins"] == 5
