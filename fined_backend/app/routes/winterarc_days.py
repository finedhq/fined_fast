# WinterArc daily engine: the hub, a day's content, and answering a question.
# Needs migration 009_winterarc_engine.sql. Rules: services/winterarc_rules.py.
#
# The 30 days are the modules of a DRAFT course (settings.WINTERARC_COURSE_SLUG),
# so the normal course pages never show them to learners. Day n = the module
# with order_index n. It opens to learners at midnight IST on n Dec, and only
# once an admin has published the module. Only signed-in people on the
# WinterArc list can open a day. Answers are marked here, never in the browser:
# a question's answer key and explanation are sent only once it is finished.
# Streak bonuses and extra resets are written to winterarc_points (once each,
# by `ref`) whenever an answer or a reset could have earned one.
import asyncio
import math
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.config import settings
from app.dependencies import AuthUser, get_current_user, require_admin
from app.integrations.supabase_client import supabase
from app.models.card_data import quiz_is_right
from app.services import winterarc_coins as COINS
from app.services import winterarc_ecp as E
from app.services import winterarc_rules as R
from app.services import winterarc_rush as RUSH
from app.services.course_visibility import is_admin, is_released
from app.routes.winterarc import PHONE_ERROR, canonical_email, normalize_phone

router = APIRouter(prefix="/winterarc", tags=["WinterArc"])

ANSWERS = "winterarc_answers"
POINTS = "winterarc_points"
WAITLIST = "winterarc_waitlist"


def _now() -> datetime:
    """The current time (replaced in tests)."""
    return datetime.now(timezone.utc)


class AnswerRequest(BaseModel):
    card_id: str = Field(max_length=64)
    answer: str = Field(min_length=1, max_length=500)


class ResetRequest(BaseModel):
    day: int


# --- A short in-memory cache --------------------------------------------------
# The course, its 30 days and their cards are the same for everyone, so on the
# Day 1 rush they are read from the database at most once a minute per server
# process instead of on every request. A day an admin publishes (or a card they
# edit) reaches learners within CACHE_SECONDS; the admin calendar always reads
# fresh. Someone's own WinterArc membership is cached only once found (so a
# person who has just joined is let in at once).
CACHE_SECONDS = 60
_cache: dict = {}
_cache_lock = threading.Lock()
# Runs a person's own reads side by side (separate from the server's main pool)
_io = ThreadPoolExecutor(max_workers=16, thread_name_prefix="winterarc-io")


def _cached(key, load, fresh: bool = False, keep=lambda value: True):
    now = time.monotonic()
    if not fresh:
        with _cache_lock:
            hit = _cache.get(key)
        if hit and hit[0] > now:
            return hit[1]
    value = load()
    if keep(value):
        with _cache_lock:
            _cache[key] = (now + CACHE_SECONDS, value)
    return value


def clear_cache():
    """Forget everything cached (tests; or after a bulk content change)."""
    with _cache_lock:
        _cache.clear()
        _mine.clear()


# --- What this server remembers about one person's day ------------------------
# So a try at today's question costs one database trip (the write) instead of
# two (read, then write). Opening a day reads the person's rows for it anyway;
# they are kept here, with when the day was opened, and updated by each try.
# Memory is only a guess: every write lands only if the row is still as
# remembered (an update needs the same `tries`; a first try is an insert the
# unique index refuses if a row exists). So a stale guess (another server
# process, another tab) just fails the write, and the try reads afresh.
# Only today's day is kept: an older day can have a reset spent on it, which
# changes its points, so its tries always read.
MINE_SECONDS = 15 * 60
_mine: dict = {}  # (email, day) -> (expires, {"rows": {card_id: row|None}, "opened": datetime|None})


def _remember_day(email: str, day: int, rows: dict, opened: Optional[datetime]):
    with _cache_lock:
        _mine[(email, day)] = (time.monotonic() + MINE_SECONDS, {"rows": dict(rows), "opened": opened})


def _remember_row(email: str, day: int, card_id: str, row: Optional[dict]):
    with _cache_lock:
        hit = _mine.get((email, day))
        if hit:
            hit[1]["rows"][card_id] = row


def _forget_row(email: str, day: int):
    with _cache_lock:
        _mine.pop((email, day), None)


def _recall_day(email: str, day: int) -> Optional[dict]:
    with _cache_lock:
        hit = _mine.get((email, day))
        if not hit or hit[0] <= time.monotonic():
            _mine.pop((email, day), None)
            return None
        return hit[1]


# --- Lookups ---------------------------------------------------------------

def _email(user: AuthUser) -> str:
    return (user.email or "").strip().lower()


def _member(email: str) -> Optional[dict]:
    """This person's WinterArc list row (any spelling of the same inbox): id,
    invite code, disqualified, how they heard. Cached for a minute once found."""
    def load():
        cols = "id, referral_code, disqualified_at, heard_from, name, college"
        res = supabase.from_(WAITLIST).select(cols).eq("email_canonical", canonical_email(email)).limit(1).execute()
        if not (res and res.data):
            res = supabase.from_(WAITLIST).select(cols).ilike("email", email).limit(1).execute()
        return res.data[0] if res and res.data else None
    return _cached(("member", email), load, keep=lambda row: row is not None)


def _joined(email: str) -> bool:
    """On the WinterArc list (any spelling of the same inbox) and not disqualified."""
    row = _member(email)
    return bool(row) and not row.get("disqualified_at")


def _phone_missing(email: str) -> bool:
    """A member with no phone number yet (the hub and day pages ask for one).
    False once one is saved (cached), and False if migration 019 hasn't run,
    so nobody is asked for a number that can't be stored."""
    def load():
        row = _member(email)
        if not row or not row.get("id"):
            return False
        try:
            res = supabase.from_(WAITLIST).select("phone").eq("id", row["id"]).limit(1).execute()
        except Exception:
            return False  # no phone column yet
        return bool(res and res.data) and not res.data[0].get("phone")
    return _cached(("phone_missing", email), load)


def _partner(email: str) -> Optional[str]:
    """This person's partner club (E-Cell RBU, FCC VJTI...), if any
    (services/winterarc_ecp.py)."""
    if not _joined(email):
        return None
    return E.partner_key((_member(email) or {}).get("heard_from"))


def _is_ecp(email: str) -> bool:
    """An E-Cell RBU Community Program member."""
    return _partner(email) == E.ECP


def _partner_members(partner: str = E.ECP) -> list:
    """Every member of a partner club. Cached for a minute (same for everyone)."""
    return _cached(("partner_members", partner), lambda: E.members(supabase, partner))


def _course(fresh: bool = False) -> Optional[dict]:
    def load():
        res = supabase.from_("courses").select("id, slug").eq("slug", settings.WINTERARC_COURSE_SLUG).limit(1).execute()
        return res.data[0] if res and res.data else None
    return _cached(("course",), load, fresh)


def _modules(course_id: str, fresh: bool = False) -> dict:
    """Day number -> module row."""
    def load():
        res = supabase.from_("modules").select("id, title, slug, order_index, status").eq("course_id", course_id).execute()
        return {m["order_index"]: m for m in (res.data or []) if R.valid_day(m.get("order_index"))}
    return _cached(("modules", course_id), load, fresh)


def _cards(module_id: str, fresh: bool = False) -> list:
    def load():
        res = supabase.from_("cards").select("*").eq("module_id", module_id).order("order_index").execute()
        return res.data or []
    return _cached(("cards", module_id), load, fresh)


def _question_counts(module_ids: list) -> dict:
    """Module id -> number of questions, for the given modules (one query)."""
    if not module_ids:
        return {}

    def load():
        res = supabase.from_("cards").select("module_id, card_template").in_("module_id", list(module_ids)).execute()
        counts = {}
        for c in res.data or []:
            if R.is_quiz(c):
                counts[c["module_id"]] = counts.get(c["module_id"], 0) + 1
        return counts
    return _cached(("counts", tuple(sorted(module_ids))), load)


def _my_answers(email: str) -> list:
    res = supabase.from_(ANSWERS).select("*").eq("email", email).execute()
    return res.data or []


def _my_marks(email: str) -> list:
    """Only the points rows a try needs: when each day was opened, and the
    resets spent (not every row this person has ever earned)."""
    res = supabase.from_(POINTS).select("kind, day_no, ref, created_at").eq("email", email) \
        .in_("kind", ["day_open", "reset_used"]).execute()
    return res.data or []


def _my_points(email: str) -> list:
    res = supabase.from_(POINTS).select("kind, points, week_no, day_no, ref, reason, created_at").eq("email", email).execute()
    return res.data or []


def _when(value) -> Optional[datetime]:
    return datetime.fromisoformat(value) if value else None


def _my_referrals(email: str, extra: list) -> dict:
    """My invite code and how my referrals stand (joined / counted / pending)."""
    code = (_member(email) or {}).get("referral_code")

    def friends_joined():
        # Referral Rush friends (migration 025) are counted on the Rush card only
        if not code:
            return []
        rows = (supabase.from_(WAITLIST).select("email, email_canonical, created_at")
                .eq("referred_by_code", code).execute().data or [])
        return [r for r in rows if not RUSH.joined_in_window(r.get("created_at"))]

    joined_f = _io.submit(friends_joined)
    contest_f = _io.submit(_my_contest, code)
    friends = joined_f.result()
    refs = {f"referral:{r.get('email_canonical') or canonical_email(r.get('email'))}" for r in friends}
    joined = len(friends)
    counted = sum(1 for p in extra if p.get("kind") == "referral")
    rejected = sum(1 for p in extra if p.get("kind") == "referral_rejected" and p.get("ref") in refs)
    return {"code": code, "joined": joined, "counted": counted, "pending": max(0, joined - counted - rejected),
            "points_each": 10, "contest": contest_f.result()}


def _my_contest(code: Optional[str]) -> dict:
    """My standing in the referral contest running now (migration 014):
    friends who count so far (finished any one day, migration 024), friends who
    joined, and my rank, before the manual checks."""
    key = R.contest_at(_now())
    empty = {"key": key, "friends": 0, "joined": 0, "rank": None, "minimum": R.REFERRAL_AWARD_MIN,
             "days_needed": R.REFERRAL_FRIEND_DAYS}
    if not code:
        return empty
    try:
        res = (supabase.from_("winterarc_referral_contests").select("referrals, rank, joined")
               .eq("contest", key).eq("code", code).limit(1).execute())
    except Exception:
        return empty
    row = res.data[0] if res and res.data else None
    return {**empty, "friends": row["referrals"] if row else 0,
            "joined": row.get("joined", 0) if row else 0, "rank": row["rank"] if row else None}


def _repaired(extra: list) -> dict:
    """Day -> when a reset was spent on it."""
    return {p["day_no"]: _when(p["created_at"]) for p in extra if p.get("kind") == "reset_used" and p.get("day_no")}


def _progress(email: str, now: datetime) -> dict:
    """Everything the hub and the reward rules need about one person."""
    course = _course()
    modules = _modules(course["id"]) if course else {}
    open_days = {n: m for n, m in modules.items() if _day_open(m, n, now)}
    # This person's own rows, read side by side with the (cached) question counts
    answers_f = _io.submit(_my_answers, email)
    extra_f = _io.submit(_my_points, email)
    totals = _question_counts([m["id"] for m in open_days.values()])
    answers, extra = answers_f.result(), extra_f.result()
    repaired = _repaired(extra)

    by_day = {}
    for a in answers:
        by_day.setdefault(a["day_no"], []).append(a)
    days = {}
    for n, module in open_days.items():
        rows = by_day.get(n, [])
        total = totals.get(module["id"], 0)
        done = [a for a in rows if a.get("finished")]
        days[n] = {
            "opened": total > 0,
            "done_at": max(_when(a["finished_at"]) for a in done) if total and len(done) >= total else None,
            "reset_at": repaired.get(n),
        }
    return {"open_days": open_days, "totals": totals, "answers": answers, "by_day": by_day,
            "extra": extra, "repaired": repaired, "days": days}


def _award(email: str, kind: str, ref: str, points: int, at: datetime, now: datetime, day_no=None, reason=None):
    """Write one award (once per ref; a second write is refused by the index).
    It never lands in a week that has already closed."""
    week = R.week_at(at)
    if now >= R.week_closes(week):
        week = R.week_at(now)
    try:
        supabase.from_(POINTS).insert([{
            "email": email, "kind": kind, "ref": ref, "points": points, "week_no": week,
            "day_no": day_no, "reason": reason, "created_by": "winterarc", "created_at": at.isoformat(),
        }]).execute()
    except Exception:
        pass  # already awarded


def _sync_rewards(email: str, progress: dict, now: datetime) -> bool:
    """Write any streak bonus or extra reset this person has earned and not
    yet been given. Returns True if anything new was written."""
    have = {(p["kind"], p.get("ref")) for p in progress["extra"]}
    states = R.day_states(progress["days"], now)
    new = False
    for b in R.streak_bonuses(R.streak_runs(states)):
        if ("streak_bonus", b["ref"]) not in have:
            _award(email, "streak_bonus", b["ref"], b["points"], b["at"], now, reason=f"{b['length']}-day streak")
            new = True
    for w in R.weeks_fully_done(progress["days"], now):
        ref = f"reset_earned:{w}"
        if ("reset_earned", ref) not in have:
            _award(email, "reset_earned", ref, 0, R.week_closes(w) - timedelta(seconds=1), now, reason=f"Finished every task in week {w}")
            new = True
    return new


def _day_open(module: Optional[dict], day: int, now: datetime) -> bool:
    return bool(module) and is_released(module) and R.is_open(day, now)


def _require_member(user: AuthUser, email: str):
    if not is_admin(user) and not _joined(email):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Join WinterArc to open the challenge.")


def _day_module(day: int, user: AuthUser, now: datetime) -> dict:
    """The module for this day, if this person may open it (else 404/423)."""
    if not R.valid_day(day):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such day.")
    course = _course()
    module = _modules(course["id"]).get(day) if course else None
    if is_admin(user) and module:
        return module
    if not _day_open(module, day, now):
        raise HTTPException(status.HTTP_423_LOCKED, f"Day {day} opens at {R.opens_at(day).isoformat()}.")
    return module


def _opened_at(email: str, day: int, now: datetime, extra: list) -> Optional[datetime]:
    """When this person first opened this day: the start of its reading clock
    (R.unlocks_at). Written once, as a 0-point 'day_open' row, the first time
    they open the day or send an answer. None if it can't be stored (migration
    021 not run yet): then no question waits."""
    ref = f"open:{day}"
    for p in extra:
        if p.get("kind") == "day_open" and p.get("ref") == ref:
            return _when(p.get("created_at"))
    try:
        supabase.from_(POINTS).insert([{
            "email": email, "kind": "day_open", "ref": ref, "points": 0, "week_no": R.week_of(day),
            "day_no": day, "reason": None, "created_by": "winterarc", "created_at": now.isoformat(),
        }]).execute()
        return now
    except Exception:
        # Two opens at once (the index keeps one row): read the one that landed
        try:
            res = supabase.from_(POINTS).select("created_at").eq("email", email) \
                .eq("kind", "day_open").eq("ref", ref).limit(1).execute()
            return _when(res.data[0]["created_at"]) if res and res.data else None
        except Exception:
            return None


# --- The day's article (a suggested read; the +3 is the usual content bonus) --

DAY_ARTICLES = "winterarc_day_articles"


def _day_article_slugs() -> dict:
    """{day: article slug} as an admin picked them. {} before migration 021."""
    try:
        res = supabase.from_(DAY_ARTICLES).select("day_no, article_slug").execute()
        return {int(r["day_no"]): r["article_slug"] for r in (res.data or []) if r.get("article_slug")}
    except Exception:
        return {}


def _article_card(slug: str) -> Optional[dict]:
    """A published article as a card: title, picture, author, minutes."""
    res = supabase.from_("articles").select("slug, title, description, image_url, content, author_id")         .eq("slug", slug).eq("status", "published").limit(1).execute()
    row = res.data[0] if res and res.data else None
    if not row:
        return None
    author = None
    if row.get("author_id"):
        try:
            a = supabase.from_("authors").select("name, slug, image_url").eq("id", row["author_id"]).limit(1).execute()
            author = a.data[0] if a and a.data else None
        except Exception:
            author = None
    words = len((row.get("content") or "").split())
    return {
        "slug": row["slug"], "title": row.get("title") or row["slug"], "description": row.get("description"),
        "image_url": row.get("image_url"), "minutes": R.article_minutes(words),
        "author": {"name": author.get("name"), "slug": author.get("slug"), "image_url": author.get("image_url")} if author else None,
    }


def _bonus_state(email: str, day: int, now: datetime, module: dict, extra: list) -> Optional[dict]:
    """The article picked for this day (a card; reading it on the article page
    earns content points), or None when the day has none / it isn't published.
    Most days: the once-a-day +3; `earned` = today's +3 is in, by any item.
    The Day 11 trial: this article's own points; `earned` = paid for it."""
    slug = _day_article_slugs().get(day)
    card = _article_card(slug) if slug else None
    if not card:
        return None
    today = R.challenge_day(now)
    if R.content_per_item(today):
        # The Day 11 trial: this article pays its own points, once
        item = f"article:{slug}"
        return {
            "article": card,
            "points": R.ARTICLE_POINTS,
            "per_item": True,
            "today": today == day,
            "earned": any(p.get("kind") == "content_bonus" and item in (p.get("ref"), p.get("reason")) for p in extra),
        }
    return {
        "article": card,
        "points": R.CONTENT_BONUS,
        "per_item": False,
        "today": today == day,
        "earned": bool(today) and any(p.get("kind") == "content_bonus" and p.get("ref") == f"content:{today}" for p in extra),
    }


def _question_state(row: Optional[dict], day: int, now: datetime, repaired: bool = False,
                    card_data: Optional[dict] = None, opened_at: Optional[datetime] = None) -> dict:
    tries = (row or {}).get("tries") or 0
    finished = bool((row or {}).get("finished"))
    return {
        # Seconds before this question takes an answer (reading time); 0 = now
        "unlocks_in": 0 if finished else R.seconds_until_unlock(card_data or {}, opened_at, now),
        "tries": tries,
        "tries_left": 0 if finished else R.MAX_TRIES - tries,
        "finished": finished,
        "right": bool((row or {}).get("is_correct")),
        "points": (row or {}).get("points") or 0,
        "on_offer": 0 if finished else R.points_on_offer(tries, day, now, repaired),
        # What the question was worth: a right first try, when it was finished
        # (or now, if it isn't yet). The day's "out of" total adds these up.
        # Never below what was earned (e.g. a row without finished_at).
        "worth": max((row or {}).get("points") or 0,
                     R.points_for(1, True, day, _when((row or {}).get("finished_at")) or now, repaired))
        if finished else R.points_on_offer(0, day, now, repaired),
        # The last wrong answer (only the last is stored), so it stays greyed out
        "tried": [row["last_answer"]] if row and tries and not finished and row.get("last_answer") else [],
    }


def _package(card: dict, row: Optional[dict]) -> dict:
    """A card as the day page receives it: quiz answers hidden until finished."""
    out = {**card, "status": "incompleted", "userAnswer": None}
    if R.is_quiz(card):
        if row and row.get("finished"):
            out.update(status="completed", userAnswer=row.get("last_answer"))
        else:
            out["card_data"] = R.hide_answer(card.get("card_data") or {})
    return out


# --- Routes ----------------------------------------------------------------

@router.get("/status")
async def my_status(user: AuthUser = Depends(get_current_user)):
    """A light check for the navbar, landing page and dashboard: have I joined,
    which day is open now, and have I finished it. Cheap (cached lookups and
    one small query), unlike /me, so it can run on every dashboard visit."""
    email = _email(user)
    now = _now()
    joined = await asyncio.to_thread(_joined, email)
    out = {"joined": joined, "starts_at": R.start().isoformat(), "today": None, "today_done": False,
           "phone_missing": False}
    if not joined:
        return out

    def today_info():
        course = _course()
        modules = _modules(course["id"]) if course else {}
        today = next((n for n in range(R.TOTAL_DAYS, 0, -1) if _day_open(modules.get(n), n, now)), None)
        if not today:
            return None, False
        module = modules[today]
        total = _question_counts([module["id"]]).get(module["id"], 0)
        res = (supabase.from_(ANSWERS).select("finished").eq("email", email).eq("day_no", today)
               .eq("finished", True).execute())
        return today, bool(total) and len(res.data or []) >= total

    (out["today"], out["today_done"]), out["phone_missing"] = await asyncio.gather(
        asyncio.to_thread(today_info), asyncio.to_thread(_phone_missing, email)
    )
    return out


@router.get("/me")
async def my_challenge(user: AuthUser = Depends(get_current_user)):
    """The hub: which days are open, how each went, and the score so far."""
    email = _email(user)
    now = _now()
    joined = await asyncio.to_thread(_joined, email)
    if not joined and not is_admin(user):
        return {"joined": False, "starts_at": R.start().isoformat()}

    progress = await asyncio.to_thread(_progress, email, now)
    if await asyncio.to_thread(_sync_rewards, email, progress, now):
        progress["extra"] = await asyncio.to_thread(_my_points, email)
    open_days, totals, answers = progress["open_days"], progress["totals"], progress["answers"]
    by_day, extra = progress["by_day"], progress["extra"]
    states = R.day_states(progress["days"], now)
    state_of = {n: st for n, st, _ in states}

    days = []
    for n in range(1, R.TOTAL_DAYS + 1):
        rows = by_day.get(n, [])
        finished = sum(1 for a in rows if a.get("finished"))
        module = open_days.get(n)
        days.append({
            "day": n,
            "opens_at": R.opens_at(n).isoformat(),
            "open": module is not None,
            "title": module.get("title") if module else None,
            "questions": totals.get(module["id"], 0) if module else 0,
            "finished_questions": finished,
            "status": R.day_status(finished, totals.get(module["id"], 0) if module else 0),
            "points": sum(a.get("points") or 0 for a in rows),
            "streak": state_of.get(n),
            "repaired": n in progress["repaired"],
        })

    weeks = {w: 0 for w, _, _ in R.WEEKS}
    for a in answers:
        weeks[a["week_no"]] = weeks.get(a["week_no"], 0) + (a.get("points") or 0)
    for p in extra:
        weeks[p["week_no"]] = weeks.get(p["week_no"], 0) + (p.get("points") or 0)

    today = next((d["day"] for d in reversed(days) if d["open"]), None)
    earned = sum(1 for p in extra if p.get("kind") == "reset_earned")
    used = sum(1 for p in extra if p.get("kind") == "reset_used")
    bonuses = sorted(
        ({"points": p["points"], "reason": p.get("ref"), "week": p["week_no"]} for p in extra if p.get("kind") == "streak_bonus"),
        key=lambda b: b["reason"] or "",
    )
    referrals, phone_missing = await asyncio.gather(
        asyncio.to_thread(_my_referrals, email, extra), asyncio.to_thread(_phone_missing, email)
    )
    return {
        "joined": True,
        "phone_missing": phone_missing,
        "referrals": referrals,
        "starts_at": R.start().isoformat(),
        "now": now.isoformat(),
        "today": today,
        "days": days,
        "total_points": sum(weeks.values()),
        "week_points": weeks,
        "streak": {
            "current": R.current_streak(states),
            "best": R.best_streak(states),
            "next_bonus": next(({"days": d, "points": p} for d, p in R.STREAK_BONUSES if d > R.current_streak(states)), None),
            "bonuses": bonuses,
        },
        "resets": {
            "left": R.resets_left(earned, used, now),
            "earned": earned,
            "used": used,
            "missed_days": R.repairable_days(states),
        },
    }


class PhoneRequest(BaseModel):
    phone: str = Field(max_length=20)


@router.post("/phone")
async def save_phone(body: PhoneRequest, user: AuthUser = Depends(get_current_user)):
    """A member adds (or changes) their mobile number: for prizes and the
    WinterArc WhatsApp groups. Members who joined before the join form asked
    for it get a popup on the hub and day pages until they add one."""
    email = _email(user)
    phone = normalize_phone(body.phone)
    if not phone:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, PHONE_ERROR)
    row = await asyncio.to_thread(_member, email)
    if not row or not row.get("id"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Join WinterArc first.")

    def save():
        supabase.from_(WAITLIST).update(
            {"phone": phone, "phone_added_at": _now().isoformat()}
        ).eq("id", row["id"]).execute()
    try:
        await asyncio.to_thread(save)
    except Exception as exc:
        print(f"[winterarc] phone not saved: {exc}")
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Couldn't save your number. Please try again.")
    with _cache_lock:
        _cache[("phone_missing", email)] = (time.monotonic() + CACHE_SECONDS, False)
    return {"ok": True, "phone": phone}


@router.get("/days/{day}")
async def open_day(day: int, user: AuthUser = Depends(get_current_user)):
    """One day's module, with each question's state. Members only."""
    email = _email(user)
    now = _now()
    await asyncio.to_thread(_require_member, user, email)
    module = await asyncio.to_thread(_day_module, day, user, now)
    cards, answers = await asyncio.gather(
        asyncio.to_thread(_cards, module["id"]),
        asyncio.to_thread(_my_answers, email),
    )
    rows = {a["card_id"]: a for a in answers if a.get("module_id") == module["id"]}
    extra = await asyncio.to_thread(_my_points, email)
    repaired = day in _repaired(extra)
    # The reading clock starts at the first open of a day that is open
    # (an admin previewing a day before it opens starts nothing)
    opened_at = await asyncio.to_thread(_opened_at, email, day, now, extra) if _day_open(module, day, now) else None
    if day == R.challenge_day(now) and _day_open(module, day, now):
        _remember_day(email, day, {c["card_id"]: rows.get(c["card_id"]) for c in cards if R.is_quiz(c)}, opened_at)
    questions = {
        c["card_id"]: _question_state(rows.get(c["card_id"]), day, now, repaired, c.get("card_data"), opened_at)
        for c in cards if R.is_quiz(c)
    }
    action = _day_action(cards)
    bonus = await asyncio.to_thread(_bonus_state, email, day, now, module, extra)
    return {
        "day": day,
        "module_id": module["id"],
        "module_title": module.get("title"),
        "module_order_index": day,
        "course_slug": None,
        "opens_at": R.opens_at(day).isoformat(),
        "cards": [_package(c, rows.get(c["card_id"])) for c in cards],
        "questions": questions,
        "action": {
            "text": action,
            "done": any(p.get("kind") == "action_done" and p.get("ref") == f"action:{day}" for p in extra),
        } if action else None,
        "preview": not _day_open(module, day, now),
        "bonus": bonus,
    }


def _day_action(cards: list) -> Optional[str]:
    """The day's optional real-life action, from its completion card."""
    for c in cards:
        cd = c.get("card_data") or {}
        if (c.get("card_template") or cd.get("card_type")) == "completion" and (cd.get("winterarc_action") or "").strip():
            return cd["winterarc_action"].strip()
    return None


class ActionRequest(BaseModel):
    done: bool


@router.post("/days/{day}/action")
async def tick_action(day: int, body: ActionRequest, user: AuthUser = Depends(get_current_user)):
    """Tick (or untick) "I did this" on the day's optional action. No points."""
    email = _email(user)
    now = _now()
    await asyncio.to_thread(_require_member, user, email)
    module = await asyncio.to_thread(_day_module, day, user, now)
    cards = await asyncio.to_thread(_cards, module["id"])
    if not _day_action(cards):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This day has no action.")
    ref = f"action:{day}"
    if body.done:
        try:
            await asyncio.to_thread(lambda: supabase.from_(POINTS).insert([{
                "email": email, "kind": "action_done", "ref": ref, "points": 0, "week_no": R.week_at(now),
                "day_no": day, "reason": f"Did Day {day}'s action", "created_by": "winterarc", "created_at": now.isoformat(),
            }]).execute())
        except Exception:
            pass  # already ticked
    else:
        await asyncio.to_thread(lambda: supabase.from_(POINTS).delete()
                                .eq("email", email).eq("kind", "action_done").eq("ref", ref).execute())
    return {"ok": True, "done": body.done}


class BonusRequest(BaseModel):
    kind: str = Field(pattern="^(article|module)$")
    ref: str = Field(min_length=1, max_length=120)


OPENS = "winterarc_content_opens"


def _content_exists(kind: str, ref: str) -> bool:
    """A published article (by slug), or a module of a course other than the
    WinterArc one (by id)."""
    return _content_words(kind, ref) is not None


def _content_words(kind: str, ref: str) -> Optional[int]:
    """None if the item can't earn points; else its word count (0 for a module):
    a published article (by slug), or a module of a course other than the
    WinterArc one (by id)."""
    if kind == "article":
        res = supabase.from_("articles").select("id, content").eq("slug", ref).eq("status", "published").limit(1).execute()
        if not (res and res.data):
            return None
        return len((res.data[0].get("content") or "").split())
    course = _course()
    res = supabase.from_("modules").select("id, course_id").eq("id", ref).limit(1).execute()
    row = res.data[0] if res and res.data else None
    return 0 if row and (not course or row.get("course_id") != course["id"]) else None


def _parse_time(value) -> Optional[datetime]:
    if isinstance(value, datetime):
        return value
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except (TypeError, ValueError):
        return None


def _content_rows(email: str) -> list:
    """This person's content points rows (old +3 a day and per item)."""
    return (supabase.from_(POINTS).select("ref, reason, points, created_at")
            .eq("email", email).eq("kind", "content_bonus").execute().data or [])


def _item_paid(rows: list, item: str) -> bool:
    """Paid for this item already: per item from Day 11, or as an old +3."""
    return any(r.get("ref") == item or r.get("reason") == item for r in rows)


def _item_opened_at(email: str, kind: str, ref: str) -> Optional[datetime]:
    res = supabase.from_(OPENS).select("opened_at").eq("email", email).eq("kind", kind).eq("ref", ref).limit(1).execute()
    return _parse_time(res.data[0]["opened_at"]) if res and res.data else None


def _module_finished(user: AuthUser, module_id: str) -> bool:
    """The course records show this module's completion screen reached, on or
    after the day per-item points began (an older finish pays nothing new)."""
    cards = (supabase.from_("cards").select("card_id").eq("module_id", module_id)
             .eq("card_template", "completion").execute().data or [])
    if not cards:
        return False
    since = R.opens_at(R.CONTENT_ITEMS_FROM_DAY)

    def recent(r):  # completion_date: a UTC time like 2026-12-11T05:00:00Z
        t = _parse_time(r.get("completion_date"))
        if t and not t.tzinfo:
            t = t.replace(tzinfo=timezone.utc)
        return bool(t) and t >= since
    emails = {user.email or "", (user.email or "").strip().lower()} - {""}
    for addr in emails:
        rows = (supabase.from_("userCourses").select("status, completion_date")
                .eq("email", addr).eq("card_id", cards[0]["card_id"]).eq("progress_type", "card").execute().data or [])
        if any(r.get("status") == "completed" and recent(r) for r in rows):
            return True
    return False


@router.post("/content/open")
async def content_open(body: BonusRequest, user: AuthUser = Depends(get_current_user)):
    """An article or course module page was opened: starts its minimum time
    (only the first opening counts) and says what it pays. Quiet for anyone
    not on WinterArc, or outside 1-30 Dec: {"open": false}."""
    email = _email(user)
    now = _now()
    day = R.challenge_day(now)
    if not day or not await asyncio.to_thread(_joined, email):
        return {"open": False}
    words = await asyncio.to_thread(_content_words, body.kind, body.ref)
    if words is None:
        return {"open": False}
    if not R.content_per_item(day):
        return {"open": True, "per_item": False, "points": R.CONTENT_BONUS}

    def record():
        try:
            supabase.from_(OPENS).insert([{"email": email, "kind": body.kind, "ref": body.ref,
                                           "opened_at": now.isoformat()}]).execute()
        except Exception:
            pass  # opened before: the first opening stands
        return _content_rows(email), _item_opened_at(email, body.kind, body.ref)
    rows, opened = await asyncio.to_thread(record)
    need = R.content_min_seconds(body.kind, words)
    # Seconds still to wait, from the first opening (0 = can be collected now),
    # so the page can show a countdown that survives leaving and coming back
    ready_in = max(0, math.ceil(need - (now - (opened or now)).total_seconds()))
    return {
        "open": True, "per_item": True, "points": R.content_points(body.kind),
        "earned": _item_paid(rows, f"{body.kind}:{body.ref}"),
        "min_seconds": need, "ready_in": ready_in,
    }


@router.post("/bonus")
async def content_bonus(body: BonusRequest, user: AuthUser = Depends(get_current_user)):
    """Points for reading an article or finishing a course module.
    Most days: +R.CONTENT_BONUS once per challenge day (ref content:<day>).
    The Day 11 trial (R.content_per_item): each item once per person (ref <kind>:<ref>), R.content_points,
    once its minimum time since /content/open has passed, a module only once
    the course records show it finished, and within the hourly limit.
    Anyone not on WinterArc, or outside 1-30 Dec, just gets awarded: false.
    A refusal says why: already, not_opened, too_early (wait: seconds),
    not_finished, hourly_limit (retry_at)."""
    email = _email(user)
    now = _now()
    day = R.challenge_day(now)
    if not day or not await asyncio.to_thread(_joined, email):
        return {"awarded": False}
    words = await asyncio.to_thread(_content_words, body.kind, body.ref)
    if words is None:
        return {"awarded": False}
    if not R.content_per_item(day):
        try:
            await asyncio.to_thread(lambda: supabase.from_(POINTS).insert([{
                "email": email, "kind": "content_bonus", "ref": f"content:{day}", "points": R.CONTENT_BONUS,
                "week_no": R.week_at(now), "day_no": day, "reason": f"{body.kind}:{body.ref}",
                "created_by": "winterarc", "created_at": now.isoformat(),
            }]).execute())
        except Exception:
            return {"awarded": False, "already": True}  # today's bonus already earned
        return {"awarded": True, "points": R.CONTENT_BONUS, "day": day}

    item = f"{body.kind}:{body.ref}"
    points = R.content_points(body.kind)

    def check():
        rows = _content_rows(email)
        if _item_paid(rows, item):
            return {"awarded": False, "already": True}
        opened = _item_opened_at(email, body.kind, body.ref)
        if not opened:
            return {"awarded": False, "reason": "not_opened"}
        wait = R.content_min_seconds(body.kind, words) - (now - opened).total_seconds()
        if wait > 0:
            return {"awarded": False, "reason": "too_early", "wait": math.ceil(wait)}
        if body.kind == "module" and not _module_finished(user, body.ref):
            return {"awarded": False, "reason": "not_finished"}
        recent = [(t, r.get("points") or 0) for r in rows if (t := _parse_time(r.get("created_at")))]
        retry = R.hourly_room(recent, now, points)
        if retry:
            return {"awarded": False, "reason": "hourly_limit", "retry_at": retry.isoformat(),
                    "limit": R.CONTENT_HOURLY_CAP}
        try:
            res = supabase.from_(POINTS).insert([{
                "email": email, "kind": "content_bonus", "ref": item, "points": points,
                "week_no": R.week_at(now), "day_no": day, "reason": item,
                "created_by": "winterarc", "created_at": now.isoformat(),
            }]).execute()
        except Exception:
            return {"awarded": False, "already": True}  # paid by a request a moment ago
        # Several items collected at the same moment (many tabs) all pass the
        # check above before any of them is written. So check again now that
        # this one is written: in time order (ties by id, the same order every
        # request sees), the payments that go past the hourly limit are undone.
        mine = (res.data[0].get("id") if res and res.data else None)
        if mine and _over_hourly_limit(email, mine, now):
            try:
                supabase.from_(POINTS).delete().eq("id", mine).execute()
            except Exception:
                pass
            retry = R.hourly_room(
                [(t, r.get("points") or 0) for r in _content_rows(email) if (t := _parse_time(r.get("created_at")))],
                now, points) or now + timedelta(minutes=1)
            return {"awarded": False, "reason": "hourly_limit", "retry_at": retry.isoformat(),
                    "limit": R.CONTENT_HOURLY_CAP}
        return {"awarded": True, "points": points, "day": day}
    return await asyncio.to_thread(check)


def _over_hourly_limit(email: str, row_id: str, now: datetime) -> bool:
    """True if, among this person's per-item content points of the last hour
    taken in time order (ties by id), the row `row_id` goes past the limit."""
    rows = (supabase.from_(POINTS).select("id, ref, points, created_at")
            .eq("email", email).eq("kind", "content_bonus").execute().data or [])
    window = []
    for r in rows:
        t = _parse_time(r.get("created_at"))
        if t and t > now - timedelta(hours=1):
            window.append((t, str(r.get("id")), r.get("points") or 0))
    used = 0
    for t, rid, pts in sorted(window):
        used += pts
        if rid == str(row_id):
            return used > R.CONTENT_HOURLY_CAP
    return False


def _get_row(email: str, card_id: str) -> Optional[dict]:
    res = supabase.from_(ANSWERS).select("*").eq("email", email).eq("card_id", card_id).limit(1).execute()
    return res.data[0] if res and res.data else None


def _sync_after_answer(email: str, now: datetime):
    """Write any streak bonus or extra reset a finished question has earned."""
    try:
        _sync_rewards(email, _progress(email, now), now)
    except Exception:
        pass  # the hub (/me) syncs again on the next visit


@router.post("/days/{day}/answer")
async def answer_question(day: int, body: AnswerRequest, user: AuthUser = Depends(get_current_user),
                          background: BackgroundTasks = None):
    """Mark one try at a question. A question finishes on a right answer or
    on its last try; only then are the answer key and explanation sent.

    Kept to as few database round trips as possible so the answer shows
    quickly. On today's day, after the person opened it, the try is one
    trip: their row is remembered (see _remember_day) and only written.
    Otherwise their row and reading-clock marks are read side by side,
    then the try is written. Streak bonuses and extra resets are checked
    after the reply has gone (the hub checks them again on every visit)."""
    email = _email(user)
    now = _now()
    await asyncio.to_thread(_require_member, user, email)
    module = await asyncio.to_thread(_day_module, day, user, now)
    cards = await asyncio.to_thread(_cards, module["id"])
    card = next((c for c in cards if c["card_id"] == body.card_id and R.is_quiz(c)), None)
    if not card:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Question not found.")
    answer = body.answer.strip()
    if not R.answer_fits(card.get("card_data") or {}, answer):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "That answer doesn't fit this question. Please try again.")
    right = quiz_is_right(card.get("card_data") or {}, answer)
    # Reading time: too early = refused, and no try is used up. Answering
    # without ever opening the day starts the clock now.
    clock = _day_open(module, day, now) and R.unlock_after_s(card.get("card_data"))
    today = day == R.challenge_day(now) and _day_open(module, day, now)
    mem = _recall_day(email, day) if today else None
    if mem is not None and card["card_id"] in mem["rows"] and (mem["opened"] or not clock):
        # Remembered from opening the day: no read needed. Today's day can't
        # have a reset spent on it yet (only missed days can).
        row, repaired, opened_at = mem["rows"][card["card_id"]], False, mem["opened"] if clock else None
    else:
        marks, row = await asyncio.gather(
            asyncio.to_thread(_my_marks, email),
            asyncio.to_thread(_get_row, email, card["card_id"]),
        )
        repaired = day in _repaired(marks)
        opened_at = await asyncio.to_thread(_opened_at, email, day, now, marks) if clock else None
    wait = R.seconds_until_unlock(card.get("card_data") or {}, opened_at, now)
    if wait and not (row and row.get("finished")):
        raise HTTPException(425, f"Keep reading: this question opens in {wait} seconds.")

    # Two taps at once must not both count: each try only lands if nobody
    # else changed the row since it was read; otherwise read again.
    for attempt in range(4):
        if attempt:
            _forget_row(email, day)  # memory was stale: read from now on
            row = await asyncio.to_thread(_get_row, email, card["card_id"])
        if row and row.get("finished"):
            raise HTTPException(status.HTTP_409_CONFLICT, "This question is already finished.")
        tries = (row or {}).get("tries", 0) + 1
        finished = R.is_finished(tries, right)
        points = R.points_for(tries, right, day, now, repaired) if finished else 0
        stamp = now.isoformat()
        change = {
            "tries": tries,
            "last_answer": answer,
            "is_correct": right,
            "finished": finished,
            "points": points,
            "finished_at": stamp if finished else None,
            "updated_at": stamp,
        }
        if finished:
            change["week_no"] = R.answer_week(day, now, repaired)
            change["on_time"] = R.on_time(day, now)
        try:
            if row is None:
                res = await asyncio.to_thread(lambda: supabase.from_(ANSWERS).insert([{
                    "email": email,
                    "card_id": card["card_id"],
                    "module_id": module["id"],
                    "day_no": day,
                    "week_no": R.week_of(day),
                    "first_try_at": stamp,
                    **change,
                }]).execute())
            else:
                res = await asyncio.to_thread(lambda: supabase.from_(ANSWERS).update(change)
                                              .eq("id", row["id"]).eq("tries", row["tries"]).execute())
        except Exception:
            continue  # someone else's first try landed first
        if not (res and res.data):
            continue  # someone else's try landed first
        saved = res.data[0]
        if today:
            _remember_row(email, day, card["card_id"], saved)
        out = {"right": right, **_question_state(saved, day, now, repaired)}
        if finished:
            out["card_data"] = card.get("card_data")
            out["answer"] = answer
            # Finishing a day can complete a streak bonus or a full week:
            # checked once the reply has gone, so the answer isn't kept waiting
            if background is not None:
                background.add_task(_sync_after_answer, email, now)
            else:
                await asyncio.to_thread(_sync_after_answer, email, now)
        return out
    raise HTTPException(status.HTTP_409_CONFLICT, "Please try again.")


@router.post("/resets")
async def use_reset(body: ResetRequest, user: AuthUser = Depends(get_current_user)):
    """Spend a reset on a missed day: its streak counts again, and its task can
    be done for half points until the end of Day 30."""
    email = _email(user)
    now = _now()
    await asyncio.to_thread(_require_member, user, email)
    progress = await asyncio.to_thread(_progress, email, now)
    states = R.day_states(progress["days"], now)
    if body.day not in R.repairable_days(states):
        raise HTTPException(status.HTTP_409_CONFLICT, "That day doesn't need a reset.")
    extra = progress["extra"]
    earned = sum(1 for p in extra if p.get("kind") == "reset_earned")
    used = sum(1 for p in extra if p.get("kind") == "reset_used")
    if R.resets_left(earned, used, now) <= 0:
        raise HTTPException(status.HTTP_409_CONFLICT, "You have no resets left.")
    try:
        await asyncio.to_thread(lambda: supabase.from_(POINTS).insert([{
            "email": email, "kind": "reset_used", "ref": f"reset_used:{body.day}", "points": 0,
            "week_no": R.week_at(now), "day_no": body.day, "reason": f"Reset spent on Day {body.day}",
            "created_by": "winterarc", "created_at": now.isoformat(),
        }]).execute())
    except Exception:
        raise HTTPException(status.HTTP_409_CONFLICT, "A reset was already spent on that day.")
    progress = await asyncio.to_thread(_progress, email, now)
    await asyncio.to_thread(_sync_rewards, email, progress, now)
    return {"ok": True, "day": body.day, "resets_left": R.resets_left(earned, used + 1, now)}


BOARD_SIZE = 50
PHASE1_FINAL = "winterarc_phase1_final"


def _phase1_snapshot_ready(now: datetime) -> bool:
    """True once Phase 1 is frozen AND the snapshot has been taken (until the
    snapshot SQL has run, the live final board keeps showing)."""
    if not COINS.phase1_frozen(now):
        return False

    def load():
        try:
            return bool(supabase.from_(PHASE1_FINAL).select("email").limit(1).execute().data)
        except Exception:  # migration 030 not run
            return False
    return _cached(("phase1_snapshot",), load, keep=lambda ready: ready)


@router.get("/leaderboard")
async def leaderboard(week: Optional[int] = None, board: Optional[str] = None,
                      user: AuthUser = Depends(get_current_user), today: bool = False):
    """Today's board (today=true), a weekly board (week=1..5) or the final
    board (neither): the top 50 and the viewer's own row. Members only; names
    are first name + initial.
    board=<partner> (ecell_rbu, fcc_vjti; 'ecp' = ecell_rbu): the same board
    for that partner club's members only, ranked among them; only they (and
    admins) can see it."""
    email = _email(user)
    await asyncio.to_thread(_require_member, user, email)
    if week is not None and week not in [w for w, _, _ in R.WEEKS]:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such week.")
    partner = E.partner_key(board)
    if board not in (None, "", "all") and not partner:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such board.")
    now = _now()
    day = R.challenge_day(now) if today else None
    if today:
        week = None
        view, cols = "winterarc_board_day", "email, display_name, points, questions, first_try_right, rank"
        old_cols = "email, display_name, points, questions, rank"
        eq = {"day_no": day}
    else:
        view = "winterarc_board_week" if week else "winterarc_board_final"
        # Phase 2: once Phase 1 is frozen (16 Dec 12:00 IST) the final board is
        # the snapshot copy, so late answers can't move it (migration 030)
        if not week and await asyncio.to_thread(_phase1_snapshot_ready, now):
            view = PHASE1_FINAL
        cols = "email, display_name, points, on_time_days, question_points, first_try_right, rank"
        old_cols = "email, display_name, points, on_time_days, rank"
        eq = {"week_no": week} if week else {}

    def safe(read):
        # Migration 020 adds the tie-break columns. If this code is live before
        # 020 has run, read the board without them rather than failing.
        try:
            return read(cols)
        except Exception as exc:
            print(f"[winterarc] {view} without migration 020 columns: {exc}")
            return read(old_cols)
    viewer_partner = await asyncio.to_thread(_partner, email)
    strip = lambda r: {"name": r["display_name"], "points": r["points"], "on_time_days": r.get("on_time_days"),
                       "questions": r.get("questions"), "question_points": r.get("question_points"),
                       "first_try_right": r.get("first_try_right"), "rank": r["rank"], "me": r["email"] == email}
    closed = False if today else (view == PHASE1_FINAL or now >= (R.week_closes(week) if week else R.ends_at()))
    head = {"week": week, "today": today, "day": day, "phase1_final": view == PHASE1_FINAL}
    who = {"ecp": viewer_partner == E.ECP, "partner": viewer_partner,
           "partner_name": E.partner_name(viewer_partner) or None}

    if partner:
        if not (viewer_partner == partner or is_admin(user)):
            raise HTTPException(status.HTTP_403_FORBIDDEN,
                                f"This board is only for {E.partner_name(partner)} community members.")

        def partner_rows():
            if today and not day:
                return []
            emails = E.emails(_partner_members(partner))
            rows = E.rerank(safe(lambda c: E.board_rows(supabase, view, c + ", reached_at", emails, **eq)))
            return R.shared_ranks(rows) if today else rows

        rows = await asyncio.to_thread(partner_rows)
        me = next((r for r in rows if r["email"] == email), None)
        return {**head, "board": partner, **who, "closed": closed,
                "rows": [strip(r) for r in rows[:BOARD_SIZE]], "me": strip(me) if me else None}

    def top():
        if today and not day:
            return []

        def read(c):
            q = supabase.from_(view).select(c)
            for col, val in eq.items():
                q = q.eq(col, val)
            return q.order("rank").order("reached_at").limit(BOARD_SIZE).execute().data or []
        return safe(read)

    def mine():
        if today and not day:
            return None

        def read(c):
            q = supabase.from_(view).select(c).eq("email", email)
            for col, val in eq.items():
                q = q.eq(col, val)
            res = q.limit(1).execute().data
            return res[0] if res else None
        return safe(read)

    rows, me = await asyncio.gather(asyncio.to_thread(top), asyncio.to_thread(mine))
    if today and day:
        # Ties on a day's board share one rank (the winner is drawn by hand)
        rows = R.shared_ranks(rows)
        if me:
            mine_row = next((r for r in rows if r["email"] == email), None)
            me = {**me, "rank": mine_row["rank"] if mine_row else await asyncio.to_thread(_day_rank, day, me["points"])}
    return {
        **head,
        "board": "all",
        **who,
        "closed": closed,
        "rows": [strip(r) for r in rows],
        "me": strip(me) if me else None,
    }


def _day_rank(day: int, points) -> int:
    """Shared dense rank on a day's board: 1 + distinct higher point totals that day."""
    seen, start, page = set(), 0, 1000
    while True:
        batch = (supabase.from_("winterarc_board_day").select("points")
                 .eq("day_no", day).gt("points", points).range(start, start + page - 1).execute().data or [])
        seen.update(r["points"] for r in batch)
        if len(batch) < page:
            return 1 + len(seen)
        start += page


def standing_summary(me: Optional[dict], above: Optional[dict], players: Optional[int],
                     today_row: Optional[dict], day: Optional[int], won: list, now: datetime,
                     member: Optional[dict] = None) -> dict:
    """The hub's "your rank" card and daily-winner share cards, from board rows.
    won: this person's rank-1 rows on winterarc_board_day; a day counts only
    once its board is final (R.day_closes). Newest day first."""
    overall = None
    if me:
        overall = {"rank": me["rank"], "points": me["points"], "players": players,
                   # points to draw level with the next person up (ties then go
                   # by the tie-breaks, so "to pass" would overpromise)
                   "gap_to_next": (above["points"] - me["points"]) if above else None,
                   "next_rank": above["rank"] if above else None}
    final = {w["day_no"]: w for w in won if R.valid_day(w.get("day_no")) and now >= R.day_closes(w["day_no"])}
    return {
        "overall": overall,
        "today": {"day": day, "rank": today_row["rank"], "points": today_row["points"]} if today_row and day else None,
        "day_wins": [{"day": d, "points": final[d]["points"]} for d in sorted(final, reverse=True)],
        # their own join-form name and college, for the winner card
        "name": (member or {}).get("name"),
        "college": (member or {}).get("college"),
    }


@router.get("/standing")
async def my_standing(user: AuthUser = Depends(get_current_user)):
    """The viewer's own place: overall rank, points to the next person up,
    today's rank, and the days they topped (for the share card). Members only."""
    email = _email(user)
    await asyncio.to_thread(_require_member, user, email)
    now = _now()
    day = R.challenge_day(now)

    def mine():
        res = supabase.from_("winterarc_board_final").select("points, rank").eq("email", email).limit(1).execute().data
        return res[0] if res else None

    def players():
        try:
            return supabase.from_("winterarc_board_final").select("email", count="exact").limit(1).execute().count
        except Exception:
            return None

    def today_row():
        if not day:
            return None
        res = (supabase.from_("winterarc_board_day").select("points, rank")
               .eq("day_no", day).eq("email", email).limit(1).execute().data)
        return {**res[0], "rank": _day_rank(day, res[0]["points"])} if res else None

    def won():
        return (supabase.from_("winterarc_board_day").select("day_no, points, rank")
                .eq("email", email).eq("rank", 1).execute().data or [])

    me, count, today, wins = await asyncio.gather(*(asyncio.to_thread(f) for f in (mine, players, today_row, won)))

    def above():
        if not me or me["rank"] <= 1:
            return None
        res = (supabase.from_("winterarc_board_final").select("points, rank")
               .lt("rank", me["rank"]).order("rank", desc=True).limit(1).execute().data)
        return res[0] if res else None

    member = await asyncio.to_thread(_member, email)
    return standing_summary(me, await asyncio.to_thread(above), count, today, day, wins, now, member)


@router.get("/referrals/leaderboard")
async def referral_leaderboard(contest: Optional[str] = None, user: AuthUser = Depends(get_current_user)):
    """The Avalanche Award race (owner 2026-12-03: show a referral leaderboard):
    everyone's counted friends in one referral contest ('nov' = by 12 Dec,
    'dec' = 1-30 Dec; default the one running now), top 50, names as on the
    other boards. Members only. Standings before the manual checks."""
    key = contest or R.contest_at(_now())
    if key not in dict(R.REFERRAL_CONTESTS):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such contest.")
    email = _email(user)
    await asyncio.to_thread(_require_member, user, email)

    def load():
        return (supabase.from_("winterarc_referral_contests")
                .select("code, referrer_name, referrals, reached_at, rank, joined").eq("contest", key).execute().data or [])

    try:
        rows = R.contest_standings(await asyncio.to_thread(load))
    except Exception:
        rows = []
    code = (await asyncio.to_thread(_member, email) or {}).get("referral_code")
    strip = lambda r: {"name": E.short_name(r.get("referrer_name")), "friends": r.get("referrals") or 0,
                       "joined": r.get("joined") or 0, "rank": r["rank"], "leading": r["leading"],
                       "eligible": r["eligible"], "me": bool(code) and r["code"] == code}
    mine = next((r for r in rows if code and r["code"] == code), None)
    closes = R.contest_closes(key)
    return {
        "contest": key,
        "minimum": R.REFERRAL_AWARD_MIN,
        "friend_days": R.REFERRAL_FRIEND_DAYS,
        "closes_at": closes.isoformat(),
        "results_on": R.contest_results_on(key),
        "closed": _now() > closes,
        "code": code,
        "rows": [strip(r) for r in rows if (r.get("referrals") or 0) > 0][:50],
        "me": strip(mine) if mine else None,
    }


@router.get("/ecp/referrals")
async def ecp_referrals(user: AuthUser = Depends(get_current_user)):
    """The E-Cell RBU referral prize (older clients; same as the partner route)."""
    return await partner_referrals(E.ECP, user)


@router.get("/partners/{partner}/referrals")
async def partner_referrals(partner: str, user: AuthUser = Depends(get_current_user)):
    """A partner club's referral prize: the member who brings in the most
    friends by 12 Dec wins it. A friend counts once they joined with your link
    and finished any one day by the end of 12 Dec (the 'nov' contest,
    migration 018). That club's members (and admins) only; checked by hand
    before it's paid."""
    key = E.partner_key(partner)
    if not key:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such partner.")
    email = _email(user)
    await asyncio.to_thread(_require_member, user, email)
    viewer_partner = await asyncio.to_thread(_partner, email)
    if not (viewer_partner == key or is_admin(user)):
        raise HTTPException(status.HTTP_403_FORBIDDEN, f"This is only for {E.partner_name(key)} community members.")
    rows = await asyncio.to_thread(lambda: E.referral_rows(supabase, _partner_members(key)))
    code = (await asyncio.to_thread(_member, email) or {}).get("referral_code")
    strip = lambda r: {"name": E.short_name(r.get("referrer_name")), "friends": r.get("referrals") or 0,
                       "joined": r.get("joined") or 0, "rank": r["rank"], "leading": r["leading"],
                       "me": bool(code) and r["code"] == code}
    mine = next((r for r in rows if code and r["code"] == code), None)
    closes = R.contest_closes(E.REFERRAL_CONTEST)
    return {
        "partner": key,
        "partner_name": E.partner_name(key),
        "prize": E.REFERRAL_PRIZE,
        "minimum": E.REFERRAL_MIN,
        "friend_days": R.REFERRAL_FRIEND_DAYS,
        "closes_at": closes.isoformat(),
        "results_on": R.contest_results_on(E.REFERRAL_CONTEST),
        "closed": _now() > closes,
        "code": code,
        "rows": [strip(r) for r in rows[:10]],
        "me": strip(mine) if mine else None,
    }


# --- Admin: the 30-day calendar --------------------------------------------

@router.get("/admin/calendar")
async def admin_calendar(user: AuthUser = Depends(require_admin)):
    """Each day: its module, open time, release status, and anything missing."""
    course = await asyncio.to_thread(_course, True)
    if not course:
        return {"course": None, "course_slug": settings.WINTERARC_COURSE_SLUG, "days": []}
    modules = await asyncio.to_thread(_modules, course["id"], True)
    now = _now()
    picks = await asyncio.to_thread(_day_article_slugs)
    titles = await asyncio.to_thread(_published_titles)

    async def one(n: int) -> dict:
        module = modules.get(n)
        info = {
            "day": n,
            "week": R.week_of(n),
            "opens_at": R.opens_at(n).isoformat(),
            "module": None,
            "released": False,
            "open_now": False,
            "problems": [],
            "article": {"slug": picks[n], "title": titles.get(picks[n])} if picks.get(n) else None,
        }
        if picks.get(n) and picks[n] not in titles:
            info["problems"].append("Its bonus article isn't published.")
        if not module:
            info["problems"].append("No module for this day yet.")
            return info
        cards = await asyncio.to_thread(_cards, module["id"], True)
        # complaint-desk tickets (card_data.ticket_id) are graded too, but aren't questions
        tickets = [c for c in cards if R.is_quiz(c) and (c.get("card_data") or {}).get("ticket_id")]
        quizzes = [c for c in cards if R.is_quiz(c) and c not in tickets]
        info.update(
            module={"id": module["id"], "title": module.get("title"), "slug": module.get("slug")},
            released=is_released(module),
            open_now=_day_open(module, n, now),
            questions=len(quizzes),
            tickets=len(tickets),
        )
        if n != R.FINALE_DAY and len(quizzes) != R.QUESTIONS_PER_DAY:
            info["problems"].append(f"Has {len(quizzes)} questions; each day needs {R.QUESTIONS_PER_DAY}.")
        if n == R.FINALE_DAY and not quizzes:
            info["problems"].append("The finale has no questions.")
        for i, q in enumerate(quizzes, 1):
            if not ((q.get("card_data") or {}).get("explanation") or "").strip():
                info["problems"].append(f"Question {i} has no explanation.")
        if not is_released(module) and R.is_open(n, now):
            info["problems"].append("The day has started but the module isn't published.")
        return info

    days = await asyncio.gather(*(one(n) for n in range(1, R.TOTAL_DAYS + 1)))
    return {"course": {"id": course["id"], "slug": course["slug"]}, "days": days}


# --- Admin: today's article (+3) for each day --------------------------------

def _published_titles() -> dict:
    res = supabase.from_("articles").select("slug, title").eq("status", "published").execute()
    return {r["slug"]: r.get("title") or r["slug"] for r in (res.data or []) if r.get("slug")}


@router.get("/admin/articles")
async def admin_articles(user: AuthUser = Depends(require_admin)):
    """Published articles an admin can pick as a day's bonus article."""
    titles = await asyncio.to_thread(_published_titles)
    return {"articles": sorted(({"slug": k, "title": v} for k, v in titles.items()), key=lambda a: a["title"].lower())}


class DayArticleRequest(BaseModel):
    slug: Optional[str] = Field(default=None, pattern=r"^[a-z0-9-]+$", max_length=200)  # None = no article


@router.put("/admin/day-articles/{day}")
async def set_day_article(day: int, body: DayArticleRequest, user: AuthUser = Depends(require_admin)):
    """Pick (or clear) the article whose reading earns that day's +3."""
    if not R.valid_day(day):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There's no such day.")
    title = None
    if body.slug:
        title = (await asyncio.to_thread(_published_titles)).get(body.slug)
        if not title:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "That article isn't published.")

    def save():
        supabase.from_(DAY_ARTICLES).delete().eq("day_no", day).execute()
        if body.slug:
            supabase.from_(DAY_ARTICLES).insert([{
                "day_no": day, "article_slug": body.slug, "updated_by": _email(user), "updated_at": _now().isoformat(),
            }]).execute()

    try:
        await asyncio.to_thread(save)
    except Exception:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Couldn't save. Has migration 021 been run?")
    return {"day": day, "article": {"slug": body.slug, "title": title} if body.slug else None}
