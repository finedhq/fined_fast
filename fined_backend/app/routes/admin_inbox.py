# Admin inbox: every Contact-us message (contact_us) and every feedback form
# (user_feedbacks) in one list. The team marks each one new / replied / done /
# spam and can keep a private note (migration 023). For any sender, the page
# can look up who they are on FinEd: their account, their course progress
# and their WinterArc sign-up (with a phone number, if they gave one).
import asyncio
from datetime import datetime, timezone
from typing import Literal, Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.dependencies import AuthUser, require_admin
from app.integrations.supabase_client import supabase
from app.routes.winterarc import canonical_email

router = APIRouter(prefix="/admin/inbox", tags=["Admin"])

PAGE = 1000
STATUSES = ("new", "replied", "done", "spam")
TABLES = {"contact": "contact_us", "feedback": "user_feedbacks"}
INBOX_COLS = "inbox_status, inbox_note, inbox_updated_by, inbox_updated_at"
COLUMNS = {
    "contact": "id, created_at, name, email, message",
    "feedback": ("id, created_at, name, email, q1_helpfulness, q2_difficulty, q3_navigation, q4_design, "
                 "q5_confusing, q5_details, q6_favFeature, q7_returnLikelihood, additionalFeedback"),
}

# The feedback form's questions (pages/FeedbackPage/FeedbackPage.jsx), in order
QUESTIONS = [
    ("q1_helpfulness", "How helpful was the learning content? (1–5)"),
    ("q2_difficulty", "Too basic, too advanced or just right?"),
    ("q3_navigation", "How easy was the site to get around? (1–5)"),
    ("q4_design", "Design and layout"),
    ("q5_confusing", "Anything confusing?"),
    ("q5_details", "What was confusing"),
    ("q6_favFeature", "Most useful feature"),
    ("q7_returnLikelihood", "How likely to come back? (1–5)"),
    ("additionalFeedback", "Anything else"),
]


def _all(table: str, columns: str) -> list:
    rows, start = [], 0
    while True:
        batch = supabase.from_(table).select(columns).order("created_at", desc=True) \
            .range(start, start + PAGE - 1).execute().data or []
        rows.extend(batch)
        if len(batch) < PAGE:
            return rows
        start += PAGE


def _load(kind: str) -> tuple[Optional[list], bool]:
    """(rows, marking ready). Falls back to the rows without the inbox columns
    when migration 023 hasn't run; None when the table can't be read at all."""
    table = TABLES[kind]
    try:
        return _all(table, f"{COLUMNS[kind]}, {INBOX_COLS}"), True
    except Exception:
        pass
    try:
        return _all(table, COLUMNS[kind]), False
    except Exception:
        return None, False


def _clean(v) -> str:
    return str(v).strip() if v is not None else ""


def to_item(kind: str, row: dict) -> dict:
    """One inbox row, the same shape for both kinds."""
    item = {
        "kind": kind,
        "id": str(row.get("id")),
        "at": row.get("created_at"),
        "name": _clean(row.get("name")),
        "email": _clean(row.get("email")).lower(),
        "status": row.get("inbox_status") if row.get("inbox_status") in STATUSES else "new",
        "note": row.get("inbox_note") or "",
        "updated_by": row.get("inbox_updated_by"),
        "updated_at": row.get("inbox_updated_at"),
    }
    if kind == "contact":
        item["text"] = _clean(row.get("message"))
        item["rating"] = None
        item["answers"] = []
    else:
        # The written parts first, so the list shows what they actually said
        item["text"] = " · ".join(t for t in (_clean(row.get("additionalFeedback")), _clean(row.get("q5_details"))) if t)
        item["rating"] = row.get("q1_helpfulness") if isinstance(row.get("q1_helpfulness"), int) else None
        item["answers"] = [{"q": label, "a": _clean(row.get(key))} for key, label in QUESTIONS if _clean(row.get(key))]
    return item


def build_inbox(contacts: Optional[list], feedbacks: Optional[list]) -> dict:
    """Both kinds in one list, newest first, with counts per status and kind,
    and how many times each email has written in."""
    items = [to_item("contact", r) for r in contacts or []] + [to_item("feedback", r) for r in feedbacks or []]
    items.sort(key=lambda i: i["at"] or "", reverse=True)
    per_email: dict = {}
    for i in items:
        if i["email"]:
            per_email[i["email"]] = per_email.get(i["email"], 0) + 1
    for i in items:
        i["from_same_email"] = per_email.get(i["email"], 1) if i["email"] else 1
    counts = {s: sum(1 for i in items if i["status"] == s) for s in STATUSES}
    counts["all"] = len(items)
    counts["contact"] = sum(1 for i in items if i["kind"] == "contact")
    counts["feedback"] = sum(1 for i in items if i["kind"] == "feedback")
    return {"items": items, "counts": counts}


@router.get("")
async def inbox(user: AuthUser = Depends(require_admin)):
    (contacts, c_ready), (feedbacks, f_ready) = await asyncio.gather(
        asyncio.to_thread(_load, "contact"), asyncio.to_thread(_load, "feedback"))
    out = build_inbox(contacts, feedbacks)
    out["ready"] = c_ready and f_ready
    out["failed"] = [k for k, rows in (("contact messages", contacts), ("feedback forms", feedbacks)) if rows is None]
    return out


class Mark(BaseModel):
    kind: Literal["contact", "feedback"]
    id: str = Field(min_length=1, max_length=64)


class UpdateRequest(BaseModel):
    items: list[Mark] = Field(min_length=1, max_length=500)
    status: Optional[Literal["new", "replied", "done", "spam"]] = None
    note: Optional[str] = Field(default=None, max_length=4000)  # only for a single item


@router.post("/update")
async def update(body: UpdateRequest, user: AuthUser = Depends(require_admin)):
    """Mark one or many rows, and/or set one row's note."""
    if body.status is None and body.note is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Nothing to change.")
    if body.note is not None and len(body.items) != 1:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "A note goes on one message at a time.")
    changes = {"inbox_updated_by": user.email, "inbox_updated_at": datetime.now(timezone.utc).isoformat()}
    if body.status is not None:
        changes["inbox_status"] = body.status
    if body.note is not None:
        changes["inbox_note"] = body.note.strip() or None

    def run():
        done = 0
        for kind in TABLES:
            ids = [m.id for m in body.items if m.kind == kind]
            if ids:
                res = supabase.from_(TABLES[kind]).update(changes).in_("id", ids).execute()
                done += len(res.data or [])
        return done

    try:
        updated = await asyncio.to_thread(run)
    except Exception:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE,
                            "Messages can't be marked yet: run migration 023 (admin inbox) first.")
    return {"ok": True, "updated": updated, "by": user.email, "at": changes["inbox_updated_at"]}


def _first(table: str, columns: str, column: str, values: list) -> Optional[dict]:
    for v in dict.fromkeys(x for x in values if x):
        try:
            rows = supabase.from_(table).select(columns).eq(column, v).limit(1).execute().data or []
        except Exception:
            return None
        if rows:
            return rows[0]
    return None


def _person(email: str) -> dict:
    lower = email.strip().lower()
    account = _first("users", "email, username, full_name, created_at, last_active_date, streak_count, fin_stars, "
                              "course_count, ongoing_course_id", "email", [email.strip(), lower])
    out: dict = {"email": lower, "account": None, "winterarc": None}
    if account:
        course = None
        if account.get("ongoing_course_id"):
            course = _first("courses", "title", "id", [account["ongoing_course_id"]])
        try:
            certs = supabase.from_("certificates").select("course_id").eq("email", account["email"]).execute().data or []
        except Exception:
            certs = []
        out["account"] = {
            "username": account.get("username"),
            "full_name": account.get("full_name"),
            "joined": account.get("created_at"),
            "last_active": account.get("last_active_date"),
            "streak": account.get("streak_count") or 0,
            "fin_stars": account.get("fin_stars") or 0,
            "learning_now": (course or {}).get("title"),
            "certificates": len(certs),
        }
    wa = _first("winterarc_waitlist", "id, name, phone, college, created_at, disqualified_at",
                "email_canonical", [canonical_email(lower)]) \
        or _first("winterarc_waitlist", "id, name, phone, college, created_at, disqualified_at", "email", [lower])
    if wa:
        out["winterarc"] = {"id": wa.get("id"), "name": wa.get("name"), "phone": wa.get("phone"),
                            "college": wa.get("college"), "joined": wa.get("created_at"),
                            "disqualified": bool(wa.get("disqualified_at"))}
    return out


@router.get("/person")
async def person(email: str, user: AuthUser = Depends(require_admin)):
    """Who this sender is on FinEd, by email."""
    if not email.strip() or len(email) > 320:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Give an email.")
    return await asyncio.to_thread(_person, email)
