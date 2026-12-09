# Site-wide numbers for the admin home page (read only). WinterArc's own
# numbers come from its existing admin endpoints; this covers the rest of the
# site: learners, courses, certificates, articles, newsletter, feedback and
# contact messages. Everything is counted here from plain rows, so no
# migration is needed.
import asyncio
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends

from app.dependencies import AuthUser, require_admin
from app.integrations.supabase_client import supabase

router = APIRouter(prefix="/admin", tags=["Admin"])

PAGE = 1000
IST = timezone(timedelta(hours=5, minutes=30))
SIGNUP_DAYS = 14   # users.created_at was back-filled for older accounts on 12 Nov (migration 011), so keep the chart short
STALLED_DAYS = 14  # "learning now" but hasn't opened the site for this long = stalled
LATEST = 5         # newest feedback comments and contact messages shown


def _all(table: str, columns: str, **eq) -> list:
    rows, start = [], 0
    while True:
        q = supabase.from_(table).select(columns)
        for k, v in eq.items():
            q = q.eq(k, v)
        batch = q.range(start, start + PAGE - 1).execute().data or []
        rows.extend(batch)
        if len(batch) < PAGE:
            return rows
        start += PAGE


def _safe(table: str, columns: str, **eq) -> Optional[list]:
    """None when a table can't be read (missing on this database), so one
    broken source doesn't blank the whole page."""
    try:
        return _all(table, columns, **eq)
    except Exception:
        return None


def _latest(table: str, columns: str) -> Optional[list]:
    try:
        return supabase.from_(table).select(columns).order("created_at", desc=True).limit(LATEST).execute().data or []
    except Exception:
        return None


def _ist_day(value) -> Optional[date]:
    if not value:
        return None
    try:
        if len(str(value)) == 10:
            return date.fromisoformat(str(value))
        dt = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).astimezone(IST).date()
    except ValueError:
        return None


def _avg(values) -> Optional[float]:
    nums = [v for v in values if isinstance(v, (int, float))]
    return round(sum(nums) / len(nums), 1) if nums else None


def summarize(users, certificates, courses, articles, feedback, latest_feedback, contacts,
              subscribers, waitlist, now: datetime) -> dict:
    """Counts for the admin home. Any input may be None (couldn't be read);
    its part of the answer is then None too, and the page says so."""
    today = now.astimezone(IST).date()

    def within(day: Optional[date], days: int) -> bool:
        return day is not None and today - day < timedelta(days=days)

    learners = None
    signups = None
    if users is not None:
        joined = [_ist_day(u.get("created_at")) for u in users]
        active = [_ist_day(u.get("last_active_date")) for u in users]
        learners = {
            "total": len(users),
            "joined_today": sum(d == today for d in joined),
            "joined_7d": sum(within(d, 7) for d in joined),
            "active_today": sum(d == today for d in active),
            "active_7d": sum(within(d, 7) for d in active),
            "active_30d": sum(within(d, 30) for d in active),
        }
        per_day = Counter(d for d in joined if within(d, SIGNUP_DAYS))
        signups = [{"day": (today - timedelta(days=i)).isoformat(), "count": per_day.get(today - timedelta(days=i), 0)}
                   for i in range(SIGNUP_DAYS - 1, -1, -1)]

    certs = None
    if certificates is not None:
        issued = [_ist_day(c.get("issued_at")) for c in certificates]
        certs = {"total": len(certificates), "last_7d": sum(within(d, 7) for d in issued)}

    course_rows = None
    if courses is not None:
        learning = Counter(u.get("ongoing_course_id") for u in (users or []) if u.get("ongoing_course_id"))
        # of those, opened the site in the last STALLED_DAYS days (the rest have stalled)
        learning_active = Counter(u.get("ongoing_course_id") for u in (users or [])
                                  if u.get("ongoing_course_id") and within(_ist_day(u.get("last_active_date")), STALLED_DAYS))
        finished = Counter(c.get("course_id") for c in (certificates or []))
        course_rows = sorted(
            ({"id": c["id"], "title": c.get("title") or "(untitled)", "status": c.get("status") or "published",
              "learning_now": learning.get(c["id"], 0),
              "learning_active": learning_active.get(c["id"], 0), "certificates": finished.get(c["id"], 0)}
             for c in courses if c.get("slug") != "winterarc"),
            key=lambda r: ({"published": 0, "draft": 1}.get(r["status"], 2), -r["learning_now"], r["title"].lower()),
        )

    article_counts = None
    if articles is not None:
        by_status = Counter(a.get("status") or "published" for a in articles)
        article_counts = {"published": by_status.get("published", 0), "draft": by_status.get("draft", 0),
                          "other": sum(v for k, v in by_status.items() if k not in ("published", "draft"))}

    fb = None
    if feedback is not None:
        fb = {
            "count": len(feedback),
            "helpfulness": _avg(f.get("q1_helpfulness") for f in feedback),
            "return_likelihood": _avg(f.get("q7_returnLikelihood") for f in feedback),
            "latest": [
                {"at": f.get("created_at"), "name": f.get("name"), "helpfulness": f.get("q1_helpfulness"),
                 "text": (f.get("additionalFeedback") or f.get("q5_details") or "").strip()}
                for f in (latest_feedback or [])
            ],
        }

    messages = None
    if contacts is not None:
        messages = [{"at": c.get("created_at"), "name": c.get("name"), "email": c.get("email"),
                     "message": (c.get("message") or "").strip()} for c in contacts]

    return {
        "today": today.isoformat(),
        "learners": learners,
        "signups": signups,
        "certificates": certs,
        "courses": course_rows,
        "articles": article_counts,
        "newsletter_subscribers": None if subscribers is None else len({(s.get("enteredEmail") or "").lower() for s in subscribers}),
        "waitlist": None if waitlist is None else len(waitlist),
        "feedback": fb,
        "messages": messages,
    }


@router.get("/overview")
async def admin_overview(user: AuthUser = Depends(require_admin)):
    """Read-only site numbers for the admin home."""
    t = asyncio.to_thread
    (users, certificates, courses, articles, feedback, latest_feedback, contacts, subscribers, waitlist) = await asyncio.gather(
        t(_safe, "users", "created_at, last_active_date, ongoing_course_id"),
        t(_safe, "certificates", "course_id, issued_at"),
        t(_safe, "courses", "id, title, slug, status"),
        t(_safe, "articles", "status"),
        t(_safe, "user_feedbacks", "q1_helpfulness, q7_returnLikelihood"),
        t(_latest, "user_feedbacks", "created_at, name, q1_helpfulness, q5_details, additionalFeedback"),
        t(_latest, "contact_us", "created_at, name, email, message"),
        t(_safe, "newsletter_gmails", "enteredEmail"),
        t(_safe, "waitlist_emails", "id"),
    )
    return summarize(users, certificates, courses, articles, feedback, latest_feedback, contacts,
                     subscribers, waitlist, datetime.now(timezone.utc))
