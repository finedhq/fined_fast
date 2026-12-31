# WinterArc admin tools (needs migrations 008-012). Admins only.
#
#   Referral checks  every referral, its status and fraud flags; approve
#                    (+10 to the referrer) or reject. A referral can be
#                    approved once the friend has finished any one day.
#                    Referral Rush friends (joined 9-13 Dec, migration 025)
#                    must finish a day by the end of 13 Dec, and approving
#                    one gives +10 Rush points instead (0 leaderboard points).
#   People           search the list; one person's points, days, resets,
#                    friends and history; grant or take back points (with a
#                    reason), gift a reset, disqualify or reinstate.
#   Winners          each board's top 10 with what's needed to verify them;
#                    ecp=true gives the same board for E-Cell RBU Community
#                    Program members only (daily ECP toppers, ECP internship).
#   ECP              check E-Cell's member list against who picked
#                    "E Cell, RBU" (the list is never stored), and mark or
#                    unmark someone as an ECP member.
#   Call list        every member with their progress, who has dropped off,
#                    and a log of the team's calls to them (migration 022);
#                    also who has done enough days for the certificate but
#                    hasn't asked for it yet.
#
# Nothing is deleted except a rejection being undone (it carries 0 points).
# Awards land in the current week, never in one that has closed.
import asyncio
import re
import uuid
from datetime import datetime, timedelta
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.dependencies import AuthUser, require_admin, require_outreach
from app.integrations.supabase_client import supabase
from app.routes import winterarc_days as days_api
from app.routes.winterarc import canonical_email
from app.services import winterarc_ecp as E
from app.services import winterarc_coins as COINS
from app.services import winterarc_rules as R
from app.services import winterarc_rush as RUSH

router = APIRouter(prefix="/winterarc/admin", tags=["WinterArc"])

WAITLIST = "winterarc_waitlist"
POINTS = "winterarc_points"
ANSWERS = "winterarc_answers"
PAGE = 1000

REFERRAL_POINTS = 10
# No cap on referrals, and a friend counts after finishing any one day (2026-12-09)
BURST_COUNT = 5
BURST_WINDOW = timedelta(hours=1)
# Common throwaway-inbox domains (not complete; the manual check is the backstop)
DISPOSABLE = {
    "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "temp-mail.org",
    "yopmail.com", "trashmail.com", "getnada.com", "sharklasers.com", "dispostable.com",
    "maildrop.cc", "fakeinbox.com", "throwawaymail.com", "mintemail.com", "emailondeck.com",
}
WAITLIST_COLUMNS = ("id, email, email_canonical, name, college, referral_code, referred_by_code, "
                    "created_at, disqualified_at, disqualified_reason, heard_from, phone")


class DecideRequest(BaseModel):
    friend_id: str = Field(max_length=64)
    decision: str = Field(pattern="^(approve|reject|undo)$")
    reason: Optional[str] = Field(default=None, max_length=300)


class GrantRequest(BaseModel):
    points: int = Field(ge=-500, le=500)
    reason: str = Field(min_length=3, max_length=300)


class ReasonRequest(BaseModel):
    reason: str = Field(min_length=3, max_length=300)


class EcpCheckRequest(BaseModel):
    # A partner club's member list: one email or full name per entry
    entries: list[str] = Field(max_length=5000)
    partner: str = E.ECP


class EcpMarkRequest(BaseModel):
    on: bool
    partner: str = E.ECP


def _partner_or_404(value) -> str:
    key = E.partner_key(value)
    if not key:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such partner.")
    return key


# --- Lookups -----------------------------------------------------------------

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


def _when(v) -> Optional[datetime]:
    return datetime.fromisoformat(v) if v else None


def _canon(row: dict) -> str:
    return row.get("email_canonical") or canonical_email(row.get("email"))


def _day_done_emails(emails: list, by: Optional[datetime] = None) -> set:
    """Which of these people have finished every question of at least one day
    (all of them by `by`, when given)."""
    course = days_api._course()
    modules = days_api._modules(course["id"]) if course else {}
    if not modules or not emails:
        return set()
    totals = days_api._question_counts([m["id"] for m in modules.values()])
    done = {}
    for i in range(0, len(emails), 200):
        q = (supabase.from_(ANSWERS).select("email, module_id").in_("module_id", list(totals))
             .eq("finished", True).in_("email", emails[i:i + 200]))
        if by is not None:
            q = q.lte("finished_at", by.isoformat())
        res = q.execute()
        for r in res.data or []:
            key = (r["email"], r["module_id"])
            done[key] = done.get(key, 0) + 1
    return {e for (e, m), n in done.items() if n >= totals.get(m, 0) > 0}


def referral_flags(friend: dict, owner: Optional[dict], same_code: list, inbox_count: dict) -> list:
    """Reasons to look closely at a referral (none of them blocks it)."""
    flags = []
    if not owner:
        return ["The referral code belongs to nobody on the list."]
    if _canon(friend) == _canon(owner):
        flags.append("Same inbox as the referrer.")
    name = lambda r: re.sub(r"\s+", " ", (r.get("name") or "").strip().lower())
    college = lambda r: (r.get("college") or "").strip().lower()
    if name(friend) and name(friend) == name(owner) and college(friend) and college(friend) == college(owner):
        flags.append("Same name and college as the referrer.")
    if _canon(friend).split("@")[-1] in DISPOSABLE:
        flags.append("Throwaway email address.")
    if inbox_count.get(_canon(friend), 0) > 1:
        flags.append("Another sign-up uses the same inbox.")
    at = _when(friend.get("created_at"))
    if at:
        near = sum(1 for f in same_code if (t := _when(f.get("created_at"))) and abs(t - at) <= BURST_WINDOW)
        if near >= BURST_COUNT:
            flags.append(f"{near} sign-ups on this code within an hour of each other.")
    if owner.get("disqualified_at"):
        flags.append("The referrer is disqualified.")
    if friend.get("disqualified_at"):
        flags.append("This friend is disqualified.")
    return flags


def build_referrals(rows: list, decisions: list, day_done: set, rush_done: Optional[set] = None) -> list:
    """Every referral on the list with its status and flags, newest first.
    Referral Rush friends (rush=True) need a day done by the end of the Rush
    (`rush_done`); one who missed it is 'late' and counts nowhere."""
    by_code = {r["referral_code"]: r for r in rows if r.get("referral_code")}
    inbox_count = {}
    for r in rows:
        inbox_count[_canon(r)] = inbox_count.get(_canon(r), 0) + 1
    friends_of = {}
    for r in rows:
        if r.get("referred_by_code"):
            friends_of.setdefault(r["referred_by_code"], []).append(r)
    decided = {d["ref"]: d for d in decisions}

    out = []
    for code, friends in friends_of.items():
        owner = by_code.get(code)
        for f in friends:
            ref = f"referral:{_canon(f)}"
            d = decided.get(ref)
            rush = RUSH.joined_in_window(f.get("created_at"))
            if d:
                state = "rejected" if d["kind"] == "referral_rejected" else "approved"
            elif rush:
                if f["email"].lower() in (rush_done or set()):
                    state = "ready"
                else:
                    state = "late" if days_api._now() > RUSH.CLOSES else "waiting"
            else:
                state = "ready" if f["email"].lower() in day_done else "waiting"
            out.append({
                "friend_id": f["id"],
                "friend_name": f.get("name"),
                "friend_email": f["email"],
                "friend_college": f.get("college"),
                "joined_at": f.get("created_at"),
                "code": code,
                "referrer_id": owner["id"] if owner else None,
                "referrer_name": owner.get("name") if owner else None,
                "referrer_email": owner["email"] if owner else None,
                "status": state,
                "rush": rush,
                "decided_reason": d.get("reason") if d else None,
                "flags": referral_flags(f, owner, friends, inbox_count),
            })
    out.sort(key=lambda r: r["joined_at"] or "", reverse=True)
    return out


def _person(person_id: str) -> dict:
    res = supabase.from_(WAITLIST).select(WAITLIST_COLUMNS).eq("id", person_id).limit(1).execute()
    if not (res and res.data):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Nobody with that id on the list.")
    return res.data[0]


def _write_points(email: str, kind: str, points: int, reason: str, admin: AuthUser, ref: Optional[str] = None, day_no=None):
    now = days_api._now()
    supabase.from_(POINTS).insert([{
        "email": email.lower(), "kind": kind, "points": points, "week_no": R.week_at(now),
        "day_no": day_no, "reason": reason, "created_by": admin.email,
        "ref": ref or f"{kind}:{uuid.uuid4()}", "created_at": now.isoformat(),
    }]).execute()


# --- Referral checks ---------------------------------------------------------

@router.get("/referrals")
async def list_referrals(user: AuthUser = Depends(require_admin)):
    rows, decisions = await asyncio.gather(
        asyncio.to_thread(_all, WAITLIST, WAITLIST_COLUMNS),
        asyncio.to_thread(lambda: _all(POINTS, "email, kind, ref, reason, created_at", kind="referral")
                          + _all(POINTS, "email, kind, ref, reason, created_at", kind=RUSH.KIND)
                          + _all(POINTS, "email, kind, ref, reason, created_at", kind="referral_rejected")),
    )
    friends = [r for r in rows if r.get("referred_by_code")]
    rush_emails = [r["email"].lower() for r in friends if RUSH.joined_in_window(r.get("created_at"))]
    other_emails = [r["email"].lower() for r in friends if not RUSH.joined_in_window(r.get("created_at"))]
    day_done, rush_done = await asyncio.gather(
        asyncio.to_thread(_day_done_emails, other_emails),
        asyncio.to_thread(_day_done_emails, rush_emails, RUSH.CLOSES),
    )
    referrals = build_referrals(rows, decisions, day_done, rush_done)
    counts = {}
    for r in referrals:
        counts[r["status"]] = counts.get(r["status"], 0) + 1
    return {"counts": counts, "referrals": referrals, "points": REFERRAL_POINTS,
            "rush": {"opens": RUSH.OPENS.isoformat(), "closes": RUSH.CLOSES.isoformat(), "points": RUSH.POINTS_EACH}}


@router.post("/referrals/decide")
async def decide_referral(body: DecideRequest, user: AuthUser = Depends(require_admin)):
    friend = await asyncio.to_thread(_person, body.friend_id)
    code = friend.get("referred_by_code")
    if not code:
        raise HTTPException(status.HTTP_409_CONFLICT, "This person wasn't referred.")
    owner_res = await asyncio.to_thread(lambda: supabase.from_(WAITLIST).select(WAITLIST_COLUMNS).eq("referral_code", code).limit(1).execute())
    owner = owner_res.data[0] if owner_res and owner_res.data else None
    if not owner:
        raise HTTPException(status.HTTP_409_CONFLICT, "The referral code belongs to nobody on the list.")
    ref = f"referral:{_canon(friend)}"
    existing = await asyncio.to_thread(lambda: supabase.from_(POINTS).select("id, kind").eq("ref", ref)
                                       .in_("kind", ["referral", RUSH.KIND, "referral_rejected"]).execute().data or [])

    if body.decision == "undo":
        rejected = [e for e in existing if e["kind"] == "referral_rejected"]
        if not rejected:
            raise HTTPException(status.HTTP_409_CONFLICT, "Only a rejection can be undone. To take back approved points, use a grant of -10 on the referrer.")
        await asyncio.to_thread(lambda: supabase.from_(POINTS).delete().eq("id", rejected[0]["id"]).execute())
        return {"ok": True, "status": "undone"}

    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, "This referral has already been decided.")
    if body.decision == "reject":
        if not (body.reason or "").strip():
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Give a reason for rejecting.")
        await asyncio.to_thread(_write_points, owner["email"], "referral_rejected", 0, body.reason.strip(), user, ref)
        return {"ok": True, "status": "rejected"}

    # Approve
    if owner.get("disqualified_at"):
        raise HTTPException(status.HTTP_409_CONFLICT, "The referrer is disqualified.")
    if friend.get("disqualified_at"):
        raise HTTPException(status.HTTP_409_CONFLICT, "This friend is disqualified.")
    # Self-referral: the same inbox, or the same phone number, on both sides
    if _canon(friend) == _canon(owner):
        raise HTTPException(status.HTTP_409_CONFLICT, "The friend and the referrer are the same person (same inbox).")
    if friend.get("phone") and friend.get("phone") == owner.get("phone"):
        raise HTTPException(status.HTTP_409_CONFLICT, "The friend has the same phone number as the referrer. Reject it if it's a self-referral.")
    rush = RUSH.joined_in_window(friend.get("created_at"))
    done = await asyncio.to_thread(_day_done_emails, [friend["email"].lower()], RUSH.CLOSES if rush else None)
    if not done:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            "This Referral Rush friend didn't finish a day by the end of 13 Dec." if rush and days_api._now() > RUSH.CLOSES
                            else "The friend hasn't finished a day yet.")
    reason = (body.reason or "").strip() or f"Referred {friend.get('name') or 'a friend'}"
    # Referral Rush: +10 Rush points, kept apart from the leaderboard (0 points here)
    kind, points = (RUSH.KIND, 0) if rush else ("referral", REFERRAL_POINTS)
    try:
        await asyncio.to_thread(_write_points, owner["email"], kind, points, reason, user, ref)
    except Exception:
        raise HTTPException(status.HTTP_409_CONFLICT, "This referral has already been decided.")
    # Phase 2 (owner 15 Dec): the friend who joined gets +10 FinCoins too, once.
    # A coin-only row (kind coin_welcome, migration 030), never on a leaderboard.
    welcomed = False
    if not rush and COINS.phase2(days_api._now()):
        try:
            await asyncio.to_thread(_write_points, friend["email"], COINS.WELCOME_KIND, COINS.WELCOME_COINS,
                                    f"Joined with {owner.get('name') or 'a friend'}'s link", user,
                                    f"welcome:{_canon(friend)}")
            welcomed = True
        except Exception as exc:  # already welcomed, or migration 030 not run yet
            print(f"[winterarc] friend welcome coins not written: {exc}")
    return {"ok": True, "status": "approved", "rush": rush, "friend_coins": COINS.WELCOME_COINS if welcomed else 0}


# --- FinCoins board ----------------------------------------------------------

@router.get("/coins")
async def coin_board(user: AuthUser = Depends(require_admin)):
    """Every member's FinCoins (same numbers as their wallet), richest first.
    Needs migration 031; before it runs: {"enabled": false}."""
    try:
        res = await asyncio.to_thread(lambda: supabase.rpc("winterarc_coin_board", {}).execute())
    except Exception as exc:
        print(f"[winterarc] coin board unavailable (migration 031?): {exc}")
        return {"enabled": False, "people": []}
    rows = res.data or []
    return {
        "enabled": True,
        "people": rows,
        "total_balance": sum(int(r.get("balance") or 0) for r in rows),
        "total_spent": sum(int(r.get("spent") or 0) for r in rows),
        "with_coins": sum(1 for r in rows if (r.get("balance") or 0) > 0),
    }


# --- People -----------------------------------------------------------------

@router.get("/people")
async def search_people(q: str = "", user: AuthUser = Depends(require_outreach)):
    term = re.sub(r"[^A-Za-z0-9@._+\- ]", "", q).strip()[:60]
    if len(term) < 2:
        return {"people": []}
    like = f"%{term}%"
    res = await asyncio.to_thread(lambda: supabase.from_(WAITLIST).select(WAITLIST_COLUMNS)
                                  .or_(f"email.ilike.{like},name.ilike.{like},referral_code.ilike.{like},college.ilike.{like}")
                                  .order("created_at", desc=True).limit(25).execute())
    return {"people": res.data or []}


@router.get("/people/{person_id}")
async def person_detail(person_id: str, user: AuthUser = Depends(require_outreach)):
    person = await asyncio.to_thread(_person, person_id)
    email = person["email"].lower()
    now = days_api._now()
    progress, account, friends = await asyncio.gather(
        asyncio.to_thread(days_api._progress, email, now),
        asyncio.to_thread(lambda: supabase.from_("users").select("created_at").ilike("email", email).limit(1).execute().data),
        asyncio.to_thread(lambda: supabase.from_(WAITLIST).select("id, name, email, created_at")
                          .eq("referred_by_code", person.get("referral_code") or "-").execute().data or []),
    )
    states = R.day_states(progress["days"], now)
    weeks = {w: 0 for w, _, _ in R.WEEKS}
    for a in progress["answers"]:
        weeks[a["week_no"]] = weeks.get(a["week_no"], 0) + (a.get("points") or 0)
    for p in progress["extra"]:
        weeks[p["week_no"]] = weeks.get(p["week_no"], 0) + (p.get("points") or 0)
    extra = progress["extra"]
    earned = sum(1 for p in extra if p["kind"] == "reset_earned")
    used = sum(1 for p in extra if p["kind"] == "reset_used")
    history = sorted(
        ({"kind": p["kind"], "points": p["points"], "week": p["week_no"], "day": p.get("day_no"),
          "ref": p.get("ref"), "at": p.get("created_at")} for p in extra),
        key=lambda h: h["at"] or "", reverse=True,
    )
    return {
        "person": person,
        "account_created_at": account[0]["created_at"] if account else None,
        "has_account": bool(account),
        "total_points": sum(weeks.values()),
        "week_points": weeks,
        "days_done": [n for n, st, _ in states if st == "counted"],
        "days_missed": R.repairable_days(states),
        "streak": {"current": R.current_streak(states), "best": R.best_streak(states)},
        "resets": {"left": R.resets_left(earned, used, now), "earned": earned, "used": used},
        "friends": friends,
        "history": history,
    }


@router.post("/people/{person_id}/grant")
async def grant_points(person_id: str, body: GrantRequest, user: AuthUser = Depends(require_admin)):
    if body.points == 0:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Give a number of points other than 0.")
    person = await asyncio.to_thread(_person, person_id)
    kind = "admin_grant" if body.points > 0 else "reversal"
    await asyncio.to_thread(_write_points, person["email"], kind, body.points, body.reason.strip(), user)
    return {"ok": True}


@router.post("/people/{person_id}/gift-reset")
async def gift_reset(person_id: str, body: ReasonRequest, user: AuthUser = Depends(require_admin)):
    person = await asyncio.to_thread(_person, person_id)
    await asyncio.to_thread(_write_points, person["email"], "reset_earned", 0, body.reason.strip(), user, f"gift:{uuid.uuid4()}")
    return {"ok": True}


@router.post("/people/{person_id}/disqualify")
async def disqualify(person_id: str, body: ReasonRequest, user: AuthUser = Depends(require_admin)):
    await asyncio.to_thread(_person, person_id)
    now = days_api._now()
    await asyncio.to_thread(lambda: supabase.from_(WAITLIST).update({
        "disqualified_at": now.isoformat(), "disqualified_reason": f"{body.reason.strip()} (by {user.email})",
    }).eq("id", person_id).execute())
    return {"ok": True}


@router.post("/people/{person_id}/reinstate")
async def reinstate(person_id: str, user: AuthUser = Depends(require_admin)):
    await asyncio.to_thread(_person, person_id)
    await asyncio.to_thread(lambda: supabase.from_(WAITLIST).update({"disqualified_at": None, "disqualified_reason": None}).eq("id", person_id).execute())
    return {"ok": True}


# --- Winners -----------------------------------------------------------------

@router.get("/winners")
async def winners(week: Optional[int] = None, day: Optional[int] = None, ecp: bool = False,
                  partner: Optional[str] = None, user: AuthUser = Depends(require_admin)):
    """A board's top 10 with email, college and account, for verifying:
    a day's board (day=1..30, migration 014), a week's, or the final board.
    partner=<key> (or ecp=true for E-Cell RBU): that board for the partner
    club's members only, ranked among them."""
    partner = _partner_or_404(partner) if partner else (E.ECP if ecp else None)
    if week is not None and week not in [w for w, _, _ in R.WEEKS]:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such week.")
    if day is not None and not R.valid_day(day):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such day.")
    if day:
        view, cols = "winterarc_board_day", "email, display_name, points, questions, rank, reached_at"
    else:
        view = "winterarc_board_week" if week else "winterarc_board_final"
        cols = "email, display_name, points, on_time_days, rank, reached_at"

    def top():
        if partner:
            eq = {"day_no": day} if day else {"week_no": week} if week else {}
            return E.rerank(E.board_rows(supabase, view, cols, E.emails(E.members(supabase, partner)), **eq))[:10]
        q = supabase.from_(view).select(cols)
        if day:
            q = q.eq("day_no", day)
        elif week:
            q = q.eq("week_no", week)
        return q.order("rank").order("reached_at").limit(10).execute().data or []

    rows = await asyncio.to_thread(top)
    emails = [r["email"] for r in rows]
    people = await asyncio.to_thread(lambda: supabase.from_(WAITLIST).select(WAITLIST_COLUMNS).in_("email", emails).execute().data or []) if emails else []
    by_email = {p["email"].lower(): p for p in people}
    now = days_api._now()
    closes = R.day_closes(day) if day else R.week_closes(week) if week else R.ends_at()
    return {
        "week": week,
        "day": day,
        "ecp": partner == E.ECP,
        "partner": partner,
        "closed": now >= closes,
        "closes_at": closes.isoformat(),
        "prize": R.DAILY_PRIZE if day else None,
        "rows": [{**r, "person_id": (by_email.get(r["email"]) or {}).get("id"),
                  "name": (by_email.get(r["email"]) or {}).get("name"),
                  "college": (by_email.get(r["email"]) or {}).get("college"),
                  "phone": (by_email.get(r["email"]) or {}).get("phone")} for r in rows],
    }


# --- Phone list (WhatsApp groups) ---------------------------------------------

@router.get("/phones")
async def phone_list(partner: Optional[str] = None, user: AuthUser = Depends(require_admin)):
    """Everyone on the WinterArc list (not disqualified) with their mobile
    number, oldest first, for adding people to the WhatsApp groups.
    partner=<key>: only people who picked that partner club."""
    partner = _partner_or_404(partner) if partner else None
    cols = "name, email, phone, phone_added_at, college, heard_from, created_at, disqualified_at"
    rows = await asyncio.to_thread(_all, WAITLIST, cols)
    rows = [r for r in rows if not r.get("disqualified_at") and (not partner or r.get("heard_from") == partner)]
    rows.sort(key=lambda r: r.get("created_at") or "")
    with_phone = [r for r in rows if r.get("phone")]
    return {
        "partner": partner,
        "counts": {"members": len(rows), "with_phone": len(with_phone), "missing": len(rows) - len(with_phone)},
        "rows": [{k: r.get(k) for k in ("name", "email", "phone", "phone_added_at", "college", "heard_from", "created_at")}
                 for r in rows],
    }


# --- ECP (E-Cell RBU Community Program) -------------------------------------

def _norm_name(name) -> str:
    return " ".join((name or "").lower().split())


def ecp_check(people: list, entries: list, partner: str = E.ECP) -> dict:
    """Match E-Cell's member list (emails or full names) against the WinterArc
    list. Returns the ECP sign-ups (each marked on the list or not), people on
    the list who picked something else (so they can be marked), and list
    entries that match nobody. Emails match by inbox; names match exactly,
    ignoring case and spaces."""
    emails, names = set(), set()
    for raw in entries:
        e = (raw or "").strip()
        if not e:
            continue
        if "@" in e:
            emails.add(canonical_email(e))
        else:
            names.add(_norm_name(e))
    matched_emails, matched_names = set(), set()

    def on_list(p):
        c = p.get("email_canonical") or canonical_email(p.get("email") or "")
        n = _norm_name(p.get("name"))
        hit = False
        if c in emails:
            matched_emails.add(c)
            hit = True
        if n and n in names:
            matched_names.add(n)
            hit = True
        return hit

    signed = [p for p in people if p.get("heard_from") == partner]
    others = [p for p in people if p.get("heard_from") != partner]
    pick = lambda p: {k: p.get(k) for k in ("id", "name", "email", "college", "heard_from", "disqualified_at")}
    ecp_rows = [{**pick(p), "on_list": on_list(p)} for p in signed]
    listed_other = [pick(p) for p in others if on_list(p)]
    return {
        "ecp_signups": sorted(ecp_rows, key=lambda r: (r["on_list"], (r["name"] or "").lower())),
        "listed_other": listed_other,
        "not_found": sorted(emails - matched_emails) + sorted(names - matched_names),
        "counts": {"ecp_signups": len(ecp_rows), "on_list": sum(r["on_list"] for r in ecp_rows),
                   "not_on_list": sum(not r["on_list"] for r in ecp_rows), "listed_other": len(listed_other),
                   "list_entries": len(emails) + len(names)},
    }


@router.post("/ecp/check")
async def check_ecp_list(body: EcpCheckRequest, user: AuthUser = Depends(require_admin)):
    """Check a partner club's member list. It's only compared here, never saved."""
    partner = _partner_or_404(body.partner)
    people = await asyncio.to_thread(_all, WAITLIST, WAITLIST_COLUMNS)
    return {**ecp_check(people, body.entries, partner), "partner": partner}


@router.post("/people/{person_id}/ecp")
async def mark_ecp(person_id: str, body: EcpMarkRequest, user: AuthUser = Depends(require_admin)):
    """Mark someone as an ECP member (they're on E-Cell's list but picked
    something else), or take it back (their answer becomes "other")."""
    partner = _partner_or_404(body.partner)
    await asyncio.to_thread(_person, person_id)
    await asyncio.to_thread(lambda: supabase.from_(WAITLIST).update(
        {"heard_from": partner if body.on else "other"}).eq("id", person_id).execute())
    days_api.clear_cache()
    return {"ok": True, "ecp": body.on and partner == E.ECP, "partner": partner if body.on else None}


# --- Call list ----------------------------------------------------------------
# Every member in one list for the team's calls to people who have dropped
# off, with each person's latest call (migration 022, table winterarc_calls).
# "Dropped off": no day finished in the last DROP_HOURS (or never finished
# one), at least one open day missed, and at least DROP_HOURS since they
# joined or the challenge started. Disqualified people are never dropped.

CALLS = "winterarc_calls"
DROP_HOURS = 48
CALL_OUTCOMES = ("talked", "no_answer", "call_back", "wrong_number", "not_interested")
# Outcomes after which nobody needs to call again
CONTACTED = {"talked", "wrong_number", "not_interested"}


class CallRequest(BaseModel):
    outcome: str = Field(pattern="^(" + "|".join(CALL_OUTCOMES) + ")$")
    note: Optional[str] = Field(default=None, max_length=2000)


def _calls(person_id: Optional[str] = None) -> Optional[list]:
    """Logged calls, newest first (one person's, or everyone's). None when
    migration 022 hasn't run yet."""
    try:
        if person_id:
            res = supabase.from_(CALLS).select("id, person_id, outcome, note, created_by, created_at") \
                .eq("person_id", person_id).order("created_at", desc=True).execute()
            rows = res.data or []
        else:
            rows = _all(CALLS, "id, person_id, outcome, note, created_by, created_at")
    except Exception:
        return None
    return sorted(rows, key=lambda c: c.get("created_at") or "", reverse=True)


def _activity():
    """Everyone's answer rows and other points (lean columns), cached a minute."""
    def load():
        answers = _all(ANSWERS, "email, day_no, finished, finished_at, updated_at, points")
        extra = _all(POINTS, "email, points")
        return answers, extra
    return days_api._cached(("call_list_activity",), load)


def _certificates() -> Optional[dict]:
    """Inbox -> where its certificate stands: "requested" (asked to pay),
    "contacted" (QR sent), "paid" or "coins" (unlocked with FinCoins). None if
    it can't be read, so nobody who already has it is asked to buy it."""
    from app.routes import winterarc_certificate_requests as cert  # late: heavy imports
    try:
        requests = _all(cert.TABLE, cert.COLUMNS)
        redeemed = _all(cert.store.REDEMPTIONS, "id, email, item", item=COINS.CERT_ITEM)
    except Exception as exc:
        print(f"[winterarc] certificate status unavailable for the call list: {exc}")
        return None
    out = {canonical_email(r["email"]): cert.request_status(r) for r in requests}
    for r in redeemed:
        canon = canonical_email(r.get("email") or "")
        if out.get(canon) != "paid":
            out[canon] = "coins"
    return out


def add_certificates(rows: list, statuses: Optional[dict]) -> list:
    """Each row's certificate status ("ready" = enough days done and not asked
    for yet, None = not enough days) and the price they'd pay."""
    from app.routes.winterarc_certificate_requests import price_for
    for r in rows:
        r["certificate"] = None
        if statuses is not None:
            r["certificate"] = statuses.get(canonical_email(r["email"] or "")) or (
                "ready" if r["days_done"] >= COINS.CERT_MIN_DAYS and not r["disqualified"] else None)
        r["certificate_price"] = price_for(r["heard_from"])[0]
    return rows


def _open_days(now: datetime) -> dict:
    """Open day number -> its number of questions."""
    course = days_api._course()
    if not course:
        return {}
    modules = days_api._modules(course["id"])
    open_days = {n: m for n, m in modules.items() if days_api._day_open(m, n, now)}
    totals = days_api._question_counts([m["id"] for m in open_days.values()])
    return {n: totals.get(m["id"], 0) for n, m in open_days.items() if totals.get(m["id"], 0)}


def call_list_rows(people: list, answers: list, extra: list, calls: Optional[list], open_days: dict, now: datetime) -> list:
    """One row per person: progress, whether they've dropped off, latest call."""
    drop = timedelta(hours=DROP_HOURS)
    today = R.challenge_day(now)
    if today is None:
        today = R.TOTAL_DAYS + 1 if now >= R.ends_at() else 0
    started = R.start()

    by_email = {}
    for a in answers:
        by_email.setdefault((a.get("email") or "").lower(), []).append(a)
    points = {}
    for p in extra:
        e = (p.get("email") or "").lower()
        points[e] = points.get(e, 0) + (p.get("points") or 0)
    latest, count = {}, {}
    for c in calls or []:  # newest first
        pid = c.get("person_id")
        latest.setdefault(pid, c)
        count[pid] = count.get(pid, 0) + 1

    out = []
    for person in people:
        email = (person.get("email") or "").lower()
        rows = by_email.get(email, [])
        per_day = {}
        for a in rows:
            per_day.setdefault(a.get("day_no"), []).append(a)
        done, last_done = [], None
        for n, total in open_days.items():
            finished = [a for a in per_day.get(n, []) if a.get("finished")]
            if len(finished) >= total:
                done.append(n)
                at = max((_when(a.get("finished_at")) for a in finished if a.get("finished_at")), default=None)
                if at and (last_done is None or at > last_done):
                    last_done = at
        missed = sorted(n for n in open_days if n < today and n not in done)
        stamps = [_when(a.get("updated_at") or a.get("finished_at")) for a in rows if a.get("updated_at") or a.get("finished_at")]
        last_active = max(stamps) if stamps else None
        joined = _when(person.get("created_at")) if person.get("created_at") else None
        since = max(joined, started) if joined and joined.tzinfo else started
        dropped = (
            not person.get("disqualified_at")
            and bool(missed)
            and now - since >= drop
            and (last_done is None or now - last_done >= drop)
        )
        call = latest.get(person.get("id"))
        out.append({
            "id": person.get("id"),
            "name": person.get("name"),
            "email": person.get("email"),
            "phone": person.get("phone"),
            "college": person.get("college"),
            "heard_from": person.get("heard_from"),
            "joined_at": person.get("created_at"),
            "disqualified": bool(person.get("disqualified_at")),
            "days_done": len(done),
            "days_open": len(open_days),
            "missed": missed,
            "last_done_at": last_done.isoformat() if last_done else None,
            "last_active_at": last_active.isoformat() if last_active else None,
            "points": sum(a.get("points") or 0 for a in rows) + points.get(email, 0),
            "dropped": dropped,
            "call": call and {"outcome": call["outcome"], "note": call.get("note"),
                              "by": call.get("created_by"), "at": call.get("created_at")},
            "calls": count.get(person.get("id"), 0),
            "contacted": bool(call) and call["outcome"] in CONTACTED,
        })

    # Dropped off first, most recently active first (the easiest to win back),
    # then everyone else the same way; never active last, newest joiners first
    def ts(v) -> float:
        try:
            return _when(v).timestamp() if v else 0.0
        except (TypeError, ValueError):
            return 0.0

    def order(r):
        last = ts(r["last_done_at"] or r["last_active_at"])
        return (not r["dropped"], last == 0.0, -last, -ts(r["joined_at"]))
    return sorted(out, key=order)


@router.get("/call-list")
async def call_list(user: AuthUser = Depends(require_outreach)):
    now = days_api._now()
    people, activity, calls, open_days, certificates = await asyncio.gather(
        asyncio.to_thread(_all, WAITLIST, WAITLIST_COLUMNS),
        asyncio.to_thread(_activity),
        asyncio.to_thread(_calls),
        asyncio.to_thread(_open_days, now),
        asyncio.to_thread(_certificates),
    )
    answers, extra = activity
    rows = add_certificates(call_list_rows(people, answers, extra, calls, open_days, now), certificates)
    return {
        "rows": rows,
        "calls_ready": calls is not None,
        "certificates_ready": certificates is not None,
        "certificate_min_days": COINS.CERT_MIN_DAYS,
        "drop_hours": DROP_HOURS,
        "today": R.challenge_day(now),
        "counts": {
            "members": sum(not r["disqualified"] for r in rows),
            "dropped": sum(r["dropped"] for r in rows),
            "to_call": sum(r["dropped"] and not r["contacted"] for r in rows),
            "contacted": sum(r["contacted"] for r in rows),
        },
    }


@router.get("/people/{person_id}/calls")
async def person_calls(person_id: str, user: AuthUser = Depends(require_outreach)):
    calls = await asyncio.to_thread(_calls, person_id)
    return {"calls": calls or [], "calls_ready": calls is not None}


@router.post("/people/{person_id}/calls")
async def log_call(person_id: str, body: CallRequest, user: AuthUser = Depends(require_outreach)):
    await asyncio.to_thread(_person, person_id)
    row = {"person_id": person_id, "outcome": body.outcome, "note": (body.note or "").strip() or None,
           "created_by": user.email, "created_at": days_api._now().isoformat()}
    try:
        res = await asyncio.to_thread(lambda: supabase.from_(CALLS).insert([row]).execute())
    except Exception:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE,
                            "Calls can't be saved yet: run migration 022 (winterarc_calls) first.")
    return {"ok": True, "call": (res.data or [row])[0]}
