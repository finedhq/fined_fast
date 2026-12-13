"""E-Cell RBU Community Program (ECP) perks: who counts as ECP, the ECP-only
boards (ranked among ECP members), the ECP referral prize, and the admin's
member-list check. No database: the engine tests' in-memory stand-in."""
import asyncio

import pytest
from fastapi import HTTPException

from app.dependencies import AuthUser
from app.routes import winterarc as wa
from app.routes import winterarc_days as wd
from app.routes.winterarc_admin import ecp_check
from app.services import winterarc_ecp as E
from test_winterarc_engine import DB

ECP_ME = AuthUser(email="ecp@x.com", sub="e1")
FCC_ME = AuthUser(email="fcc@x.com", sub="f1")
OTHER = AuthUser(email="other@x.com", sub="o1")
ADMIN = AuthUser(email="boss@x.com", sub="a1", roles=["Admin"])


def run(coro):
    return asyncio.run(coro)


def board_row(email, name, points, rank, reached="2026-12-02T10:00:00+05:30"):
    return {"email": email, "display_name": name, "points": points, "on_time_days": 1, "rank": rank, "reached_at": reached}


@pytest.fixture
def db(monkeypatch):
    fake = DB()
    monkeypatch.setattr(wd, "supabase", fake)
    wd.clear_cache()
    fake.tables["winterarc_waitlist"] = [
        {"id": "w1", "email": "ecp@x.com", "name": "Asha Rao", "referral_code": "AAA111", "heard_from": "ecell_rbu"},
        {"id": "w2", "email": "ecp2@x.com", "name": "Vikram Shah", "referral_code": "BBB222", "heard_from": "ecell_rbu"},
        {"id": "w3", "email": "ecp3@x.com", "name": "Neha", "referral_code": "CCC333", "heard_from": "ecell_rbu"},
        {"id": "w4", "email": "other@x.com", "name": "Om Pal", "referral_code": "DDD444", "heard_from": "instagram"},
        {"id": "w5", "email": "gone@x.com", "name": "Gone", "referral_code": "EEE555", "heard_from": "ecell_rbu",
         "disqualified_at": "2026-12-01T00:00:00+05:30"},
        {"id": "w6", "email": "fcc@x.com", "name": "Ravi Iyer", "referral_code": "FFF666", "heard_from": "fcc_vjti"},
    ]
    fake.tables["winterarc_board_final"] = [
        board_row("other@x.com", "Om P.", 120, 1),
        board_row("ecp2@x.com", "Vikram S.", 100, 2),
        board_row("ecp@x.com", "Asha R.", 90, 3),
        board_row("gone@x.com", "Gone", 90, 3),
        board_row("ecp3@x.com", "Neha", 90, 3, reached="2026-12-02T11:00:00+05:30"),
        board_row("fcc@x.com", "Ravi I.", 80, 6),
    ]
    fake.tables["winterarc_board_week"] = [
        {**board_row("ecp@x.com", "Asha R.", 40, 1), "week_no": 1},
        {**board_row("other@x.com", "Om P.", 30, 2), "week_no": 1},
        {**board_row("ecp2@x.com", "Vikram S.", 50, 1), "week_no": 2},
    ]
    fake.tables["winterarc_referral_contests"] = [
        {"contest": "nov", "code": "DDD444", "referrer_name": "Om Pal", "referrals": 9, "reached_at": "2026-12-05", "rank": 1, "joined": 9},
        {"contest": "nov", "code": "BBB222", "referrer_name": "Vikram Shah", "referrals": 4, "reached_at": "2026-12-06", "rank": 2, "joined": 6},
        {"contest": "nov", "code": "AAA111", "referrer_name": "Asha Rao", "referrals": 2, "reached_at": "2026-12-04", "rank": 3, "joined": 5},
        {"contest": "nov", "code": "FFF666", "referrer_name": "Ravi Iyer", "referrals": 1, "reached_at": "2026-12-07", "rank": 4, "joined": 2},
        {"contest": "dec", "code": "AAA111", "referrer_name": "Asha Rao", "referrals": 7, "reached_at": "2026-12-20", "rank": 1, "joined": 7},
    ]
    return fake


def test_rerank_keeps_order_and_ties():
    rows = [{"rank": 7, "reached_at": "b"}, {"rank": 2, "reached_at": "a"}, {"rank": 7, "reached_at": "a"}, {"rank": 9}]
    out = E.rerank(rows)
    assert [r["rank"] for r in out] == [1, 2, 2, 4]
    assert [r["board_rank"] for r in out] == [2, 7, 7, 9]


def test_short_name():
    assert E.short_name("asha rao") == "asha R."
    assert E.short_name("Neha") == "Neha"
    assert E.short_name(None) == "WinterArc player"


def test_ecp_board_is_ranked_among_ecp_members(db):
    out = run(wd.leaderboard(None, "ecp", ECP_ME))
    assert out["board"] == "ecell_rbu" and out["ecp"] is True and out["partner"] == "ecell_rbu"
    # Om (not ECP) and Gone (disqualified) are left out; the tie at 90 stays a tie
    assert [(r["name"], r["rank"]) for r in out["rows"]] == [("Vikram S.", 1), ("Asha R.", 2), ("Neha", 2)]
    assert out["me"]["name"] == "Asha R." and out["me"]["me"] is True


def test_ecp_weekly_board(db):
    out = run(wd.leaderboard(1, "ecp", ECP_ME))
    assert [(r["name"], r["rank"]) for r in out["rows"]] == [("Asha R.", 1)]


def test_ecp_board_only_for_ecp_members(db):
    with pytest.raises(HTTPException) as e:
        run(wd.leaderboard(None, "ecp", OTHER))
    assert e.value.status_code == 403
    assert run(wd.leaderboard(None, "ecp", ADMIN))["rows"]  # admins can look


def test_main_board_says_whether_you_are_ecp(db):
    assert run(wd.leaderboard(None, None, ECP_ME))["ecp"] is True
    out = run(wd.leaderboard(None, None, OTHER))
    assert out["ecp"] is False and out["board"] == "all" and out["partner"] is None
    assert len(out["rows"]) == 6


# --- FCC VJTI: the same perks, its own members ------------------------------

def test_fcc_board_is_ranked_among_fcc_members(db):
    out = run(wd.leaderboard(None, "fcc_vjti", FCC_ME))
    assert out["board"] == "fcc_vjti" and out["partner"] == "fcc_vjti" and out["ecp"] is False
    assert out["partner_name"] == "FCC VJTI"
    assert [(r["name"], r["rank"]) for r in out["rows"]] == [("Ravi I.", 1)]


def test_partner_boards_are_kept_apart(db):
    for who, board in ((FCC_ME, "ecell_rbu"), (ECP_ME, "fcc_vjti"), (OTHER, "fcc_vjti")):
        with pytest.raises(HTTPException) as e:
            run(wd.leaderboard(None, board, who))
        assert e.value.status_code == 403
    assert run(wd.leaderboard(None, "fcc_vjti", ADMIN))["rows"]


def test_main_board_names_your_partner(db):
    out = run(wd.leaderboard(None, None, FCC_ME))
    assert out["partner"] == "fcc_vjti" and out["partner_name"] == "FCC VJTI" and out["ecp"] is False


def test_fcc_referral_race(db):
    out = run(wd.partner_referrals("fcc_vjti", FCC_ME))
    assert out["partner"] == "fcc_vjti" and out["prize"] == "₹500"
    assert [(r["name"], r["friends"], r["rank"]) for r in out["rows"]] == [("Ravi I.", 1, 1)]
    with pytest.raises(HTTPException) as e:
        run(wd.partner_referrals("fcc_vjti", ECP_ME))
    assert e.value.status_code == 403
    with pytest.raises(HTTPException) as e:
        run(wd.partner_referrals("nobody", FCC_ME))
    assert e.value.status_code == 404


def test_unknown_board_is_404(db):
    with pytest.raises(HTTPException) as e:
        run(wd.leaderboard(None, "college", ECP_ME))
    assert e.value.status_code == 404


def test_ecp_referral_race(db):
    out = run(wd.ecp_referrals(ECP_ME))
    # the 'nov' contest (to 12 Dec), ECP referrers only
    assert [(r["name"], r["friends"], r["rank"]) for r in out["rows"]] == [("Vikram S.", 4, 1), ("Asha R.", 2, 2)]
    assert out["rows"][0]["leading"] and not out["rows"][1]["leading"]
    assert out["me"]["rank"] == 2 and out["me"]["me"]
    assert out["prize"] == "₹500" and out["closes_at"].startswith("2026-12-12T23:59:59")
    assert out["results_on"] == "2026-12-13"


def test_ecp_referral_race_only_for_ecp_members(db):
    with pytest.raises(HTTPException) as e:
        run(wd.ecp_referrals(OTHER))
    assert e.value.status_code == 403


def test_referral_rows_need_one_counted_friend(db):
    db.tables["winterarc_referral_contests"] = [
        {"contest": "nov", "code": "AAA111", "referrer_name": "Asha Rao", "referrals": 0, "reached_at": None, "rank": 1, "joined": 3},
    ]
    rows = E.referral_rows(db, E.members(db))
    assert rows[0]["eligible"] is False and rows[0]["leading"] is False


# --- Sign-up -----------------------------------------------------------------

def test_ecell_rbu_is_a_sign_up_answer():
    assert "ecell_rbu" in wa.HEARD_FROM
    assert "fcc_vjti" in wa.HEARD_FROM


def test_admin_list_check_for_fcc():
    people = [
        {"id": "1", "email": "r@x.com", "name": "Ravi Iyer", "heard_from": "fcc_vjti"},
        {"id": "2", "email": "a@x.com", "name": "Asha Rao", "heard_from": "ecell_rbu"},
    ]
    out = ecp_check(people, ["r@x.com", "Asha Rao"], "fcc_vjti")
    assert {r["id"]: r["on_list"] for r in out["ecp_signups"]} == {"1": True}
    assert [p["id"] for p in out["listed_other"]] == ["2"]


def test_admin_list_check():
    people = [
        {"id": "1", "email": "a.b@gmail.com", "name": "Asha Rao", "heard_from": "ecell_rbu"},
        {"id": "2", "email": "x@x.com", "name": "Not Listed", "heard_from": "ecell_rbu"},
        {"id": "3", "email": "om@x.com", "name": "Om Pal", "heard_from": "college"},
        {"id": "4", "email": "z@x.com", "name": "Zed", "heard_from": "friend"},
    ]
    out = ecp_check(people, ["AB+wa@gmail.com", "  om   PAL ", "nobody@x.com", "", "Ghost Name"])
    assert {r["id"]: r["on_list"] for r in out["ecp_signups"]} == {"1": True, "2": False}
    assert [p["id"] for p in out["listed_other"]] == ["3"]
    assert out["not_found"] == ["nobody@x.com", "ghost name"]
    assert out["counts"] == {"ecp_signups": 2, "on_list": 1, "not_on_list": 1, "listed_other": 1, "list_entries": 4}


# --- Today's board (owner 2026-12-01) -----------------------------------------

def _day_rows(db):
    db.tables["winterarc_board_day"] = [
        {"day_no": 2, "email": "ecp@x.com", "display_name": "Asha R.", "points": 33, "questions": 3,
         "first_try_right": 3, "rank": 1, "reached_at": "2026-12-02T09:00:00+05:30"},
        {"day_no": 2, "email": "other@x.com", "display_name": "Om P.", "points": 33, "questions": 3,
         "first_try_right": 2, "rank": 2, "reached_at": "2026-12-02T08:00:00+05:30"},
        {"day_no": 1, "email": "fcc@x.com", "display_name": "Ravi I.", "points": 30, "questions": 3,
         "first_try_right": 3, "rank": 1, "reached_at": "2026-12-01T09:00:00+05:30"},
    ]


def test_today_board_shows_only_todays_day(db, monkeypatch):
    from test_winterarc_engine import at, ist
    _day_rows(db)
    at(monkeypatch, ist(2, 15))
    out = run(wd.leaderboard(None, None, OTHER, today=True))
    assert out["today"] is True and out["day"] == 2 and out["week"] is None and out["closed"] is False
    rows = sorted(out["rows"], key=lambda r: r["rank"])          # the stand-in DB sorts by the last order() only
    # owner 2026-12-13: same points share one rank on a day's board
    assert sorted((r["name"], r["rank"], r["first_try_right"]) for r in rows) == [("Asha R.", 1, 3), ("Om P.", 1, 2)]
    assert out["me"]["name"] == "Om P." and out["me"]["questions"] == 3


def test_today_board_uses_dense_ranks_after_ties(db, monkeypatch):
    from app.services import winterarc_rules as R
    from test_winterarc_engine import at, ist
    _day_rows(db)
    db.tables["winterarc_board_day"].append({
        "day_no": 2, "email": "fcc@x.com", "display_name": "Ravi I.", "points": 30,
        "questions": 3, "first_try_right": 3, "rank": 3, "reached_at": "2026-12-02T10:00:00+05:30",
    })
    at(monkeypatch, ist(2, 15))
    out = run(wd.leaderboard(None, None, OTHER, today=True))
    assert sorted((r["name"], r["rank"]) for r in out["rows"]) == [("Asha R.", 1), ("Om P.", 1), ("Ravi I.", 2)]
    assert [r["rank"] for r in R.shared_ranks([{"points": 33}, {"points": 33}, {"points": 30}, {"points": 30}, {"points": 27}])] == [1, 1, 2, 2, 3]


def test_today_board_for_a_partner_club(db, monkeypatch):
    from test_winterarc_engine import at, ist
    _day_rows(db)
    at(monkeypatch, ist(2, 15))
    out = run(wd.leaderboard(None, "ecp", ECP_ME, today=True))
    assert out["day"] == 2 and [(r["name"], r["rank"]) for r in out["rows"]] == [("Asha R.", 1)]


def test_today_board_is_empty_outside_the_challenge(db, monkeypatch):
    from datetime import datetime
    from test_winterarc_engine import IST, at
    _day_rows(db)
    at(monkeypatch, datetime(2026, 11, 28, 12, tzinfo=IST))
    out = run(wd.leaderboard(None, None, OTHER, today=True))
    assert out["day"] is None and out["rows"] == [] and out["me"] is None


def test_week_and_final_boards_send_tie_break_columns(db):
    db.tables["winterarc_board_final"][0].update(question_points=90, first_try_right=8)
    out = run(wd.leaderboard(None, None, OTHER))
    assert out["rows"][0]["question_points"] == 90 and out["rows"][0]["first_try_right"] == 8
    assert out["today"] is False and out["day"] is None


def test_boards_still_load_before_migration_020(db, monkeypatch):
    """Backend deployed before 020 ran: the new columns are missing, so the
    board is read without them instead of failing."""
    from test_winterarc_engine import Query, at, ist
    real = Query.select

    def select(self, *cols):
        if cols and ("question_points" in cols[0] or "first_try_right" in cols[0]):
            raise Exception("column winterarc_board_final.question_points does not exist")
        return real(self, *cols)
    monkeypatch.setattr(Query, "select", select)
    out = run(wd.leaderboard(None, None, OTHER))
    assert len(out["rows"]) == 6 and out["rows"][0]["question_points"] is None
    assert run(wd.leaderboard(None, "ecp", ECP_ME))["rows"]
    _day_rows(db)
    at(monkeypatch, ist(2, 15))
    assert len(run(wd.leaderboard(None, None, OTHER, today=True))["rows"]) == 2


# --- Avalanche Award referral board (everyone) -------------------------------

def test_referral_leaderboard_for_everyone(db):
    out = run(wd.referral_leaderboard("nov", OTHER))
    assert [(r["name"], r["friends"], r["rank"]) for r in out["rows"]] == [
        ("Om P.", 9, 1), ("Vikram S.", 4, 2), ("Asha R.", 2, 3), ("Ravi I.", 1, 4)]
    # needs 3 counted friends to win
    assert out["rows"][0]["leading"] and out["rows"][0]["eligible"]
    assert not out["rows"][2]["eligible"]
    assert out["me"]["me"] and out["me"]["rank"] == 1
    assert out["minimum"] == 3 and out["results_on"] == "2026-12-13"


def test_referral_leaderboard_dec_and_no_codes_sent(db):
    out = run(wd.referral_leaderboard("dec", ECP_ME))
    assert [r["name"] for r in out["rows"]] == ["Asha R."]
    assert all("code" not in r for r in out["rows"])
    assert out["closes_at"].startswith("2026-12-30T23:59:59")


def test_referral_leaderboard_members_only_and_known_contests(db):
    with pytest.raises(HTTPException) as e:
        run(wd.referral_leaderboard("nov", AuthUser(email="stranger@x.com", sub="s1")))
    assert e.value.status_code == 403
    with pytest.raises(HTTPException) as e:
        run(wd.referral_leaderboard("jan", OTHER))
    assert e.value.status_code == 404


def test_referral_leaderboard_hides_zero_friend_rows(db):
    db.tables["winterarc_referral_contests"] = [
        {"contest": "nov", "code": "AAA111", "referrer_name": "Asha Rao", "referrals": 0, "reached_at": None, "rank": 1, "joined": 3},
    ]
    out = run(wd.referral_leaderboard("nov", ECP_ME))
    assert out["rows"] == [] and out["me"]["friends"] == 0 and out["me"]["joined"] == 3
