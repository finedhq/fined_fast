# How a learner appears on the public site leaderboard (2026-11-30).
# Order: name saved on the account ("Anish P."), else the name they typed when
# joining WinterArc, else their @username, else "Learner #4821". Never anything
# taken from the email address.
import hashlib

from app.integrations.supabase_client import supabase


def short_name(full: str) -> str:
    """'Anish Pujari' -> 'Anish P.', 'Riya' -> 'Riya', '' -> ''."""
    parts = (full or "").split()
    if not parts:
        return ""
    first = parts[0][:20]
    return f"{first} {parts[-1][0].upper()}." if len(parts) > 1 else first


def learner_number(email: str) -> int:
    """A steady 4-digit number for someone with no name (same on every visit).
    Two people can share one; it's only a label."""
    digest = hashlib.sha256((email or "").strip().lower().encode()).hexdigest()
    return int(digest, 16) % 9000 + 1000


def own_name(u: dict, wa_name: str = "") -> str:
    """The person's chosen name, or '' when they haven't given one anywhere."""
    return (short_name(u.get("full_name"))
            or short_name(wa_name)
            or (f"@{u['username']}" if u.get("username") else ""))


def public_name(u: dict, wa_name: str = "") -> str:
    return own_name(u, wa_name) or f"Learner #{learner_number(u.get('email'))}"


def winterarc_names() -> dict:
    """canonical email -> name typed when joining WinterArc ('' if they left it
    blank). Empty if the table can't be read; the board still works."""
    from app.routes.winterarc import canonical_email  # lazy: avoids an import loop
    try:
        res = supabase.from_("winterarc_waitlist").select("email, name").execute()
    except Exception as e:
        print(f"Notice: WinterArc names for the leaderboard: {e}")
        return {}
    return {canonical_email(r.get("email")): (r.get("name") or "").strip() for r in (res.data or [])}


def winterarc_member(email: str):
    """The person's WinterArc row ({'name': ...}) or None if they haven't joined
    (or the table can't be read)."""
    from app.routes.winterarc import canonical_email
    try:
        res = (supabase.from_("winterarc_waitlist").select("name")
               .eq("email_canonical", canonical_email(email)).limit(1).execute())
    except Exception as e:
        print(f"Notice: WinterArc membership for the profile: {e}")
        return None
    return res.data[0] if res and res.data else None
