-- ==========================================================
-- Migration 025: Referral Rush, a voucher referral sprint (2026-12-09)
--
-- Owner's rules (2026-12-09):
--   - Runs 9 Dec 09:00 IST to 12 Dec 23:59:59 IST.
--   - A friend counts when they JOIN WinterArc with someone's link inside the
--     window AND finish any one day (every question) inside the window, and an
--     admin approves it (the check itself can happen any time).
--   - Each approved friend gives the referrer 10 Rush points. These are NOT
--     leaderboard points: the row in winterarc_points has kind
--     'voucher_referral' and points 0, so every board ignores it.
--   - Friends who join inside the window count in NO other referral contest
--     (neither 'nov' nor 'dec'); the contest view below leaves them out.
--   - Vouchers: Aguafuel 200 points, Imagicaa 400 points. Each person can
--     redeem each voucher once; redeeming takes the cost off their Rush
--     points. Redeeming stays open after 12 Dec while stock lasts.
--   - Stock is never shown on the site: 10 Aguafuel, 3 Imagicaa.
--
-- 1. winterarc_points kind 'voucher_referral' (0 points; the ref is the same
--    'referral:<friend>' key as a normal referral, so a friend is decided once).
-- 2. winterarc_vouchers: each voucher, its cost, the text the winner sees and
--    the stock left.
-- 3. winterarc_voucher_redemptions: one row per person per voucher.
-- 4. winterarc_redeem_voucher(email, voucher): checks stock, the one-per-
--    person rule and the person's Rush points, then takes one from stock,
--    saves the redemption and adds a winterarc_rewards row (so it shows on
--    /winterarc/rewards and the admin Rewards list), all in one transaction.
--    Returns 'ok', 'no_voucher', 'already', 'sold_out' or 'short'.
-- 5. winterarc_referral_contests (from 024) recreated without window friends.
-- 6. Rush friends already approved the old way (+10 leaderboard points) are
--    moved to Rush points. Preview query in section 6.
--
-- Only the backend's service role reads or calls any of this.
-- Additive (plus the view and the kind check). Safe to re-run: the stock is
-- only set when a voucher row is first made. Needs 008-024.
-- Run order: PRACTICE database first; live only when the owner says so,
-- and BEFORE the backend that uses it is deployed.
-- ==========================================================

BEGIN;

-- 1. A new kind of points row --------------------------------------------------
ALTER TABLE public.winterarc_points DROP CONSTRAINT IF EXISTS winterarc_points_kind_check;
ALTER TABLE public.winterarc_points ADD CONSTRAINT winterarc_points_kind_check
    CHECK (kind IN ('streak_bonus', 'referral', 'referral_rejected', 'admin_grant', 'reversal',
                    'reset_used', 'reset_earned', 'action_done', 'content_bonus', 'day_open',
                    'voucher_referral'));

-- 2. Vouchers -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.winterarc_vouchers (
    key        text PRIMARY KEY,
    name       text NOT NULL,
    prize      text NOT NULL,           -- shown to the winner on /winterarc/rewards
    cost       integer NOT NULL CHECK (cost > 0),
    stock      integer NOT NULL CHECK (stock >= 0),
    sort       smallint NOT NULL DEFAULT 0
);

INSERT INTO public.winterarc_vouchers (key, name, prize, cost, stock, sort) VALUES
    ('aguafuel', 'Aguafuel', 'Referral Rush: Aguafuel voucher for 2 bottles (worth Rs 250)', 200, 10, 1),
    ('imagicaa', 'Imagicaa', 'Referral Rush: Imagicaa, 2 passes (worth Rs 3,000 each)', 400, 3, 2)
ON CONFLICT (key) DO NOTHING;

ALTER TABLE public.winterarc_vouchers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_vouchers FROM anon, authenticated;

-- 3. Redemptions ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.winterarc_voucher_redemptions (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email      text NOT NULL,
    voucher    text NOT NULL REFERENCES public.winterarc_vouchers (key),
    cost       integer NOT NULL,
    reward_id  uuid,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS winterarc_voucher_redemptions_person_key
    ON public.winterarc_voucher_redemptions (lower(email), voucher);

ALTER TABLE public.winterarc_voucher_redemptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_voucher_redemptions FROM anon, authenticated;

-- 4. Redeeming ----------------------------------------------------------------------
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
        WHERE lower(email) = me AND kind = 'voucher_referral';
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

-- 5. Referral contests without the Rush friends (024, plus one line) --------------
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
      -- Referral Rush friends (joined 9 Dec 09:00 - 12 Dec 23:59:59 IST) count only there
      AND NOT (w.created_at >= timestamptz '2026-12-09 09:00:00+05:30'
               AND w.created_at <= timestamptz '2026-12-12 23:59:59.999+05:30')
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

-- 6. Approvals made before this shipped ------------------------------------------
-- The Rush started (9 Dec 09:00 IST) before this code was live, so some Rush
-- friends were approved the old way: +10 leaderboard points (kind 'referral').
-- Turn each of those into a Rush approval: kind 'voucher_referral', 0
-- leaderboard points, so it counts as +10 Rush points instead. The referrer's
-- leaderboard total drops by 10 for each one.
-- Safe to re-run; run it again after the new backend is deployed, to catch any
-- approved on the old admin page in between.
--
-- To see which rows this changes BEFORE running the migration:
--   SELECT p.email AS referrer, p.ref, p.points, p.created_at, w.name AS friend, w.created_at AS friend_joined
--   FROM public.winterarc_points p
--   JOIN public.winterarc_waitlist w
--     ON p.ref = 'referral:' || coalesce(w.email_canonical, lower(w.email))
--   WHERE p.kind = 'referral'
--     AND w.created_at >= timestamptz '2026-12-09 09:00:00+05:30'
--     AND w.created_at <= timestamptz '2026-12-12 23:59:59.999+05:30'
--   ORDER BY p.created_at;
--
-- Until the new backend is live, the old admin page shows a moved referral as
-- "Ready to check" again; approving it there adds a second +10 'referral' row.
-- Such a second row is removed here (the friend is already a Rush approval).
DELETE FROM public.winterarc_points p
USING public.winterarc_points q
WHERE p.kind = 'referral'
  AND q.kind = 'voucher_referral'
  AND q.ref = p.ref
  AND lower(q.email) = lower(p.email);

UPDATE public.winterarc_points p
SET kind = 'voucher_referral',
    points = 0,
    reason = coalesce(p.reason, '') || ' [moved to Referral Rush]'
FROM public.winterarc_waitlist w
WHERE p.kind = 'referral'
  AND p.ref = 'referral:' || coalesce(w.email_canonical, lower(w.email))
  AND w.created_at >= timestamptz '2026-12-09 09:00:00+05:30'
  AND w.created_at <= timestamptz '2026-12-12 23:59:59.999+05:30';

COMMIT;
