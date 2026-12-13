-- ==========================================================
-- 027: WinterArc Day 11 trial: points per article / module (2026-12-10)
-- Owner 2026-12-10: a one-day trial on Day 11 (11 Dec) only. Every other day
-- keeps the +3 once a day and "whoever finished first".
--   1. On Day 11 every article pays 3 points and every course module 10, once
--      per person, after a minimum time since they opened it, at most 15
--      content points an hour (all checked by the backend, winterarc_rules.py
--      CONTENT_ITEMS_FROM_DAY / _TO_DAY). The rows are winterarc_points kind
--      'content_bonus' with ref 'article:<slug>' / 'module:<id>', so the unique
--      (email, kind, ref) index from 011 pays each item once. They count on
--      Day 11's board and the weekly and final boards like any points.
--   2. winterarc_content_opens: when each person first opened each item (the
--      start of its minimum time). Only the backend reads or writes it.
--   3. Day 11's board: ties on points and first-try answers go to a draw. The
--      draw is a hash of the person, the day and a secret seed kept in
--      winterarc_secrets: fixed, but nobody outside the backend can work it out.
--      Every other day still goes to whoever finished first, so no past
--      winner changes.
-- The weekly and final boards are not changed. The day view keeps its columns,
-- so CREATE OR REPLACE works. Safe to re-run. Needs 008-026.
-- Run on PRACTICE, then live, BEFORE the backend that uses it is deployed.
-- One transaction: either all of it changes or none of it does.
-- ==========================================================

BEGIN;

-- 1-2. Item openings -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.winterarc_content_opens (
    email     text NOT NULL,                       -- lower-case account email
    kind      text NOT NULL CHECK (kind IN ('article', 'module')),
    ref       text NOT NULL,                       -- article slug / module id
    opened_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (email, kind, ref)
);
ALTER TABLE public.winterarc_content_opens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_content_opens FROM anon, authenticated;

-- 3. The daily draw's secret seed -------------------------------------------------
CREATE TABLE IF NOT EXISTS public.winterarc_secrets (
    key   text PRIMARY KEY,
    value text NOT NULL
);
ALTER TABLE public.winterarc_secrets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_secrets FROM anon, authenticated;
INSERT INTO public.winterarc_secrets (key, value)
VALUES ('day_draw', gen_random_uuid()::text)
ON CONFLICT (key) DO NOTHING;

-- 3. Daily board: a draw breaks the last tie on Day 11 --------------------------
CREATE OR REPLACE VIEW public.winterarc_board_day
WITH (security_invoker = true) AS
WITH members AS (
    SELECT DISTINCT ON (lower(email)) lower(email) AS email, name
    FROM public.winterarc_waitlist
    WHERE disqualified_at IS NULL
    ORDER BY lower(email), created_at
),
per AS (
    SELECT lower(email) AS email, day_no, sum(points) AS points, max(finished_at) AS reached_at,
           count(*) AS questions,
           count(*) FILTER (WHERE is_correct AND tries = 1) AS first_try_right
    FROM public.winterarc_answers
    WHERE finished AND on_time AND points > 0
    GROUP BY lower(email), day_no
),
bonus AS (
    SELECT lower(email) AS email, day_no, sum(points) AS points
    FROM public.winterarc_points
    WHERE kind = 'content_bonus' AND day_no IS NOT NULL
    GROUP BY lower(email), day_no
),
seed AS (
    SELECT coalesce((SELECT value FROM public.winterarc_secrets WHERE key = 'day_draw'), '') AS value
)
SELECT
    p.day_no,
    p.email,
    coalesce(nullif(trim(split_part(trim(m.name), ' ', 1) || ' ' ||
        CASE WHEN split_part(trim(m.name), ' ', 2) <> '' THEN left(split_part(trim(m.name), ' ', 2), 1) || '.' ELSE '' END), ''),
        'WinterArc player') AS display_name,
    p.points + coalesce(b.points, 0) AS points,
    p.questions,
    p.reached_at,
    rank() OVER (PARTITION BY p.day_no ORDER BY p.points + coalesce(b.points, 0) DESC,
                 p.first_try_right DESC,
                 CASE WHEN p.day_no <> 11 THEN p.reached_at END ASC NULLS LAST,
                 md5(p.email || ':' || p.day_no || ':' || s.value) ASC) AS rank,
    p.first_try_right
FROM per p
JOIN members m ON m.email = p.email
CROSS JOIN seed s
LEFT JOIN bonus b ON b.email = p.email AND b.day_no = p.day_no;

REVOKE ALL ON public.winterarc_board_day FROM anon, authenticated;

COMMIT;
