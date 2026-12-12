# Referral Rush (needs migration 025). Rules: services/winterarc_rush.py.
#
#   Member   GET  /winterarc/rush         my Rush points, friends and vouchers
#            POST /winterarc/rush/redeem  redeem one voucher (once each, while
#                                         stock lasts); it then shows on
#                                         /winterarc/rewards like any prize
#            POST /winterarc/rush/story   "I've posted our story" with my
#                                         Instagram handle (migration 026)
#            POST /winterarc/rush/game    my Money Ladder code from /play: its
#                                         score becomes Rush points, once
#                                         (migration 028)
#   Admin    GET  /winterarc/admin/rush   stock left and every redemption
#            GET  /winterarc/admin/rush/stories         every story sent
#            POST /winterarc/admin/rush/stories/decide  approve (+10) / reject / undo
#
# Stock numbers never leave the admin endpoint: members only see 'sold_out'.
import asyncio
from typing import Optional

# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.dependencies import AuthUser, get_current_user, require_admin
from app.integrations.supabase_client import supabase
from app.routes import winterarc_days as days_api
from app.routes.winterarc import canonical_email
from app.routes.winterarc_rewards import CLAIM_PATH, mask_phone, normalize_phone
from app.services import winterarc_rules as R
from app.services import winterarc_rush as RUSH
from app.services.notification_service import notification_service

router = APIRouter(prefix="/winterarc", tags=["WinterArc"])

WAITLIST = "winterarc_waitlist"
POINTS = "winterarc_points"
VOUCHERS = "winterarc_vouchers"
REDEMPTIONS = "winterarc_voucher_redemptions"
STORIES = "winterarc_rush_stories"
GAMES = "winterarc_game_claims"


class RedeemRequest(BaseModel):
    voucher: str = Field(max_length=32)


class StoryRequest(BaseModel):
    handle: str = Field(max_length=120)
    card: str = Field(max_length=16)


class GameRequest(BaseModel):
    code: str = Field(max_length=24)


class StoryDecideRequest(BaseModel):
    email: str = Field(max_length=254)
    decision: str = Field(pattern="^(approve|reject|undo)$")
    reason: Optional[str] = Field(default=None, max_length=300)


def _friends(code) -> list:
    """My friends who joined during the Rush, each with their decision ref."""
    if not code:
        return []
    rows = (supabase.from_(WAITLIST).select("email, email_canonical, created_at")
            .eq("referred_by_code", code).execute().data or [])
    return [{"ref": f"referral:{r.get('email_canonical') or canonical_email(r.get('email'))}"}
            for r in rows if RUSH.joined_in_window(r.get("created_at"))]


def _decisions(email: str) -> dict:
    rows = (supabase.from_(POINTS).select("kind, ref").eq("email", email)
            .in_("kind", [RUSH.KIND, "referral_rejected", RUSH.STORY_KIND]).execute().data or [])
    return {(r["kind"] if r["kind"] == RUSH.STORY_KIND else r["ref"]): r["kind"] for r in rows}


def _story(email: str) -> Optional[dict]:
    try:
        rows = supabase.from_(STORIES).select("*").eq("email", email).limit(1).execute().data or []
    except Exception:  # migration 026 not run yet: no story bonus
        return None
    return rows[0] if rows else None


def _game(email: str) -> Optional[dict]:
    """My claimed Money Ladder game, if any."""
    try:
        rows = (supabase.from_(GAMES).select("code, score, created_at")
                .eq("email", email).limit(1).execute().data or [])
    except Exception:  # migration 028 not run yet: no game points
        return None
    return rows[0] if rows else None


def _redemptions(email: str) -> list:
    return (supabase.from_(REDEMPTIONS).select("voucher, cost, created_at")
            .eq("email", email).execute().data or [])


def _sold_out() -> set:
    rows = supabase.from_(VOUCHERS).select("key, stock").execute().data or []
    return {r["key"] for r in rows if (r.get("stock") or 0) <= 0}


def _summary(email: str) -> dict:
    member = days_api._member(email) or {}
    friends_f = days_api._io.submit(_friends, member.get("referral_code"))
    decided_f = days_api._io.submit(_decisions, email)
    redeemed_f = days_api._io.submit(_redemptions, email)
    sold_f = days_api._io.submit(_sold_out)
    story_f = days_api._io.submit(_story, email)
    game_f = days_api._io.submit(_game, email)
    decided = decided_f.result()
    story_ok = decided.pop(RUSH.STORY_KIND, None) is not None
    counts = RUSH.friend_counts(friends_f.result(), decided)
    # Points come from every Rush approval on record (friends, plus the story
    # bonus), exactly as the redeem function in the database counts them
    # (migrations 025 + 026)
    approved = sum(1 for kind in decided.values() if kind == RUSH.KIND) + (1 if story_ok else 0)
    # plus a Money Ladder score (migration 028), counted the same way there too
    game = game_f.result()
    bonus = int(game["score"]) if game else 0
    redemptions = redeemed_f.result()
    now = days_api._now()
    return {
        "opens_at": RUSH.OPENS.isoformat(),
        "closes_at": RUSH.CLOSES.isoformat(),
        "now": now.isoformat(),
        "open": RUSH.is_open(now),
        "points_each": RUSH.POINTS_EACH,
        "code": member.get("referral_code"),
        "friends": counts,
        "points": RUSH.balance(approved, redemptions, bonus),
        "earned": approved * RUSH.POINTS_EACH + bonus,
        "vouchers": RUSH.voucher_states(approved, redemptions, sold_f.result(), bonus),
        "game": {"code": game["code"], "score": int(game["score"])} if game else None,
        "story": RUSH.story_state(story_f.result()),
        "story_tag": RUSH.STORY_TAG,
    }


@router.get("/rush")
async def my_rush(user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    await asyncio.to_thread(days_api._require_member, user, email)
    return await asyncio.to_thread(_summary, email)


@router.post("/rush/redeem")
async def redeem(body: RedeemRequest, user: AuthUser = Depends(get_current_user)):
    email = days_api._email(user)
    member = await asyncio.to_thread(days_api._member, email)
    if not member or member.get("disqualified_at"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Join WinterArc to redeem vouchers.")
    if body.voucher not in RUSH.VOUCHER_KEYS:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no such voucher.")
    res = await asyncio.to_thread(lambda: supabase.rpc("winterarc_redeem_voucher",
                                                       {"p_email": email, "p_voucher": body.voucher}).execute())
    result = res.data[0] if isinstance(res.data, list) and res.data else res.data  # a scalar text result
    if result != "ok":
        code, message = RUSH.REDEEM_ERRORS.get(result, (500, "Couldn't redeem the voucher. Please try again."))
        raise HTTPException(code, message)

    voucher = next(v for v in RUSH.VOUCHERS if v["key"] == body.voucher)
    phone = await asyncio.to_thread(_put_on_call_list, email)
    text = (f"You redeemed the {voucher['name']} voucher ({voucher['offer']}). "
            + (f"The FinEd team will call you on your number {mask_phone(phone)} to send it."
               if phone else "Open your rewards and leave your phone number so the FinEd team can send it."))
    try:
        await asyncio.to_thread(notification_service.send, email, text, CLAIM_PATH)
    except Exception as exc:  # the redemption stands; the rewards page shows it
        print(f"[ERROR] Referral Rush notification to {email} failed: {exc}")
    return {"ok": True, "phone": mask_phone(phone), **(await asyncio.to_thread(_summary, email))}


@router.post("/rush/story")
async def send_story(body: StoryRequest, user: AuthUser = Depends(get_current_user)):
    """I've posted one of our stories and tagged us: please check it."""
    email = days_api._email(user)
    member = await asyncio.to_thread(days_api._member, email)
    if not member or member.get("disqualified_at"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Join WinterArc to get the story bonus.")
    if not RUSH.is_open(days_api._now()):
        raise HTTPException(status.HTTP_409_CONFLICT, f"The story bonus is only open during Referral Rush (till {RUSH.CLOSES_TEXT}).")
    if body.card not in RUSH.STORY_CARDS:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Pick one of the story cards.")
    handle = RUSH.clean_handle(body.handle)
    if not handle:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "That doesn't look like an Instagram username.")
    try:
        existing = await asyncio.to_thread(_require_story_table, email)
    except RuntimeError:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "The story bonus isn't open yet. Please try again later.")
    if existing and existing.get("status") in ("waiting", "approved"):
        raise HTTPException(status.HTTP_409_CONFLICT, "You've already sent your story. It counts once.")
    row = {"email": email, "ig_handle": handle, "card": body.card, "status": "waiting", "reason": None,
           "submitted_at": days_api._now().isoformat(), "decided_at": None, "decided_by": None}
    await asyncio.to_thread(lambda: supabase.from_(STORIES).upsert(row, on_conflict="email").execute())
    return await asyncio.to_thread(_summary, email)


@router.post("/rush/game")
async def claim_game(body: GameRequest, user: AuthUser = Depends(get_current_user)):
    """My Money Ladder code (from /play): its score becomes Rush points. One
    game per account, each code once, while the Rush is open."""
    email = days_api._email(user)
    member = await asyncio.to_thread(days_api._member, email)
    if not member or member.get("disqualified_at"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Join WinterArc to claim your game points.")
    parsed = RUSH.parse_game_code(body.code)
    if not parsed:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "That isn't a Money Ladder code. Check it and try again.")
    code, score = parsed
    if not RUSH.is_open(days_api._now()):
        raise HTTPException(status.HTTP_409_CONFLICT, f"Game codes could be claimed till {RUSH.CLOSES_TEXT}.")

    def save():
        mine = supabase.from_(GAMES).select("code").eq("email", email).limit(1).execute().data or []
        if mine:
            return "same" if mine[0]["code"] == code else "already"
        used = supabase.from_(GAMES).select("email").eq("code", code).limit(1).execute().data or []
        if used:
            return "used"
        supabase.from_(GAMES).insert([{"email": email, "code": code, "score": score}]).execute()
        return "ok"

    try:
        result = await asyncio.to_thread(save)
    except Exception as exc:
        # a duplicate key from two taps at once lands here too
        print(f"[WARN] Money Ladder claim for {email} failed: {exc}")
        mine = await asyncio.to_thread(_game, email)
        if mine:
            result = "same" if mine["code"] == code else "already"
        else:
            raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Couldn't add your game points. Please try again.")
    if result == "already":
        raise HTTPException(status.HTTP_409_CONFLICT, "You've already claimed points from one game. It counts once per person.")
    if result == "used":
        raise HTTPException(status.HTTP_409_CONFLICT, "This code has already been claimed.")
    return {"claimed": score, "new": result == "ok", **(await asyncio.to_thread(_summary, email))}


def _require_story_table(email: str) -> Optional[dict]:
    try:
        rows = supabase.from_(STORIES).select("status").eq("email", email).limit(1).execute().data or []
    except Exception as exc:
        raise RuntimeError("winterarc_rush_stories missing") from exc
    return rows[0] if rows else None


def _put_on_call_list(email: str):
    """Use the number given when joining (as the rewards page does), so the
    team can call straight away. None when there isn't one."""
    try:
        row = (supabase.from_(WAITLIST).select("phone").eq("email_canonical", canonical_email(email))
               .limit(1).execute().data or [{}])[0]
    except Exception:
        return None
    phone = normalize_phone(row.get("phone"))
    if not phone:
        return None
    red = (supabase.from_(REDEMPTIONS).select("reward_id").eq("email", email).execute().data or [])
    ids = [r["reward_id"] for r in red if r.get("reward_id")]
    if ids:
        (supabase.from_("winterarc_rewards").update({"phone": phone, "claimed_at": days_api._now().isoformat()})
         .in_("id", ids).is_("claimed_at", "null").execute())
    return phone


@router.get("/admin/rush")
async def admin_rush(user: AuthUser = Depends(require_admin)):
    vouchers, redemptions = await asyncio.gather(
        asyncio.to_thread(lambda: supabase.from_(VOUCHERS).select("key, name, cost, stock").order("sort").execute().data or []),
        asyncio.to_thread(lambda: supabase.from_(REDEMPTIONS).select("email, voucher, cost, created_at")
                          .order("created_at", desc=True).execute().data or []),
    )
    return {"opens_at": RUSH.OPENS.isoformat(), "closes_at": RUSH.CLOSES.isoformat(),
            "vouchers": vouchers, "redemptions": redemptions}


@router.get("/admin/rush/stories")
async def admin_stories(user: AuthUser = Depends(require_admin)):
    """Every story sent, newest first, with the member's name and college."""
    def load():
        try:
            rows = supabase.from_(STORIES).select("*").order("submitted_at", desc=True).execute().data or []
        except Exception:
            return None
        people = {}
        emails = [r["email"] for r in rows]
        for i in range(0, len(emails), 200):
            for p in (supabase.from_(WAITLIST).select("email, name, college").in_("email", emails[i:i + 200])
                      .execute().data or []):
                people[p["email"].lower()] = p
        return [{**r, "name": people.get(r["email"], {}).get("name"),
                 "college": people.get(r["email"], {}).get("college")} for r in rows]
    stories = await asyncio.to_thread(load)
    return {"ready": stories is not None, "stories": stories or [], "tag": RUSH.STORY_TAG,
            "closes_at": RUSH.CLOSES.isoformat(), "points": RUSH.POINTS_EACH}


@router.post("/admin/rush/stories/decide")
async def decide_story(body: StoryDecideRequest, user: AuthUser = Depends(require_admin)):
    email = body.email.strip().lower()
    rows = await asyncio.to_thread(lambda: supabase.from_(STORIES).select("*").eq("email", email).limit(1).execute().data or [])
    if not rows:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No story from this person.")
    story = rows[0]
    now = days_api._now().isoformat()

    def set_status(state: str, reason=None):
        supabase.from_(STORIES).update({"status": state, "reason": reason, "decided_at": None if state == "waiting" else now,
                                        "decided_by": None if state == "waiting" else user.email}).eq("email", email).execute()

    def points_row():
        return (supabase.from_(POINTS).select("id").eq("email", email).eq("kind", RUSH.STORY_KIND)
                .eq("ref", RUSH.STORY_REF).execute().data or [])

    if body.decision == "undo":
        # Back to waiting. Undoing an approval takes the 10 points back, unless
        # they've been spent on a voucher.
        if story["status"] == "approved":
            left = await asyncio.to_thread(lambda: _summary(email)["points"])
            if left < RUSH.POINTS_EACH:
                raise HTTPException(status.HTTP_409_CONFLICT, "These points were already spent on a voucher, so the approval can't be undone.")
            await asyncio.to_thread(lambda: supabase.from_(POINTS).delete().eq("email", email)
                                    .eq("kind", RUSH.STORY_KIND).eq("ref", RUSH.STORY_REF).execute())
        await asyncio.to_thread(set_status, "waiting")
        return {"ok": True, "status": "waiting"}

    if story["status"] != "waiting":
        raise HTTPException(status.HTTP_409_CONFLICT, "This story has already been decided.")
    if body.decision == "reject":
        reason = (body.reason or "").strip()
        if not reason:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Give a reason for rejecting (the member sees it).")
        await asyncio.to_thread(set_status, "rejected", reason)
        await asyncio.to_thread(_tell, email, f"We couldn't find your WinterArc story: {reason} "
                                f"You can post it again and resend it until {RUSH.CLOSES_TEXT}.")
        return {"ok": True, "status": "rejected"}

    # Approve: +10 Rush points (a 0-point leaderboard row), once per person
    member = await asyncio.to_thread(days_api._member, email)
    if member and member.get("disqualified_at"):
        raise HTTPException(status.HTTP_409_CONFLICT, "This person is disqualified.")
    if not await asyncio.to_thread(points_row):
        def write():
            supabase.from_(POINTS).insert([{
                "email": email, "kind": RUSH.STORY_KIND, "points": 0, "week_no": R.week_at(days_api._now()),
                "day_no": None, "reason": f"Instagram story (@{story['ig_handle']})", "created_by": user.email,
                "ref": RUSH.STORY_REF, "created_at": now,
            }]).execute()
        try:
            await asyncio.to_thread(write)
        except Exception:
            raise HTTPException(status.HTTP_409_CONFLICT, "This story has already been approved.")
    await asyncio.to_thread(set_status, "approved")
    await asyncio.to_thread(_tell, email, f"Your WinterArc story is checked: +{RUSH.POINTS_EACH} Rush points. Thanks for sharing!")
    return {"ok": True, "status": "approved"}


def _tell(email: str, text: str):
    try:
        notification_service.send(email, text, "/winterarc/challenge")
    except Exception as exc:  # the decision stands either way
        print(f"[ERROR] Rush story notification to {email} failed: {exc}")

