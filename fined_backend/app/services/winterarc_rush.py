# Referral Rush (migration 025): a voucher referral sprint, owner's rules 2026-12-09.
#
#   - Runs 9 Dec 09:00 IST to 13 Dec 23:59:59 IST (extended from 12 Dec by
#     the owner on 2026-12-11 for E-Summit IIT Bombay; end set to 13 Dec on 2026-12-12).
#   - A friend counts when they JOIN WinterArc with the referrer's link inside
#     the window AND finish any one day inside the window, once an admin
#     approves it (the check itself can be any time).
#   - Each approved friend: +10 Rush points. Not leaderboard points (the row
#     is kind 'voucher_referral' with points 0), and Rush friends count in no
#     other referral contest.
#   - Vouchers cost Rush points; each person can redeem each voucher once,
#     while stock lasts. Stock is never sent to the browser.
import re
from datetime import datetime
from typing import Optional

OPENS = datetime.fromisoformat("2026-12-09T09:00:00+05:30")
CLOSES = datetime.fromisoformat("2026-12-13T23:59:59.999+05:30")
CLOSES_TEXT = "13 Dec, 11:59 PM"
POINTS_EACH = 10
KIND = "voucher_referral"

# Story bonus (migration 026, owner 2026-12-10): post one of our ready-made
# Instagram stories tagging @fined.personalfinance during the Rush, tell us
# your handle, and once an admin has seen the tag: +10 Rush points. Once per
# person. The approval is a 0-point points row (kind 'voucher_story', ref
# 'story'), counted like one approved friend.
STORY_KIND = "voucher_story"
STORY_REF = "story"
STORY_TAG = "@fined.personalfinance"
# "own": they made their own story (owner 2026-12-10); it still needs the link
# sticker and the tag.
STORY_CARDS = ("days", "winner", "prize", "own")
_HANDLE = re.compile(r"^[a-z0-9._]{1,30}$")

# Money Ladder (migration 028, owner 2026-12-11): the E-Summit game at /play.
# It runs in the browser with no sign-in and checks its own answers (the
# owner's call), then shows a code like "ES60-K7QM": the score and a check
# letter (frontend pages/Play/gameCode.js makes it the same way). A member
# sends it once (POST /winterarc/rush/game) and the score becomes Rush
# points. One game per account, each code once, only while the Rush is open.
# The check stops typos and guessing, not someone who reads the site's code.
GAME_SCORES = (20, 40, 60, 80, 100)
_GAME_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
_GAME_SALT = "fined-esummit-ladder"
_GAME_CODE = re.compile(r"^ES(\d{2,3})([A-Z0-9]{4})$")


def _game_check(body: str) -> str:
    h = 7
    for ch in body + _GAME_SALT:
        h = (h * 31 + ord(ch)) % 1000003
    return _GAME_ALPHA[h % len(_GAME_ALPHA)]


def clean_game_code(raw: str) -> Optional[str]:
    """'es 60 - k7qm' -> 'ES60-K7QM', or None when it can't be a code."""
    s = re.sub(r"[^A-Z0-9]", "", (raw or "").upper())
    m = _GAME_CODE.match(s)
    return f"ES{m.group(1)}-{m.group(2)}" if m else None


def parse_game_code(raw: str) -> Optional[tuple]:
    """(clean code, score) for a real Money Ladder code, else None."""
    code = clean_game_code(raw)
    if not code:
        return None
    score = int(code[2:code.index("-")])
    if score not in GAME_SCORES or _game_check(code[:-1]) != code[-1]:
        return None
    return code, score


# What people see (the stock and the database's own prize text stay server-side)
VOUCHERS = (
    {"key": "aguafuel", "name": "Aguafuel", "cost": 200,
     "offer": "Voucher for 2 bottles", "worth": "worth ₹250"},
    {"key": "imagicaa", "name": "Imagicaa", "cost": 400,
     "offer": "2 passes", "worth": "worth ₹3,000 each"},
)
VOUCHER_KEYS = {v["key"] for v in VOUCHERS}

# What winterarc_redeem_voucher() returns, as the message a person sees
REDEEM_ERRORS = {
    "no_voucher": (404, "There is no such voucher."),
    "already": (409, "You've already redeemed this voucher."),
    "sold_out": (409, "All of these vouchers have been claimed."),
    "short": (409, "You don't have enough Rush points for this voucher yet."),
}


def _when(value) -> Optional[datetime]:
    if not value:
        return None
    return value if isinstance(value, datetime) else datetime.fromisoformat(value)


def joined_in_window(created_at) -> bool:
    """This person joined WinterArc during Referral Rush."""
    t = _when(created_at)
    return bool(t) and OPENS <= t <= CLOSES


def is_open(now: datetime) -> bool:
    return OPENS <= now <= CLOSES


def balance(approved: int, redemptions: list, bonus: int = 0) -> int:
    """Rush points left: 10 per approval, plus `bonus` (a Money Ladder score),
    minus what was spent."""
    return approved * POINTS_EACH + bonus - sum(r.get("cost") or 0 for r in redemptions)


def voucher_states(approved: int, redemptions: list, sold_out: set, bonus: int = 0) -> list:
    """Each voucher for one person: how far their points go towards it, and
    whether it's 'redeemed', 'ready', 'locked' or 'sold_out'. The bar fills
    from the points they have now (spent points no longer count)."""
    have = balance(approved, redemptions, bonus)
    mine = {r["voucher"] for r in redemptions}
    out = []
    for v in VOUCHERS:
        if v["key"] in mine:
            state = "redeemed"
        elif v["key"] in sold_out:
            state = "sold_out"
        elif have >= v["cost"]:
            state = "ready"
        else:
            state = "locked"
        out.append({**v, "state": state, "progress": min(have, v["cost"])})
    return out


def friend_counts(friends: list, decided: dict) -> dict:
    """My Rush friends: joined in the window, approved, rejected, and those
    still waiting (for a finished day or for the check). `decided` maps a
    friend's ref ('referral:<canonical email>') to its points-row kind."""
    approved = rejected = 0
    for f in friends:
        kind = decided.get(f["ref"])
        if kind == KIND:
            approved += 1
        elif kind == "referral_rejected":
            rejected += 1
    return {"joined": len(friends), "approved": approved, "rejected": rejected,
            "waiting": len(friends) - approved - rejected}


def clean_handle(raw: str) -> Optional[str]:
    """An Instagram handle as typed ('@Name.x', a profile link) -> 'name.x',
    or None when it can't be one (letters, numbers, dots, underscores; 30 max)."""
    h = (raw or "").strip()
    m = re.search(r"instagram\.com/([^/?#\s]+)", h, re.I)
    if m:
        h = m.group(1)
    h = h.lstrip("@").strip().lower()
    return h if _HANDLE.match(h) and not h.startswith(".") and not h.endswith(".") else None


def story_state(row: Optional[dict]) -> Optional[dict]:
    """What the member sees about their story: None when they haven't sent one."""
    if not row:
        return None
    return {"status": row.get("status"), "handle": row.get("ig_handle"), "card": row.get("card"),
            "reason": row.get("reason") if row.get("status") == "rejected" else None}

