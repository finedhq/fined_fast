-- ==========================================================
-- Migration 024: a referred friend counts after ANY ONE day (2026-12-09)
--
-- Decided 2026-12-09: in both referral contests a friend counts toward the
-- referrer once the FRIEND has finished any one day of the challenge (every
-- question of that day). Was 3 days (015/018).
--   - nov contest: friend joined with the link by 12 Dec, and finished any
--     one day by the end of 12 Dec (IST). Results 13 Dec.
--   - dec contest: friend joined with the link 1-30 Dec, and finished any
--     one day by the end of 30 Dec (IST).
-- The +10 referral points no longer have a cap of 20 (backend only).
--
-- The nov contest also moves from 10 Dec to 12 Dec (results 13 Dec).
--
-- Recreates winterarc_referral_contests from 018 with the day rule and nov date
-- changed: `reached_at` is now when the last counted friend finished their
-- first day. Same columns. Safe to re-run. Needs 008-018.
-- Run order: PRACTICE database first; live only when the owner says so,
-- and BEFORE the backend that uses it is deployed.
-- ==========================================================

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
