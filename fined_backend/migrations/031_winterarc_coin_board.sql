-- WinterArc Phase 2: the admin FinCoins board (needs migration 030).
--
-- winterarc_coin_board() -> one row per member inbox (canonical email, so
-- alias logins count once) with the same numbers the member's wallet shows,
-- straight from winterarc_coin_balance, richest first. Admin page only
-- (service_role). Read-only and safe to re-run.

BEGIN;

CREATE OR REPLACE FUNCTION public.winterarc_coin_board()
RETURNS TABLE (email text, name text, college text, disqualified boolean,
               earned integer, spent integer, balance integer, pending integer, bonus integer)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    WITH people AS (
        SELECT DISTINCT ON (public.winterarc_canonical(w.email))
               lower(trim(w.email)) AS email, w.name, w.college,
               (w.disqualified_at IS NOT NULL) AS disqualified
        FROM public.winterarc_waitlist w
        ORDER BY public.winterarc_canonical(w.email), w.created_at
    )
    SELECT p.email, p.name, p.college, p.disqualified,
           b.earned, b.spent, b.balance, b.pending, b.bonus
    FROM people p
    CROSS JOIN LATERAL public.winterarc_coin_balance(p.email) b
    ORDER BY b.balance DESC, b.earned DESC, p.email;
$$;

REVOKE ALL ON FUNCTION public.winterarc_coin_board() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.winterarc_coin_board() TO service_role;

COMMIT;
