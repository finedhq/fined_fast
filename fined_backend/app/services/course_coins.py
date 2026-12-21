# FinCoins in a standard course (migration 036).
#
# In a graded module the server marks every try at a quick-check question:
#   * a question finishes on a right answer or on its 3rd try;
#   * a right 1st / 2nd / 3rd try pays 10 / 5 / 2 FinCoins, three wrong tries 0;
#   * the answer key and explanation are only sent once a question is finished;
#   * a question pays once, ever (a replay or a retake never pays again).
# Only the questions pay: in a graded module the other parts (warm-up,
# chapters, hands-on tools) are worth 0 FinCoins.
#
# Which modules are graded: v2 (scrolly) modules with at least one quiz card,
# except a course test (a completion card with `pass_mark`), which keeps its
# own one-answer-per-question rules and retakes (see course_test.py).
from typing import Optional

from app.services.course_test import pass_mark_of
from app.services.winterarc_rules import answer_fits, hide_answer, is_quiz  # noqa: F401 (re-exported)

TRY_COINS = (10, 5, 2)
MAX_TRIES = len(TRY_COINS)
ANSWERS = "course_answers"

# FinCoins per card type in modules that aren't graded (older card-by-card
# courses and the course test), used when a card sets no allotted_fincoins.
DEFAULT_FINCOINS: dict[str, int] = {
    "cinematic": 0,
    "concept": 2,
    "chart": 2,
    "scenario": 3,
    "risk_spectrum": 2,
    "slider_calculator": 2,
    "pill_selector": 3,
    "interactive": 2,
    "quiz": 10,
    "completion": 0,
    "narrative": 0,
    "hero": 0,
    "model": 10,
}

SCROLLY_TEMPLATES = {"hero", "narrative", "model", "quiz", "completion"}


def allotted(card_data: dict) -> Optional[int]:
    """The FinCoins a card sets for itself (allotted_fincoins; cards saved before
    the rename still carry allotted_finstars), or None if it sets none."""
    d = card_data or {}
    for key in ("allotted_fincoins", "allotted_finstars"):
        if d.get(key) is not None:
            try:
                return max(0, int(d[key]))
            except (TypeError, ValueError):
                return None
    return None


def card_fincoins(card_data: dict, card_template: str) -> int:
    """What a card in a module that isn't graded pays when completed."""
    val = allotted(card_data)
    return DEFAULT_FINCOINS.get(card_template, 2) if val is None else val


def _template(card: dict) -> str:
    return card.get("card_template") or (card.get("card_data") or {}).get("card_type") or ""


def is_graded_module(cards: list[dict]) -> bool:
    """A v2 module with quick-check questions that isn't the course test."""
    templates = {_template(c) for c in cards}
    return (
        "quiz" in templates
        and templates <= SCROLLY_TEMPLATES
        and bool(templates & {"hero", "narrative"})
        and pass_mark_of(cards) is None
    )


def coins_for(try_no: int, right: bool) -> int:
    if not right or try_no < 1 or try_no > MAX_TRIES:
        return 0
    return TRY_COINS[try_no - 1]


def on_offer(tries_used: int) -> int:
    """What a right answer on the next try would pay."""
    return TRY_COINS[tries_used] if 0 <= tries_used < MAX_TRIES else 0


def is_finished(tries: int, right: bool) -> bool:
    return right or tries >= MAX_TRIES


def question_state(row: Optional[dict], legacy_done: bool = False) -> dict:
    """A question as the module page sees it. `legacy_done`: the learner
    finished it before grading existed (a completed userCourses row): it counts
    as finished and pays nothing more."""
    if legacy_done and not (row and row.get("finished")):
        return {"tries": 0, "tries_left": 0, "finished": True, "right": False,
                "coins": 0, "on_offer": 0, "worth": 0, "tried": [], "answer": None, "legacy": True}
    tries = (row or {}).get("tries") or 0
    finished = bool((row or {}).get("finished"))
    coins = (row or {}).get("coins") or 0
    return {
        "tries": tries,
        "tries_left": 0 if finished else MAX_TRIES - tries,
        "finished": finished,
        "right": bool((row or {}).get("is_correct")),
        "coins": coins,
        "on_offer": 0 if finished else on_offer(tries),
        # The most the question can pay: the module's "out of" total adds these
        "worth": TRY_COINS[0],
        # The last wrong answer (only the last is stored), so it stays greyed out
        "tried": [row["last_answer"]] if row and tries and not finished and row.get("last_answer") else [],
        # The answer that finished it, so the page can show it answered
        "answer": (row or {}).get("last_answer") if finished else None,
    }


def package_card(card: dict, state: Optional[dict]) -> dict:
    """A card of a graded module as the module page receives it: a quiz card
    without its answer key until the question is finished; any other card
    worth 0 FinCoins (only the questions pay)."""
    d = card.get("card_data") or {}
    if not is_quiz(card):
        if _template(card) == "completion":
            return card
        d = {k: v for k, v in d.items() if k != "allotted_finstars"}
        return {**card, "card_data": {**d, "allotted_fincoins": 0}}
    if state and state.get("finished"):
        return card
    return {**card, "card_data": hide_answer(d)}


def is_coin_log(description: Optional[str]) -> bool:
    """A finScoreLogs row that records FinCoins (or, before the rename,
    FinStars) rather than a FinScore change."""
    d = (description or "").lower()
    return "fincoins" in d or "finstars" in d
