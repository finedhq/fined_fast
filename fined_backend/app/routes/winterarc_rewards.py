# WinterArc reward messages and claims (needs migration 018).
#
#   Admin    tell one or more people they've won (a FinEd notification with a
#            link, and an email), see who has claimed, and mark each prize
#            contacted and paid.
#   Winner   /winterarc/rewards lists their prizes; they leave a phone number
#            and agree to be contacted. Someone from the FinEd team then calls
#            them and arranges payment. No bank or UPI details are taken here.
import asyncio
import html
import re
from datetime import datetime, timezone
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.config import settings
from app.dependencies import AuthUser, get_current_user, require_admin
from app.integrations.supabase_client import supabase
from app.routes.winterarc import canonical_email
from app.services.email_service import email_service
from app.services.notification_service import notification_service

router = APIRouter(prefix="/winterarc", tags=["WinterArc"])

TABLE = "winterarc_rewards"
WAITLIST = "winterarc_waitlist"
CLAIM_PATH = "/winterarc/rewards"
MAX_PEOPLE = 50
COLUMNS = ("id, email, prize, note, created_by, created_at, email_sent_at, phone, claimed_at, "
           "contacted_at, contacted_by, paid_at, paid_by")


class SendRequest(BaseModel):
    person_ids: list[str] = Field(min_length=1, max_length=MAX_PEOPLE)
    prize: str = Field(min_length=3, max_length=120)
    note: Optional[str] = Field(default=None, max_length=500)


class StepRequest(BaseModel):
    step: str = Field(pattern="^(contacted|paid|undo|forget_phone)$")


class ClaimRequest(BaseModel):
    phone: str = Field(max_length=20)
    consent: bool = False


def normalize_phone(raw: Optional[str]) -> Optional[str]:
    """An Indian mobile number as +91XXXXXXXXXX, or None if it isn't one.
    Accepts spaces, dashes, brackets and a +91, 91 or 0 in front."""
    digits = re.sub(r"[\s\-().]", "", raw or "")
    if digits.startswith("+91"):
        digits = digits[3:]
    elif digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    elif digits.startswith("0") and len(digits) == 11:
        digits = digits[1:]
    if re.fullmatch(r"[6-9]\d{9}", digits):
        return f"+91{digits}"
    return None


def mask_phone(phone: Optional[str]) -> Optional[str]:
    return f"ending {phone[-4:]}" if phone else None


def reward_status(r: dict) -> str:
    if r.get("paid_at"):
        return "paid"
    if r.get("contacted_at"):
        return "contacted"
    if r.get("claimed_at"):
        return "to_call"
    return "waiting"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def notification_text(prize: str) -> str:
    return (f"🏆 You've won a WinterArc prize: {prize}. Open your rewards and leave your phone number, "
            "and someone from the FinEd team will contact you to arrange payment.")


def reward_email(name: Optional[str], prize: str, note: Optional[str], link: str) -> tuple[str, str, str]:
    """Subject, plain text and HTML for the 'you've won' email."""
    hello = f"Hi {name.split()[0]}," if (name or "").strip() else "Hi,"
    subject = f"You've won a WinterArc prize: {prize}"
    safety = ("FinEd will never ask for your OTP, UPI PIN, card number or passwords, and you never "
              "have to pay anything to receive a prize.")
    text = "\n\n".join(p for p in [
        hello,
        f"Congratulations! You've won: {prize}.",
        note,
        f"To claim it, open {link} (sign in with this email) and leave your phone number. "
        "Someone from the FinEd team will then call you to arrange payment.",
        safety,
        "The FinEd team",
    ] if p)
    e = html.escape
    note_html = f'<p style="margin:0 0 16px">{e(note)}</p>' if note else ""
    body = f"""<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#f4f4f4;font-family:Arial,sans-serif;color:#1e1e1e">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;padding:28px">
<tr><td>
<p style="margin:0 0 16px">{e(hello)}</p>
<p style="margin:0 0 16px;font-size:18px"><strong>Congratulations! You've won: {e(prize)}.</strong></p>
{note_html}
<p style="margin:0 0 20px">To claim it, open your rewards page (sign in with this email) and leave your phone number.
Someone from the FinEd team will then call you to arrange payment.</p>
<p style="margin:0 0 24px"><a href="{e(link)}" style="display:inline-block;background:#4100bc;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Claim your prize</a></p>
<p style="margin:0 0 16px;font-size:13px;color:#555">{e(safety)}</p>
<p style="margin:0;font-size:13px;color:#555">The FinEd team</p>
</td></tr></table></td></tr></table></body></html>"""
    return subject, text, body


async def _send_email(reward_id: str, to: str, name: Optional[str], prize: str, note: Optional[str]):
    link = f"{settings.FRONTEND_URL.rstrip('/')}{CLAIM_PATH}"
    subject, text, body = reward_email(name, prize, note, link)
    try:
        await email_service.send_plain(to, subject, text, body)
        await asyncio.to_thread(lambda: supabase.from_(TABLE).update({"email_sent_at": _now()}).eq("id", reward_id).execute())
    except Exception as exc:  # the in-site notification still reaches them
        print(f"[ERROR] WinterArc reward email to {to} failed: {exc}")


# --- Admin -------------------------------------------------------------------

@router.post("/admin/rewards")
async def send_rewards(body: SendRequest, tasks: BackgroundTasks, user: AuthUser = Depends(require_admin)):
    """Tell each person they've won `prize`: a notification now, an email in
    the background. Skips disqualified people and anyone already told about
    this exact prize."""
    prize = " ".join(body.prize.split())
    note = (body.note or "").strip() or None
    ids = list(dict.fromkeys(body.person_ids))
    people = await asyncio.to_thread(lambda: supabase.from_(WAITLIST).select("id, email, name, disqualified_at")
                                     .in_("id", ids).execute().data or [])
    by_id = {p["id"]: p for p in people}
    sent, skipped = [], []
    for pid in ids:
        p = by_id.get(pid)
        if not p:
            skipped.append({"person_id": pid, "name": None, "reason": "Not on the WinterArc list."})
            continue
        label = p.get("name") or p["email"]
        if p.get("disqualified_at"):
            skipped.append({"person_id": pid, "name": label, "reason": "Disqualified."})
            continue
        email = p["email"].lower()
        dup = await asyncio.to_thread(lambda: supabase.from_(TABLE).select("id").eq("email", email)
                                      .eq("prize", prize).limit(1).execute().data)
        if dup:
            skipped.append({"person_id": pid, "name": label, "reason": "Already told about this prize."})
            continue
        try:
            row = await asyncio.to_thread(lambda: supabase.from_(TABLE).insert([{
                "email": email, "prize": prize, "note": note, "created_by": user.email,
            }]).execute().data[0])
        except Exception:
            skipped.append({"person_id": pid, "name": label, "reason": "Already told about this prize."})
            continue
        await asyncio.to_thread(notification_service.send, email, notification_text(prize), CLAIM_PATH)
        tasks.add_task(_send_email, row["id"], p["email"], p.get("name"), prize, note)
        sent.append({"person_id": pid, "name": label})
    return {"sent": sent, "skipped": skipped}


def _all_people(page: int = 1000) -> list:
    out, start = [], 0
    while True:
        batch = supabase.from_(WAITLIST).select("id, email, name, college").range(start, start + page - 1).execute().data or []
        out += batch
        if len(batch) < page:
            return out
        start += page


@router.get("/admin/rewards")
async def list_rewards(user: AuthUser = Depends(require_admin)):
    rows = await asyncio.to_thread(lambda: supabase.from_(TABLE).select(COLUMNS)
                                   .order("created_at", desc=True).limit(1000).execute().data or [])
    # The whole list (admin only), since sign-up emails keep the case people typed
    people = await asyncio.to_thread(_all_people) if rows else []
    by_email = {p["email"].lower(): p for p in people}
    out, counts = [], {}
    for r in rows:
        p = by_email.get(r["email"].lower()) or {}
        st = reward_status(r)
        counts[st] = counts.get(st, 0) + 1
        out.append({**r, "status": st, "person_id": p.get("id"), "name": p.get("name"), "college": p.get("college")})
    return {"counts": counts, "rewards": out}


@router.post("/admin/rewards/{reward_id}/step")
async def reward_step(reward_id: str, body: StepRequest, user: AuthUser = Depends(require_admin)):
    res = await asyncio.to_thread(lambda: supabase.from_(TABLE).select(COLUMNS).eq("id", reward_id).limit(1).execute().data)
    if not res:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No such reward.")
    r = res[0]
    if body.step == "contacted":
        if not r.get("claimed_at"):
            raise HTTPException(status.HTTP_409_CONFLICT, "They haven't left a phone number yet.")
        change = {"contacted_at": _now(), "contacted_by": user.email}
    elif body.step == "paid":
        change = {"paid_at": _now(), "paid_by": user.email}
        if not r.get("contacted_at"):
            change.update({"contacted_at": change["paid_at"], "contacted_by": user.email})
    elif body.step == "forget_phone":
        if not r.get("paid_at"):
            raise HTTPException(status.HTTP_409_CONFLICT, "Delete the number only once the prize is paid.")
        change = {"phone": None}
    else:  # undo the latest step
        if r.get("paid_at"):
            change = {"paid_at": None, "paid_by": None}
        elif r.get("contacted_at"):
            change = {"contacted_at": None, "contacted_by": None}
        else:
            raise HTTPException(status.HTTP_409_CONFLICT, "Nothing to undo.")
    await asyncio.to_thread(lambda: supabase.from_(TABLE).update(change).eq("id", reward_id).execute())
    return {"ok": True}


# --- The winner --------------------------------------------------------------

def _mine(email: str) -> list:
    return supabase.from_(TABLE).select(COLUMNS).eq("email", email.lower()).order("created_at", desc=True).execute().data or []


def public_reward(r: dict) -> dict:
    return {
        "id": r["id"], "prize": r["prize"], "note": r.get("note"), "created_at": r.get("created_at"),
        "status": reward_status(r), "phone": mask_phone(r.get("phone")), "claimed_at": r.get("claimed_at"),
    }


def _joined_phone(email: str) -> Optional[str]:
    """The number this person gave when joining or in the hub popup (migration
    019), so the claim form starts with it. Their own number, shown only to them."""
    try:
        res = (supabase.from_("winterarc_waitlist").select("phone")
               .eq("email_canonical", canonical_email(email)).limit(1).execute())
        phone = (res.data or [{}])[0].get("phone") if res else None
    except Exception:
        return None  # no phone column yet
    return phone[-10:] if phone else None


@router.get("/rewards")
async def my_rewards(user: AuthUser = Depends(get_current_user)):
    rows, saved = await asyncio.gather(asyncio.to_thread(_mine, user.email), asyncio.to_thread(_joined_phone, user.email))
    return {"rewards": [public_reward(r) for r in rows], "saved_phone": saved}


@router.post("/rewards/{reward_id}/claim")
async def claim_reward(reward_id: str, body: ClaimRequest, user: AuthUser = Depends(get_current_user)):
    """Leave (or change, until the team has called) a phone number for a prize."""
    if not body.consent:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Please agree to be contacted on this number.")
    phone = normalize_phone(body.phone)
    if not phone:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Enter a 10-digit Indian mobile number.")
    rows = await asyncio.to_thread(_mine, user.email)
    r = next((x for x in rows if x["id"] == reward_id), None)
    if not r:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This prize isn't on your account.")
    if r.get("contacted_at"):
        raise HTTPException(status.HTTP_409_CONFLICT, "Our team has already contacted you about this prize. Reply to their message to change your number.")
    await asyncio.to_thread(lambda: supabase.from_(TABLE).update({"phone": phone, "claimed_at": _now()}).eq("id", reward_id).execute())
    return {"ok": True, "phone": mask_phone(phone)}
