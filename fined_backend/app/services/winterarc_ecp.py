# E-Cell RBU Community Program (ECP) perks for WinterArc (agreed 2026-11-29,
# "WinterArc x ECP" proposal to E-Cell RBU).
#
# Who is an ECP member: anyone on the WinterArc list who picked "E Cell, RBU"
# for "How did you hear about WinterArc?" (heard_from = 'ecell_rbu'), and isn't
# disqualified. An admin can also mark someone as ECP after checking E-Cell's
# member list (they picked something else, or joined before the option existed).
# Perks are checked against that list by hand before anything is paid out.
#
# No new tables or views. The ECP boards are the normal boards (day, week,
# final), cut down to ECP members and ranked among themselves with the same
# order and ties. The ECP referral prize is the 'nov' referral contest (friend
# joins with the link by 12 Dec and finishes any one day by the end of 12 Dec,
# migration 018), cut down to ECP referrers.
#
# Partner clubs (2026-11-30): FCC, VJTI gets exactly the same perks as E-Cell
# RBU (owner's call). Each partner is one "How did you hear" answer; its
# members, boards and referral prize work the same way, each ranked among
# that partner's members only.

ECP = "ecell_rbu"
ECP_LABEL = "E Cell, RBU"
PARTNERS = {
    # key (= heard_from): label on the join form, name on the boards
    "ecell_rbu": {"label": "E Cell, RBU", "name": "E-Cell RBU"},
    "fcc_vjti": {"label": "FCC, VJTI", "name": "FCC VJTI"},
}
ALIASES = {"ecp": "ecell_rbu"}  # older links and clients say board=ecp
REFERRAL_CONTEST = "nov"      # closes 12 Dec 2026, 11:59 pm IST
REFERRAL_PRIZE = "₹500"
REFERRAL_MIN = 1              # the proposal names no minimum: most friends wins
WAITLIST = "winterarc_waitlist"
CONTESTS = "winterarc_referral_contests"
CHUNK = 100                   # emails or codes per `in` filter, to keep URLs short


def partner_key(value):
    """A partner key from a board/partner name ('ecp' means E-Cell RBU), or None."""
    key = ALIASES.get(value, value)
    return key if key in PARTNERS else None


def partner_name(key) -> str:
    return PARTNERS.get(key, {}).get("name", "")


def members(sb, partner: str = ECP) -> list:
    """Every member of this partner club (not disqualified)."""
    rows = (sb.from_(WAITLIST).select("id, email, name, college, referral_code, disqualified_at")
            .eq("heard_from", partner).execute().data or [])
    return [r for r in rows if not r.get("disqualified_at")]


def emails(people: list) -> list:
    return sorted({(p.get("email") or "").strip().lower() for p in people if p.get("email")})


def _chunks(values: list):
    for i in range(0, len(values), CHUNK):
        yield values[i:i + CHUNK]


def board_rows(sb, view: str, cols: str, member_emails: list, **eq) -> list:
    """A board's rows for these people only (any order)."""
    out = []
    for part in _chunks(member_emails):
        q = sb.from_(view).select(cols).in_("email", part)
        for col, val in eq.items():
            q = q.eq(col, val)
        out += q.execute().data or []
    return out


def rerank(rows: list) -> list:
    """Rows from one board, ranked among themselves. Keeps the board's order
    and its ties: your ECP rank is 1 + the ECP members ranked above you."""
    rows = sorted(rows, key=lambda r: (r["rank"], str(r.get("reached_at") or "~")))
    return [{**r, "board_rank": r["rank"], "rank": 1 + sum(1 for x in rows if x["rank"] < r["rank"])} for r in rows]


def referral_rows(sb, people: list, contest: str = REFERRAL_CONTEST) -> list:
    """The referral contest's rows for ECP referrers, ranked among them, each
    marked eligible (at least REFERRAL_MIN counted friends) and the leader."""
    codes = sorted({p["referral_code"] for p in people if p.get("referral_code")})
    rows = []
    for part in _chunks(codes):
        rows += (sb.from_(CONTESTS).select("code, referrer_name, referrals, reached_at, rank, joined")
                 .eq("contest", contest).in_("code", part).execute().data or [])
    rows = rerank(rows)
    leader = next((r["code"] for r in rows if (r.get("referrals") or 0) >= REFERRAL_MIN), None)
    return [{**r, "eligible": (r.get("referrals") or 0) >= REFERRAL_MIN, "leading": r["code"] == leader} for r in rows]


def short_name(name) -> str:
    """First name + last initial, as on the WinterArc boards."""
    parts = (name or "").split()
    if not parts:
        return "WinterArc player"
    return parts[0] if len(parts) == 1 else f"{parts[0]} {parts[-1][0].upper()}."
