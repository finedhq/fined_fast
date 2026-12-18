"""The 'chart_pick' quiz format (WinterArc Days 22–24): a tap on the live
chart is saved as a candle date or a price band id and graded on the server."""
import pytest
from pydantic import ValidationError

from app.models.card_data import QuizCardData, quiz_answer_key, quiz_is_right
from app.services import winterarc_rules as R

BAR = {"card_type": "quiz", "format": "chart_pick", "title": "t", "question": "q", "explanation": "e",
       "chart": {"series": "ta"}, "pick": "bar", "accept": ["2025-08-14", "2025-08-15"]}
BAND = {**BAR, "pick": "band", "accept": ["b2"],
        "bands": [{"id": "b1", "lo": 50, "hi": 55}, {"id": "b2", "lo": 55, "hi": 60}, {"id": "b3", "lo": 60, "hi": 65}]}


def test_valid_cards():
    QuizCardData(**BAR)
    QuizCardData(**BAND)


@pytest.mark.parametrize("bad", [
    {**BAR, "accept": []},
    {**BAR, "chart": None},
    {**BAR, "accept": ["14 Aug"]},
    {**BAND, "accept": ["b9"]},
    {**BAND, "bands": [{"id": "b2", "lo": 60, "hi": 55}, {"id": "b1", "lo": 1, "hi": 2}]},
])
def test_invalid_cards(bad):
    with pytest.raises(ValidationError):
        QuizCardData(**bad)


def test_grading():
    assert quiz_is_right(BAR, "2025-08-15")
    assert not quiz_is_right(BAR, "2025-08-16")
    assert quiz_is_right(BAND, "b2") and not quiz_is_right(BAND, "b1")
    assert quiz_answer_key(BAR) == "2025-08-14"


def test_answer_fits():
    assert R.answer_fits(BAR, "2025-01-02")
    assert not R.answer_fits(BAR, "b2")
    assert R.answer_fits(BAND, "b1") and not R.answer_fits(BAND, "2025-01-02")


def test_answer_hidden_until_finished():
    hidden = R.hide_answer(BAND)
    assert "accept" not in hidden and "explanation" not in hidden
    assert hidden["bands"] == BAND["bands"]
