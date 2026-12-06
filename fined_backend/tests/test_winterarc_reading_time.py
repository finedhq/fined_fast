# WinterArc reading time: a question waits `unlock_after_s` seconds after the
# person first opened its day. No database.
from datetime import datetime, timedelta, timezone

from app.models.card_data import validate_card_data
from app.services import winterarc_rules as R

IST = timezone(timedelta(hours=5, minutes=30))
OPENED = datetime(2026, 12, 7, 9, 0, tzinfo=IST)


def test_no_wait_without_a_reading_time():
    assert R.unlocks_at({}, OPENED) is None
    assert R.seconds_until_unlock({}, OPENED, OPENED) == 0
    assert R.seconds_until_unlock({"unlock_after_s": 0}, OPENED, OPENED) == 0


def test_no_wait_when_the_open_time_is_unknown():
    # migration 021 not run: nothing waits
    assert R.seconds_until_unlock({"unlock_after_s": 300}, None, OPENED) == 0


def test_counts_down_from_the_first_open():
    cd = {"unlock_after_s": 150}
    assert R.unlocks_at(cd, OPENED) == OPENED + timedelta(seconds=150)
    assert R.seconds_until_unlock(cd, OPENED, OPENED) == 150
    assert R.seconds_until_unlock(cd, OPENED, OPENED + timedelta(seconds=149, milliseconds=500)) == 1
    assert R.seconds_until_unlock(cd, OPENED, OPENED + timedelta(seconds=150)) == 0
    assert R.seconds_until_unlock(cd, OPENED, OPENED + timedelta(hours=3)) == 0


def test_bad_values_mean_no_wait():
    assert R.unlock_after_s({"unlock_after_s": "abc"}) == 0
    assert R.unlock_after_s({"unlock_after_s": -5}) == 0
    assert R.unlock_after_s(None) == 0


def _quiz(**extra):
    return {"card_type": "quiz", "title": "Quick check", "question": "Q?", "explanation": "Because.",
            "options": [{"id": "a", "text": "A", "is_correct": True}, {"id": "b", "text": "B", "is_correct": False}],
            **extra}


def test_quiz_keeps_reading_time():
    out = validate_card_data("quiz", _quiz(unlock_after_s=120))
    assert out["unlock_after_s"] == 120
    assert validate_card_data("quiz", _quiz())["unlock_after_s"] == 0


def test_ticket_card_keeps_its_ticket_id_and_hides_the_route():
    ticket = {"card_type": "quiz", "format": "sort", "title": "Ticket 1", "question": "Route it.", "explanation": "Bank first.",
              "ticket_id": "t1",
              "items": [{"id": "r1", "label": "Step 1", "zone": "company"}, {"id": "r2", "label": "Step 2", "zone": "rbi_omb"}],
              "zones": [{"id": "company", "label": "The company"}, {"id": "rbi_omb", "label": "RBI Ombudsman"}]}
    out = validate_card_data("quiz", ticket)
    assert out["ticket_id"] == "t1"
    hidden = R.hide_answer(out)
    assert hidden["ticket_id"] == "t1"
    assert all("zone" not in i for i in hidden["items"]) and "explanation" not in hidden
    assert R.answer_fits(out, "r1=company;r2=rbi_omb") and R.answer_fits(out, "r1=rbi_omb;r2=company")
    assert not R.answer_fits(out, "r1=company")
