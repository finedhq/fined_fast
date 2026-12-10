"""WinterArc hub "your rank" card and daily-winner share cards (no DB)."""
from datetime import timedelta

from app.routes.winterarc_days import standing_summary
from app.services import winterarc_rules as R


def test_overall_rank_and_gap():
    now = R.opens_at(5)
    out = standing_summary({"rank": 12, "points": 80}, {"rank": 11, "points": 92}, 340, None, 5, [], now)
    assert out["overall"] == {"rank": 12, "points": 80, "players": 340, "gap_to_next": 12, "days_to_next": None,
                              "next_rank": 11}
    assert out["today"] is None and out["day_wins"] == []


def test_gap_in_on_time_days_comes_before_points():
    # Migration 027: the final board ranks by days finished on time first
    now = R.opens_at(12)
    out = standing_summary({"rank": 5, "points": 300, "on_time_days": 9}, {"rank": 4, "points": 250, "on_time_days": 11},
                           50, None, 12, [], now)["overall"]
    assert (out["gap_to_next"], out["days_to_next"], out["next_rank"]) == (None, 2, 4)
    out = standing_summary({"rank": 5, "points": 200, "on_time_days": 11}, {"rank": 4, "points": 230, "on_time_days": 11},
                           50, None, 12, [], now)["overall"]
    assert (out["gap_to_next"], out["days_to_next"]) == (30, None)


def test_leader_has_no_gap_and_not_on_board_is_none():
    now = R.opens_at(5)
    top = standing_summary({"rank": 1, "points": 200}, None, 10, None, 5, [], now)
    assert top["overall"]["gap_to_next"] is None and top["overall"]["next_rank"] is None
    assert standing_summary(None, None, 10, None, 5, [], now)["overall"] is None


def test_today_rank_only_during_the_challenge():
    now = R.opens_at(5)
    assert standing_summary(None, None, 0, {"rank": 3, "points": 30}, 5, [], now)["today"] == {"day": 5, "rank": 3, "points": 30}
    assert standing_summary(None, None, 0, {"rank": 3, "points": 30}, None, [], now)["today"] is None


def test_day_wins_only_once_the_day_board_is_final_newest_first():
    won = [{"day_no": 2, "points": 30, "rank": 1}, {"day_no": 4, "points": 33, "rank": 1},
           {"day_no": 5, "points": 30, "rank": 1}, {"day_no": 99, "points": 1, "rank": 1}]
    # Day 5's board is still open (36 h from its start); Day 4's closed at Day 5 noon
    now = R.day_closes(4) + timedelta(minutes=1)
    assert now < R.day_closes(5)
    out = standing_summary(None, None, 0, None, 5, won, now)
    assert out["day_wins"] == [{"day": 4, "points": 33}, {"day": 2, "points": 30}]


def test_name_and_college_for_the_winner_card():
    now = R.opens_at(5)
    out = standing_summary(None, None, 0, None, 5, [], now, {"name": "Sahil Kumar", "college": "BS College", "id": "x"})
    assert out["name"] == "Sahil Kumar" and out["college"] == "BS College"
    assert "id" not in out
    assert standing_summary(None, None, 0, None, 5, [], now)["name"] is None
