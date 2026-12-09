# Course funnel for the admin (read only): where learners of one course drop
# off. Everything is counted from rows we already keep: one userCourses row per
# card a learner saves, the certificates table and the users table. No
# migration. What it can't see: how far someone scrolled inside a card, or
# people who opened the course but never saved a card.
import asyncio
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from statistics import median
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException

from app.dependencies import AuthUser, require_admin
from app.integrations.supabase_client import supabase
from app.models.card_data import quiz_answer_key, quiz_is_right
from app.routes.admin_overview import IST, _all, _ist_day
from app.services.course_visibility import is_released

router = APIRouter(prefix="/admin", tags=["Admin"])

STALLED_DAYS = 14  # no saved card in the course for this long = stalled
WEEKS = 12         # weekly starter groups shown


def _course_day(row: dict) -> Optional[date]:
    """The IST day a progress row was last touched: its completion date, else when it was made."""
    return _ist_day(row.get("completion_date")) or _ist_day(row.get("created_at"))


def _week_start(d: date) -> date:
    return d - timedelta(days=d.weekday())  # Monday


def summarize_funnel(course: dict, modules: list, cards: list, progress: list, certificates: list,
                     users: list, now: datetime) -> dict:
    """All the funnel numbers for one course. Only published modules count, in
    order; a card counts as reached when the learner completed it."""
    today = now.astimezone(IST).date()
    mods = sorted((m for m in modules if is_released(m)), key=lambda m: (m.get("order_index") or 0))
    mod_ids = [m["id"] for m in mods]
    cards_by_mod = defaultdict(list)
    for c in cards:
        if c.get("module_id") in mod_ids:
            cards_by_mod[c["module_id"]].append(c)
    for lst in cards_by_mod.values():
        lst.sort(key=lambda c: (c.get("order_index") or 0))
    # position of every card in the course, for "furthest card reached"
    position = {}
    for mi, mid in enumerate(mod_ids):
        for ci, c in enumerate(cards_by_mod[mid]):
            position[c["card_id"]] = (mi, ci)

    # per learner: cards done, first and last day in the course, answers
    done = defaultdict(set)
    first_day, last_day = {}, {}
    answers = defaultdict(dict)
    for r in progress:
        email = (r.get("email") or "").lower()
        if not email:
            continue
        d = _course_day(r)
        made = _ist_day(r.get("created_at")) or d
        if made and (email not in first_day or made < first_day[email]):
            first_day[email] = made
        if d and (email not in last_day or d > last_day[email]):
            last_day[email] = d
        if r.get("status") == "completed" and r.get("card_id") in position:
            done[email].add(r["card_id"])
            answers[r["card_id"]][email] = r.get("user_answer")

    learners = set(first_day)
    card_ids_of = {mid: {c["card_id"] for c in cards_by_mod[mid]} for mid in mod_ids}
    all_cards = set(position)

    def finished_module(email, mid):
        ids = card_ids_of[mid]
        return bool(ids) and ids <= done[email]

    finished_all = {e for e in learners if all_cards and all_cards <= done[e]}
    certified = {(c.get("email") or "").lower() for c in certificates if c.get("email")}

    def active(email):
        d = last_day.get(email)
        return d is not None and (today - d).days < STALLED_DAYS

    # 1. funnel: signed up → started → each module finished → certificate
    steps = [{"label": "Signed up to FinEd", "count": len(users)},
             {"label": "Started the course", "count": len(learners)}]
    for i, m in enumerate(mods):
        steps.append({"label": f"Finished Module {i + 1}: {m.get('title') or ''}".strip(),
                      "count": sum(1 for e in learners if finished_module(e, m["id"]))})
    steps.append({"label": "Got the certificate", "count": len(certified)})
    for i, s in enumerate(steps):
        prev = steps[i - 1]["count"] if i else None
        s["of_previous"] = round(100 * s["count"] / prev, 1) if prev else None
    worst = None
    for i, s in enumerate(steps[2:], start=2):  # biggest drop after starting
        lost = steps[i - 1]["count"] - s["count"]
        if lost > 0 and (worst is None or lost > worst[1]):
            worst = (i, lost)
    if worst:
        steps[worst[0]]["biggest_drop"] = True

    # 2. per module + 3. card by card + 5. questions
    module_rows = []
    stalled_furthest = Counter()
    unfinished = [e for e in learners if e not in finished_all]
    stalled = [e for e in unfinished if not active(e)]
    for e in stalled:
        if done[e]:
            stalled_furthest[max(done[e], key=lambda cid: position[cid])] += 1

    for i, m in enumerate(mods):
        mid = m["id"]
        ids = card_ids_of[mid]
        started = [e for e in learners if done[e] & ids]
        finished = [e for e in started if finished_module(e, mid)]
        # days from first to last card of the module, for those who finished
        mod_rows = defaultdict(list)
        for r in progress:
            if r.get("card_id") in ids and r.get("status") == "completed":
                mod_rows[(r.get("email") or "").lower()].append(r)
        spans = []
        for e in finished:
            rows = mod_rows.get(e) or []
            starts = [_ist_day(r.get("created_at")) for r in rows]
            ends = [_course_day(r) for r in rows]
            starts, ends = [d for d in starts if d], [d for d in ends if d]
            if starts and ends:
                spans.append(max(0, (max(ends) - min(starts)).days))
        card_rows = []
        prev = len(started)
        for c in cards_by_mod[mid]:
            reached = sum(1 for e in started if c["card_id"] in done[e])
            row = {"card_id": c["card_id"], "title": c.get("title") or c.get("slug") or "(untitled)",
                   "template": c.get("card_template"), "reached": reached,
                   "lost": max(0, prev - reached), "stopped_here": stalled_furthest.get(c["card_id"], 0)}
            cd = c.get("card_data") or {}
            if (c.get("card_template") or cd.get("card_type")) == "quiz" and quiz_answer_key(cd):
                given = [a for a in answers[c["card_id"]].values() if a not in (None, "")]
                right = sum(1 for a in given if quiz_is_right(cd, a))
                row["answered"] = len(given)
                row["right"] = right
                row["right_pct"] = round(100 * right / len(given), 1) if given else None
            card_rows.append(row)
            prev = reached
        module_rows.append({
            "id": mid, "number": i + 1, "title": m.get("title") or "(untitled)",
            "cards": len(ids), "started": len(started), "finished": len(finished),
            "finish_rate": round(100 * len(finished) / len(started), 1) if started else None,
            "median_days": round(median(spans), 1) if spans else None,
            "card_rows": card_rows,
        })

    # 4. hard questions across the course (at least 5 answers)
    questions = [{"module": mr["number"], **cr} for mr in module_rows for cr in mr["card_rows"]
                 if cr.get("answered", 0) >= 5]
    questions.sort(key=lambda q: (q["right_pct"], -q["answered"]))

    # 6. weekly starters and how many of them finished
    this_week = _week_start(today)
    weeks = []
    for w in range(WEEKS - 1, -1, -1):
        start = this_week - timedelta(weeks=w)
        group = [e for e in learners if _week_start(first_day[e]) == start]
        weeks.append({"week": start.isoformat(), "started": len(group),
                      "finished": sum(1 for e in group if e in finished_all or e in certified)})

    return {
        "course": {"id": course["id"], "title": course.get("title"), "status": course.get("status") or "published"},
        "today": today.isoformat(),
        "stalled_days": STALLED_DAYS,
        "totals": {
            "started": len(learners),
            "finished_all": len(finished_all),
            "certificates": len(certified),
            "in_progress_active": sum(1 for e in unfinished if active(e)),
            "in_progress_stalled": len(stalled),
        },
        "steps": steps,
        "modules": module_rows,
        "hard_questions": questions[:8],
        "weeks": weeks,
    }


@router.get("/funnel/{course_id}")
async def admin_course_funnel(course_id: str, user: AuthUser = Depends(require_admin)):
    """Where learners of one course drop off (read only)."""
    t = asyncio.to_thread
    course_rows = await t(lambda: supabase.from_("courses").select("id, title, slug, status").eq("id", course_id).limit(1).execute().data or [])
    if not course_rows:
        raise HTTPException(status_code=404, detail="Course not found")
    modules, progress, certificates, users = await asyncio.gather(
        t(_all, "modules", "id, title, slug, status, order_index", course_id=course_id),
        t(_all, "userCourses", "email, module_id, card_id, status, user_answer, completion_date, created_at",
          course_id=course_id, progress_type="card"),
        t(_all, "certificates", "email, issued_at", course_id=course_id),
        t(_all, "users", "email"),
    )
    mod_ids = [m["id"] for m in modules]
    cards = []
    for i in range(0, len(mod_ids), 50):
        chunk = mod_ids[i:i + 50]
        cards += await t(lambda: supabase.from_("cards").select("card_id, module_id, title, slug, order_index, card_template, card_data")
                         .in_("module_id", chunk).execute().data or [])
    return summarize_funnel(course_rows[0], modules, cards, progress, certificates, users, datetime.now(timezone.utc))
