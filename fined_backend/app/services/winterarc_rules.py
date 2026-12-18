# WinterArc scoring rules: plain functions, no database, so they can be tested
# on a fake clock. Values match the rules page (winterarcConfig.js); change
# both together.
#
#   - Day n opens at midnight IST on n Dec (WINTERARC_START + n-1 days).
#   - Each question: up to 3 tries, worth 10, then 5, then 2 points. It is
#     finished on a right answer or after the third try.
#   - Full points for any day that has opened, until the end of Day 30
#     (owner 2026-12-07: fair to late joiners and anyone who missed a day).
#     Until then a day paid full points for 36 hours, 50% until its week
#     closed, then nothing. Those 36 hours (shorter if the week closes first;
#     the whole of Day 30 for the finale) still decide "on time", which is
#     all a day's board counts. Points earned after a day's week has closed
#     count in the week they are earned, so closed weekly boards never change.
#   - Streaks: a day counts if it is finished (every question) by noon IST the
#     next day, or if a reset was spent on it. A day that never opened (not
#     published) neither counts nor breaks a streak. Each time a streak
#     reaches 7, 14, 21 or 30 days it earns that bonus, so a rebuilt streak
#     earns the 7-day bonus again.
#   - Resets: 2 to start, +1 for finishing every task in a leaderboard week
#     (weeks 1-4, any time before that week closes). A reset repairs one missed
#     day's streak (since 2026-12-07 it no longer changes the day's points).
import math
import re
from typing import Optional
from datetime import datetime, timedelta

from app.config import settings

TOTAL_DAYS = 30
FINALE_DAY = 30
QUESTIONS_PER_DAY = 3
TRY_POINTS = (10, 5, 2)
MAX_TRIES = len(TRY_POINTS)
LATE_FULL_HOURS = 36
STARTING_RESETS = 2
STREAK_GRACE_HOURS = 36            # noon IST the day after a day opens
STREAK_BONUSES = ((7, 10), (14, 20), (21, 30), (30, 40))
# Reading an article or finishing a course module during the challenge
# (owner 2026-11-21): +3, at most once per challenge day. Counts on every board:
# the daily board adds it to that day's answers (view in migration 016).
CONTENT_BONUS = 3

# Points per item (owner 2026-12-10), a one-day trial on Day 11 only
# (CONTENT_ITEMS_FROM_DAY to CONTENT_ITEMS_TO_DAY): the once-a-day +3 above is
# replaced by points for every article and course module, each paid once per
# person. Every other day keeps the old +3 once a day; rows already earned stay.
#   - an article pays ARTICLE_POINTS, a module MODULE_POINTS
#   - only after a minimum time since the person opened it (checked on the
#     server, from the opening it records): an article 60% of its reading time
#     at ARTICLE_WPM (at least ARTICLE_MIN_S), a module MODULE_MIN_S
#   - a module only once the server's own course records show it finished
#   - at most CONTENT_HOURLY_CAP content points in any 60 minutes; an item
#     over the limit is not paid now, but pays when collected again later
#   - an item already paid for under the old +3 does not pay again
CONTENT_ITEMS_FROM_DAY = 11
CONTENT_ITEMS_TO_DAY = 11  # the last day of the trial; raise it to extend
ARTICLE_POINTS = 3
MODULE_POINTS = 10
CONTENT_HOURLY_CAP = 15
ARTICLE_MIN_SHARE = 0.6
ARTICLE_MIN_S = 60
MODULE_MIN_S = 180

# Reading time (Day 7 mock, 2026-12-05): a question card may carry
# `unlock_after_s`, the seconds that must pass after the person first opened
# that day before the question takes an answer. The clock starts at their
# first open (a 0-point 'day_open' row, migration 021). A try sent too early
# is refused without using up a try. Cards without it take answers at once.


# The day's article (2026-12-06): an admin can pick one article per day; the
# day page shows it as a card linking to the article page, where reading it
# earns the usual CONTENT_BONUS. Minutes at 220 words a minute.
ARTICLE_WPM = 220


def article_minutes(words: int) -> int:
    return max(1, round((words or 0) / ARTICLE_WPM))


def content_per_item(day: Optional[int]) -> bool:
    """True on the days that pay per article / module (the Day 11 trial)."""
    return bool(day) and CONTENT_ITEMS_FROM_DAY <= day <= CONTENT_ITEMS_TO_DAY


def content_points(kind: str) -> int:
    return MODULE_POINTS if kind == "module" else ARTICLE_POINTS


def content_min_seconds(kind: str, words: int = 0) -> int:
    """Seconds that must pass between opening an item and being paid for it."""
    if kind == "module":
        return MODULE_MIN_S
    return max(ARTICLE_MIN_S, round((words or 0) / ARTICLE_WPM * 60 * ARTICLE_MIN_SHARE))


def hourly_room(recent: list, now: datetime, points: int) -> Optional[datetime]:
    """None if `points` more content points fit in the last hour; otherwise
    when they will. recent: (time, points) of this person's content points."""
    window = sorted((t, p) for t, p in recent if t > now - timedelta(hours=1))
    used = sum(p for _, p in window)
    if used + points <= CONTENT_HOURLY_CAP:
        return None
    for t, p in window:
        used -= p
        if used + points <= CONTENT_HOURLY_CAP:
            return t + timedelta(hours=1)
    return now + timedelta(hours=1)


def unlock_after_s(card_data: dict) -> int:
    try:
        return max(0, int((card_data or {}).get("unlock_after_s") or 0))
    except (TypeError, ValueError):
        return 0


def unlocks_at(card_data: dict, opened_at):
    """When this question starts taking answers (None = it already does)."""
    wait = unlock_after_s(card_data)
    if not wait or opened_at is None:
        return None
    return opened_at + timedelta(seconds=wait)


def seconds_until_unlock(card_data: dict, opened_at, now: datetime) -> int:
    at = unlocks_at(card_data, opened_at)
    return max(0, math.ceil((at - now).total_seconds())) if at else 0

# Leaderboard weeks, by day number (inclusive). Sunday closes each week.
WEEKS = (
    (1, 1, 6),
    (2, 7, 13),
    (3, 14, 20),
    (4, 21, 27),
    (5, 28, 30),
)


# Prizes (decided 2026-11-15). The referral award goes to the top referrer of
# each contest who has brought in at least REFERRAL_AWARD_MIN friends.
# A friend counts once THEY have finished REFERRAL_FRIEND_DAYS day of the
# challenge (any day; was 3 days, changed 2026-12-09; the view in migration 024
# applies it): nov = by the end of 12 Dec, results 13 Dec; dec = by 30 Dec.
# The nov contest was extended from 30 Nov to 12 Dec on 2026-11-29, then to
# 12 Dec on 2026-12-09, so it overlaps the dec one (1-30 Dec): a friend who
# joins 1-12 Dec counts in both.
DAILY_PRIZE = 100
REFERRAL_AWARD_MIN = 3   # was 5; lowered 2026-11-17
REFERRAL_FRIEND_DAYS = 1   # was 3; any one day since 2026-12-09
REFERRAL_RESULTS_ON = {"nov": "2026-12-13", "dec": "2026-12-31"}
REFERRAL_CONTESTS = (
    # key, closes (IST)
    ("nov", "2026-12-12T23:59:59+05:30"),  # was 30 Nov, then 12 Dec; extended 2026-12-09
    ("dec", "2026-12-30T23:59:59+05:30"),
)


def contest_closes(key: str) -> datetime:
    return datetime.fromisoformat(dict(REFERRAL_CONTESTS)[key])


def contest_results_on(key: str) -> str:
    return REFERRAL_RESULTS_ON[key]


def contest_at(now: datetime) -> str:
    """The referral contest running at this moment (the last one after the end)."""
    return next((k for k, c in REFERRAL_CONTESTS if now <= datetime.fromisoformat(c)), REFERRAL_CONTESTS[-1][0])


def contest_standings(rows: list) -> list:
    """Contest rows ranked, each marked eligible (3+ friends); the winner is the
    best-ranked eligible row (ties on count go to whoever got there first)."""
    rows = sorted(rows, key=lambda r: (r["rank"], r.get("reached_at") or "", r["code"]))
    winner = next((r["code"] for r in rows if r["referrals"] >= REFERRAL_AWARD_MIN), None)
    return [{**r, "eligible": r["referrals"] >= REFERRAL_AWARD_MIN, "leading": r["code"] == winner} for r in rows]


def day_closes(day: int) -> datetime:
    """The end of a day's full-points window: its daily board is final then."""
    return opens_at(day) + timedelta(hours=LATE_FULL_HOURS)


def start() -> datetime:
    return datetime.fromisoformat(settings.WINTERARC_START)


def valid_day(day: int) -> bool:
    return isinstance(day, int) and 1 <= day <= TOTAL_DAYS


def opens_at(day: int) -> datetime:
    return start() + timedelta(days=day - 1)


def week_of(day: int) -> int:
    return next(w for w, a, b in WEEKS if a <= day <= b)


def week_closes_at(day: int) -> datetime:
    """Midnight IST at the end of the last day of this day's week."""
    last = next(b for w, a, b in WEEKS if a <= day <= b)
    return start() + timedelta(days=last)


def is_open(day: int, now: datetime) -> bool:
    return now >= opens_at(day)


def ends_at() -> datetime:
    """The end of Day 30: every late window and unused reset ends here."""
    return start() + timedelta(days=TOTAL_DAYS)


def week_closes(week: int) -> datetime:
    last = next(b for w, a, b in WEEKS if w == week)
    return start() + timedelta(days=last)


def challenge_day(now: datetime):
    """The challenge day (1-30) a moment falls on, or None outside 1-30 Dec."""
    if now < start() or now >= ends_at():
        return None
    return (now - start()).days + 1


def week_at(now: datetime) -> int:
    """The leaderboard week a moment falls in (the last week after the end)."""
    day = (now - start()).days + 1
    return week_of(min(max(day, 1), TOTAL_DAYS))


def late_factor(day: int, now: datetime, repaired: bool = False) -> float:
    """Share of a question's points on offer at `now`: full from the day's
    opening to the end of Day 30, nothing outside that (1 or 0). `repaired`
    no longer changes anything; it is kept so callers need not change."""
    return 1.0 if opens_at(day) <= now < ends_at() else 0.0


def in_full_window(day: int, now: datetime) -> bool:
    """Inside the day's own window: 36 hours from opening, cut short by its
    week closing; the whole of Day 30 for the finale."""
    if now < opens_at(day) or now >= week_closes_at(day):
        return False
    if day == FINALE_DAY:
        return now < opens_at(day) + timedelta(days=1)
    return now < opens_at(day) + timedelta(hours=LATE_FULL_HOURS)


def points_for(try_no: int, right: bool, day: int, now: datetime, repaired: bool = False) -> int:
    """Points for finishing a question on try `try_no` (1-based)."""
    if not right or try_no < 1 or try_no > MAX_TRIES:
        return 0
    return math.floor(TRY_POINTS[try_no - 1] * late_factor(day, now, repaired))


def points_on_offer(tries_used: int, day: int, now: datetime, repaired: bool = False) -> int:
    """What a right answer on the next try would earn (shown on the question)."""
    return points_for(tries_used + 1, True, day, now, repaired)


def on_time(day: int, now: datetime) -> bool:
    """Finished inside the day's own window: a day's board counts only these,
    and on-time days are a tie-break. Playing a day later earns full points
    but is never on time, so past daily boards never change."""
    return in_full_window(day, now)


def answer_week(day: int, now: datetime, repaired: bool = False) -> int:
    """The week a finished question's points count in: the day's own week,
    except points earned after that week closed, which count in the week they
    are earned (a closed weekly board never changes)."""
    if now >= week_closes_at(day):
        return week_at(now)
    return week_of(day)


def is_finished(tries: int, right: bool) -> bool:
    return right or tries >= MAX_TRIES


# --- Hiding answers until a question is finished -------------------------

def hide_answer(card_data: dict) -> dict:
    """A quiz card's data without anything that gives the answer away."""
    d = dict(card_data or {})
    d["options"] = [{k: v for k, v in o.items() if k != "is_correct"} for o in d.get("options") or []]
    d["items"] = [{k: v for k, v in i.items() if k != "zone"} for i in d.get("items") or []]
    d.pop("correct_order", None)
    d.pop("correct", None)
    d.pop("accept", None)
    d.pop("explanation", None)
    return d


def answer_fits(cd: dict, answer: str) -> bool:
    """Is `answer` a possible answer to this question at all (right or wrong)?
    Mirrors decodeQuiz() in quizFormats.js. A malformed answer never uses a try."""
    d = cd or {}
    f = d.get("format") or "choice"
    options = {o.get("id") for o in d.get("options") or []}
    items = [i.get("id") for i in d.get("items") or []]
    if not isinstance(answer, str) or not answer:
        return False
    if f == "choice":
        return answer in options
    if f == "multi":
        ids = answer.split(",")
        return len(set(ids)) == len(ids) and all(i in options for i in ids)
    if f == "order":
        return sorted(answer.split(",")) == sorted(items)
    if f == "sort":
        zones = {z.get("id") for z in d.get("zones") or []}
        pairs = [p.split("=") for p in answer.split(";")]
        return len(pairs) == len(items) and all(len(p) == 2 and p[0] == items[k] and p[1] in zones for k, p in enumerate(pairs))
    if f == "chart_pick":
        if d.get("pick") == "band":
            return answer in {b.get("id") for b in d.get("bands") or []}
        return bool(re.match(r"^\d{4}-\d{2}-\d{2}$", answer))
    if f == "order_book":
        try:
            float(answer)
            return True
        except ValueError:
            return False
    return False


def is_quiz(card: dict) -> bool:
    return (card.get("card_template") or (card.get("card_data") or {}).get("card_type")) == "quiz"


def day_status(questions_finished: int, questions_total: int) -> str:
    if questions_total and questions_finished >= questions_total:
        return "done"
    return "started" if questions_finished else "not_started"


# --- Streaks, bonuses and resets -------------------------------------------

def streak_deadline(day: int) -> datetime:
    return opens_at(day) + timedelta(hours=STREAK_GRACE_HOURS)


def day_states(days: dict, now: datetime) -> list:
    """Each day up to today, in order, as (day, state, counted_at).
    `days` = day -> {"opened": bool, "done_at": datetime|None, "reset_at": datetime|None}
    (done_at = when its last question was finished; reset_at = reset spent).
    state: counted | pending (can still count) | missed | skipped (never opened)."""
    out = []
    for n in range(1, TOTAL_DAYS + 1):
        if now < opens_at(n):
            break
        d = days.get(n) or {}
        done_at, reset_at = d.get("done_at"), d.get("reset_at")
        if not d.get("opened"):
            out.append((n, "skipped", None))
        elif done_at and done_at <= streak_deadline(n):
            out.append((n, "counted", done_at))
        elif reset_at:
            out.append((n, "counted", reset_at))
        elif now <= streak_deadline(n) and not done_at:
            out.append((n, "pending", None))
        else:
            out.append((n, "missed", None))
    return out


def streak_runs(states: list) -> list:
    """Unbroken runs of counted days: lists of (day, counted_at).
    Skipped and pending days don't break a run; a missed day does."""
    runs, run = [], []
    for n, state, at in states:
        if state == "counted":
            run.append((n, at))
        elif state == "missed":
            if run:
                runs.append(run)
            run = []
    if run:
        runs.append(run)
    return runs


def streak_bonuses(runs: list) -> list:
    """Every bonus these runs have earned: {ref, points, at, length}.
    `at` = when the streak reached that length (the latest of its first days)."""
    out = []
    for run in runs:
        for length, points in STREAK_BONUSES:
            if len(run) >= length:
                out.append({
                    "ref": f"streak:{run[0][0]}:{length}",
                    "points": points,
                    "length": length,
                    "at": max(at for _, at in run[:length]),
                })
    return out


def current_streak(states: list) -> int:
    """Length of the streak still alive (no missed day after it)."""
    length = 0
    for _, state, _ in states:
        if state == "counted":
            length += 1
        elif state == "missed":
            length = 0
    return length


def best_streak(states: list) -> int:
    return max((len(r) for r in streak_runs(states)), default=0)


def repairable_days(states: list) -> list:
    return [n for n, state, _ in states if state == "missed"]


def weeks_fully_done(days: dict, now: datetime) -> list:
    """Closed weeks 1-4 in which every opened day was finished before the week
    closed (each earns one extra reset)."""
    out = []
    for w, a, b in WEEKS:
        if w == 5 or now < week_closes(w):
            continue
        opened = [n for n in range(a, b + 1) if (days.get(n) or {}).get("opened")]
        if opened and all((days[n].get("done_at") or ends_at()) < week_closes(w) for n in opened):
            out.append(w)
    return out


def resets_left(earned: int, used: int, now: datetime) -> int:
    if now >= ends_at():
        return 0
    return max(0, STARTING_RESETS + earned - used)


def shared_ranks(rows: list) -> list:
    """A day's board with ties shown as one dense rank (everyone on the same
    points shares a rank, and the next lower score is rank + 1; the winner is
    drawn by hand). rows are in board order (points high to low)."""
    scores = sorted({r["points"] for r in rows}, reverse=True)
    rank_of = {pts: i for i, pts in enumerate(scores, start=1)}
    return [{**r, "rank": rank_of[r["points"]]} for r in rows]
