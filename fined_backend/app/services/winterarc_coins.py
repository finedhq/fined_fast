# WinterArc Phase 2: FinCoins rules (migration 030).
#
# 1 point = 1 FinCoin, same scoring as Phase 1, nothing extra. Coins count from
# PHASE2_STARTS; the balance itself is worked out in the database by
# winterarc_coin_balance(email) so the wallet and the redeem step can never
# disagree. This file only holds the dates and the store maths.
from datetime import datetime, timedelta, timezone
from typing import Optional

IST = timezone(timedelta(hours=5, minutes=30))

NAME = "FinCoins"
STORE_NAME = "FinCoins Store"  # not "FinEd Rewards": /rewards is the course FinCoins page

# A friend who joins with someone's link gets this many coins when our team
# approves the referral (the referrer gets the usual +10 referral points)
WELCOME_KIND = "coin_welcome"
WELCOME_COINS = 10
# The most coins anyone can earn in one IST day (answers, article, referrals,
# welcome), matching winterarc_coin_balance in migration 030
DAILY_CAP = 170

# Coins count from here (answers finished, article bonus, approved referrals)
PHASE2_STARTS = datetime(2026, 12, 16, 0, 0, tzinfo=IST)
# Day 15's on-time window closes here: the Phase 1 final board is frozen into
# winterarc_phase1_final (launch/live/winterarc_phase1_snapshot.sql)
PHASE1_FROZEN = datetime(2026, 12, 16, 12, 0, tzinfo=IST)
# No more coins after the challenge ends; the store stays open a little longer
EARNING_ENDS = datetime(2026, 12, 31, 0, 0, tzinfo=IST)
STORE_CLOSES = datetime(2027, 1, 6, 0, 0, tzinfo=IST)

# Store weeks: stock is released per week, unused stock rolls over
STORE_WEEKS = (
    (1, datetime(2026, 12, 16, tzinfo=IST), datetime(2026, 12, 21, tzinfo=IST)),
    (2, datetime(2026, 12, 21, tzinfo=IST), datetime(2026, 12, 28, tzinfo=IST)),
    (3, datetime(2026, 12, 28, tzinfo=IST), STORE_CLOSES),
)

# Redeeming (Drop 2, migration 032) opens here and runs until the store closes.
# Players were told "Redeeming opens by 18 Dec".
REDEEM_OPENS = datetime(2026, 12, 18, 0, 0, tzinfo=IST)

# The certificate needs at least 60% of WinterArc done (owner, 16 Dec):
# 18 of the 30 days with every question answered
CERT_ITEM = "certificate"
CERT_MIN_DAYS = 18

# What winterarc_redeem_item() returns, as the message a person sees
REDEEM_ERRORS = {
    "closed": (409, "The FinCoins Store isn't open right now."),
    "no_item": (404, "There is no such reward."),
    "not_member": (403, "Join WinterArc to redeem rewards."),
    "disqualified": (403, "Your WinterArc entry was disqualified, so you can't redeem rewards."),
    "no_phone": (409, "Add your mobile number first, so the FinEd team can reach you."),
    "already": (409, "You've already redeemed this reward."),
    "this_week": (409, "You've already taken ₹50 cash this week."),
    "sold_out": (409, "This reward is all gone for now."),
    "short": (409, "You don't have enough FinCoins for this reward yet."),
}


def redeem_open(now: datetime) -> bool:
    return REDEEM_OPENS <= now < STORE_CLOSES


def cert_days_left(days_done: int) -> int:
    return max(CERT_MIN_DAYS - days_done, 0)


def phase2(now: datetime) -> bool:
    return now >= PHASE2_STARTS


def phase1_frozen(now: datetime) -> bool:
    return now >= PHASE1_FROZEN


def store_week(now: datetime) -> Optional[int]:
    for week, start, end in STORE_WEEKS:
        if start <= now < end:
            return week
    return None


def stock_left(item: str, week: Optional[int], stock: list, redemptions: list) -> Optional[int]:
    """Units of a limited item still there this store week: the stock of this
    week and every earlier one (unused stock rolls over) minus everything
    redeemed so far. Same sum as winterarc_redeem_item."""
    if week is None:
        return 0
    have = sum(int(s.get("stock") or 0) for s in stock if s["item"] == item and int(s["week_no"]) <= week)
    used = sum(1 for r in redemptions if r["item"] == item and int(r["week_no"]) <= week)
    return max(have - used, 0)


def item_states(balance: int, items: list) -> list:
    """Each active store item with how many coins are still needed (0 = can
    afford it), cheapest first."""
    out = []
    for it in sorted(items, key=lambda i: (i.get("cost") or 0, i.get("sort") or 0)):
        if it.get("active") is False:
            continue
        cost = int(it.get("cost") or 0)
        out.append({
            "key": it["key"],
            "name": it["name"],
            "cost": cost,
            "per_person": it.get("per_person") or "once",
            "limited": bool(it.get("limited")),
            "to_go": max(cost - balance, 0),
            "progress": min(balance, cost),
        })
    return out


def next_reward(states: list) -> Optional[dict]:
    """The cheapest reward not yet affordable (what the progress bar aims at)."""
    for s in states:
        if s["to_go"] > 0:
            return s
    return None
