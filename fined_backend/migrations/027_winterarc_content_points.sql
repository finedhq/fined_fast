-- ==========================================================
-- 027: WinterArc points per article / module, and fairer boards (2026-12-10)
-- Owner 2026-12-10, from Day 11 (11 Dec, midnight IST):
--   1. Every article pays 3 points and every course module 10, once per
--      person, after a minimum time since they opened it, at most 15 content
--      points an hour (all checked by the backend, winterarc_rules.py). The
--      rows are winterarc_points kind 'content_bonus' with ref
--      'article:<slug>' / 'module:<id>', so the unique (email, kind, ref)
--      index from 011 pays each item once. Days 1-10 keep their 'content:<day>'
--      rows as they are.
--   2. winterarc_content_opens: when each person first opened each item (the
--      start of its minimum time). Only the backend reads or writes it.
--   3. Daily board: ties on points and first-try answers go to a draw from
--      Day 11 (Days 1-10 keep "whoever finished first", so their winners stay).
--      The draw is a hash of the person, the day and a secret seed kept in
--      winterarc_secrets: fixed, but nobody outside the backend can work it out.
--   4. Weekly (from week 2, which holds Day 11) and final boards rank by days
--      finished on time first, then points, then the old tie-breaks, so a
--      big reader can't pass someone who has done every day on time.
-- Every view keeps its columns as they were, so CREATE OR REPLACE works.
-- Safe to re-run. Needs 008-026.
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

-- 4. Weekly board: on-time days first from week 2 --------------------------------
CREATE OR REPLACE VIEW public.winterarc_board_week
WITH (security_invoker = true) AS
WITH members AS (
    SELECT DISTINCT ON (lower(email)) lower(email) AS email, name
    FROM public.winterarc_waitlist
    WHERE disqualified_at IS NULL
    ORDER BY lower(email), created_at
),
entries AS (
    SELECT lower(email) AS email, week_no, points, finished_at AS at
    FROM public.winterarc_answers WHERE finished AND points <> 0
    UNION ALL
    SELECT lower(email), week_no, points, created_at
    FROM public.winterarc_points WHERE points <> 0
),
q AS (
    SELECT module_id, count(*) AS questions FROM public.cards WHERE card_template = 'quiz' GROUP BY module_id
),
days AS (
    SELECT lower(a.email) AS email, min(a.week_no) AS week_no
    FROM public.winterarc_answers a JOIN q ON q.module_id = a.module_id
    GROUP BY lower(a.email), a.day_no, q.questions
    HAVING count(*) FILTER (WHERE a.on_time) = q.questions
),
on_time AS (
    SELECT email, week_no, count(*) AS days FROM days GROUP BY email, week_no
),
answered AS (
    SELECT lower(email) AS email, week_no,
           sum(points) AS question_points,
           count(*) FILTER (WHERE is_correct AND tries = 1) AS first_try_right
    FROM public.winterarc_answers
    WHERE finished
    GROUP BY lower(email), week_no
),
totals AS (
    SELECT e.email, e.week_no, sum(e.points) AS points, max(e.at) AS reached_at
    FROM entries e GROUP BY e.email, e.week_no
)
SELECT
    t.week_no,
    t.email,
    coalesce(nullif(trim(split_part(trim(m.name), ' ', 1) || ' ' ||
        CASE WHEN split_part(trim(m.name), ' ', 2) <> '' THEN left(split_part(trim(m.name), ' ', 2), 1) || '.' ELSE '' END), ''),
        'WinterArc player') AS display_name,
    t.points,
    coalesce(o.days, 0) AS on_time_days,
    t.reached_at,
    rank() OVER (PARTITION BY t.week_no ORDER BY
                 CASE WHEN t.week_no >= 2 THEN coalesce(o.days, 0) ELSE 0 END DESC,
                 t.points DESC, coalesce(a.question_points, 0) DESC,
                 coalesce(a.first_try_right, 0) DESC, coalesce(o.days, 0) DESC, t.reached_at ASC) AS rank,
    coalesce(a.question_points, 0) AS question_points,
    coalesce(a.first_try_right, 0) AS first_try_right
FROM totals t
JOIN members m ON m.email = t.email
LEFT JOIN on_time o ON o.email = t.email AND o.week_no = t.week_no
LEFT JOIN answered a ON a.email = t.email AND a.week_no = t.week_no;

-- 4. Final board: on-time days first ---------------------------------------------
CREATE OR REPLACE VIEW public.winterarc_board_final
WITH (security_invoker = true) AS
WITH per AS (
    SELECT email, display_name, sum(points) AS points, sum(on_time_days) AS on_time_days,
           max(reached_at) AS reached_at,
           sum(question_points) AS question_points, sum(first_try_right) AS first_try_right
    FROM public.winterarc_board_week
    GROUP BY email, display_name
)
SELECT
    email, display_name, points, on_time_days, reached_at,
    rank() OVER (ORDER BY on_time_days DESC, points DESC, question_points DESC, first_try_right DESC,
                 reached_at ASC) AS rank,
    question_points, first_try_right
FROM per;

-- 3. Daily board: a draw breaks the last tie from Day 11 -------------------------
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
                 CASE WHEN p.day_no < 11 THEN p.reached_at END ASC NULLS LAST,
                 md5(p.email || ':' || p.day_no || ':' || s.value) ASC) AS rank,
    p.first_try_right
FROM per p
JOIN members m ON m.email = p.email
CROSS JOIN seed s
LEFT JOIN bonus b ON b.email = p.email AND b.day_no = p.day_no;

REVOKE ALL ON public.winterarc_board_week FROM anon, authenticated;
REVOKE ALL ON public.winterarc_board_final FROM anon, authenticated;
REVOKE ALL ON public.winterarc_board_day FROM anon, authenticated;

COMMIT;
