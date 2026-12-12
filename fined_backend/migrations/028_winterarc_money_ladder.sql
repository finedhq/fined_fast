-- ==========================================================
-- Migration 028: Money Ladder game codes + Referral Rush to 13 Dec (2026-12-11, end moved to 13 Dec on 2026-12-12)
--
-- Owner's rules (2026-12-11, for E-Summit IIT Bombay on 12 Dec):
--   - The Money Ladder (myfined.com/play) is a 5-level game played without
--     signing in. Clearing levels banks 20/40/60/80/100 points. Its answers are
--     checked in the browser (owner's call), and the end screen shows a code
--     with the score in it, e.g. ES60-K7QM.
--   - A WinterArc member sends that code once; the score becomes Rush points
--     (they count towards the Aguafuel and Imagicaa vouchers like friends do).
--     One game per account, and each code can be claimed once.
--   - Referral Rush now ends 13 Dec 23:59:59 IST instead of 12 Dec. The
--     backend holds the window (services/winterarc_rush.py); the database only
--     needs the contest view below to match.
--
-- 1. winterarc_game_claims: one row per person (email is the key), the code
--    (unique) and its score.
-- 2. winterarc_redeem_voucher(): earned = 10 per Rush approval (025 + 026)
--    plus the claimed game score.
-- 3. winterarc_referral_contests (025's view): friends who join on 13 Dec are
--    Rush friends too, so they count in no other referral contest. Only the
--    Rush end date changes ('nov' still closes 12 Dec).
--
-- Only the backend's service role reads or calls any of this.
-- Additive (plus the function and the view). Safe to re-run. Needs 025 + 026.
-- Run order: PRACTICE database first; live only when the owner says so,
-- and BEFORE the backend that uses it is deployed.
-- ==========================================================

BEGIN;

-- 1. Game claims ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.winterarc_game_claims (
    email      text PRIMARY KEY,                 -- lower-case account email
    code       text NOT NULL UNIQUE,             -- e.g. ES60-K7QM
    score      integer NOT NULL CHECK (score IN (20, 40, 60, 80, 100)),
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.winterarc_game_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_game_claims FROM anon, authenticated;

-- 2. Redeeming counts the game score too (026's function, three lines added) ----
CREATE OR REPLACE FUNCTION public.winterarc_redeem_voucher(p_email text, p_voucher text)
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    v       public.winterarc_vouchers%ROWTYPE;
    me      text := lower(trim(p_email));
    earned  integer;
    spent   integer;
    reward  uuid;
BEGIN
    -- One redemption of this voucher at a time (so the last one goes to one person)
    SELECT * INTO v FROM public.winterarc_vouchers WHERE key = p_voucher FOR UPDATE;
    IF NOT FOUND THEN
        RETURN 'no_voucher';
    END IF;
    -- And one redemption per person at a time (so points can't be spent twice)
    PERFORM pg_advisory_xact_lock(hashtext('winterarc_voucher:' || me));

    IF EXISTS (SELECT 1 FROM public.winterarc_voucher_redemptions
               WHERE lower(email) = me AND voucher = p_voucher) THEN
        RETURN 'already';
    END IF;
    IF v.stock <= 0 THEN
        RETURN 'sold_out';
    END IF;

    SELECT 10 * count(*) INTO earned FROM public.winterarc_points
        WHERE lower(email) = me AND kind IN ('voucher_referral', 'voucher_story');
    -- plus a Money Ladder score, if they claimed one (this migration)
    earned := earned + coalesce((SELECT sum(score) FROM public.winterarc_game_claims
                                 WHERE lower(email) = me), 0);
    SELECT coalesce(sum(cost), 0) INTO spent FROM public.winterarc_voucher_redemptions
        WHERE lower(email) = me;
    IF earned - spent < v.cost THEN
        RETURN 'short';
    END IF;

    UPDATE public.winterarc_vouchers SET stock = stock - 1 WHERE key = p_voucher;
    INSERT INTO public.winterarc_rewards (email, prize, note, created_by)
        VALUES (me, v.prize, 'Redeemed with your Rush points. The FinEd team will send you the voucher.',
                'referral-rush')
        ON CONFLICT DO NOTHING
        RETURNING id INTO reward;
    INSERT INTO public.winterarc_voucher_redemptions (email, voucher, cost, reward_id)
        VALUES (me, p_voucher, v.cost, reward);
    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.winterarc_redeem_voucher(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.winterarc_redeem_voucher(text, text) TO service_role;

-- 3. Referral contests: the Rush now ends 13 Dec (025's view, one date changed) --
DROP VIEW IF EXISTS public.winterarc_referral_contests;

CREATE VIEW public.winterarc_referral_contests
WITH (security_invoker = true) AS
WITH contests AS (
    -- days_from/days_to: which days count; days_by: when they must be done
    SELECT 'nov'::text AS contest, timestamptz '-infinity' AS opens,
           timestamptz '2026-12-12 23:59:59.999+05:30' AS closes,
           1 AS days_from, 30 AS days_to, timestamptz '2026-12-12 23:59:59.999+05:30' AS days_by
    UNION ALL
    SELECT 'dec', timestamptz '2026-11-30 23:59:59.999+05:30',
           timestamptz '2026-12-30 23:59:59.999+05:30',
           1, 30, timestamptz '2026-12-30 23:59:59.999+05:30'
),
friends AS (
    SELECT c.contest, c.days_from, c.days_to, c.days_by, lower(w.email) AS email,
           w.referred_by_code AS code, greatest(w.created_at, u.created_at) AS joined_at
    FROM public.winterarc_waitlist w
    JOIN public.users u ON lower(u.email) = lower(w.email)
    JOIN contests c ON w.created_at > c.opens AND w.created_at <= c.closes
    WHERE w.referred_by_code IS NOT NULL
      AND w.disqualified_at IS NULL
      AND u.created_at IS NOT NULL AND u.created_at <= c.closes
      -- Referral Rush friends (joined 9 Dec 09:00 - 13 Dec 23:59:59 IST (extended by 028)) count only there
      AND NOT (w.created_at >= timestamptz '2026-12-09 09:00:00+05:30'
               AND w.created_at <= timestamptz '2026-12-13 23:59:59.999+05:30')
),
-- A day is done when all 3 of its questions are finished (QUESTIONS_PER_DAY)
days_done AS (
    SELECT f.contest, f.email, a.day_no, max(a.finished_at) AS done_at
    FROM friends f
    JOIN public.winterarc_answers a ON lower(a.email) = f.email
    WHERE a.finished AND a.finished_at <= f.days_by
      AND a.day_no BETWEEN f.days_from AND f.days_to
    GROUP BY f.contest, f.email, a.day_no
    HAVING count(*) >= 3
),
counted AS (
    -- the moment the friend's first done day was finished
    SELECT contest, email, min(done_at) AS counted_at
    FROM days_done GROUP BY contest, email
),
per AS (
    SELECT f.contest, f.code, count(*) AS joined, count(k.email) AS referrals,
           max(greatest(f.joined_at, k.counted_at)) FILTER (WHERE k.email IS NOT NULL) AS reached_at
    FROM friends f
    LEFT JOIN counted k ON k.contest = f.contest AND k.email = f.email
    GROUP BY f.contest, f.code
)
SELECT
    p.contest,
    p.code,
    r.name AS referrer_name,
    p.referrals,
    p.reached_at,
    rank() OVER (PARTITION BY p.contest ORDER BY p.referrals DESC, p.reached_at ASC NULLS LAST) AS rank,
    p.joined
FROM per p
JOIN public.winterarc_waitlist r ON r.referral_code = p.code AND r.disqualified_at IS NULL;

REVOKE ALL ON public.winterarc_referral_contests FROM anon, authenticated;

COMMIT;
