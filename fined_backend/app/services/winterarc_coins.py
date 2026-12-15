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
STORE_NAME = "FinCoins Store"  # not "FinEd Rewards": /rewards is the FinStars page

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

# Redeeming arrives in Drop 2 (a later migration + deploy). Until then the
# store only shows prices and how far away each reward is.
REDEEM_OPEN = False


def phase2(now: datetime) -> bool:
    return now >= PHASE2_STARTS


def phase1_frozen(now: datetime) -> bool:
    return now >= PHASE1_FROZEN


def store_week(now: datetime) -> Optional[int]:
    for week, start, end in STORE_WEEKS:
        if start <= now < end:
            return week
    return None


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
