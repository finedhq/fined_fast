-- ==========================================================
-- 020: WinterArc leaderboard tie-breaks (2026-12-01)
-- Owner 2026-12-01: ties are broken by skill before speed.
--   Weekly and final boards: points, then points from questions only (not
--   referrals or bonuses), then questions right on the first try, then days
--   finished on time, then who reached the score first.
--   Daily board: points, then questions right on the first try, then who
--   finished first.
-- Each board gains two columns at the end (question_points, first_try_right),
-- so CREATE OR REPLACE keeps every existing column as it was.
-- Views only. Safe to re-run. Needs 008-016.
-- Run on practice, then live, BEFORE the backend that uses it is deployed
-- (that backend falls back to the old columns if 020 hasn't run yet).
-- One transaction: either all three boards change or none do.
-- ==========================================================

BEGIN;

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
    rank() OVER (PARTITION BY t.week_no ORDER BY t.points DESC, coalesce(a.question_points, 0) DESC,
                 coalesce(a.first_try_right, 0) DESC, coalesce(o.days, 0) DESC, t.reached_at ASC) AS rank,
    coalesce(a.question_points, 0) AS question_points,
    coalesce(a.first_try_right, 0) AS first_try_right
FROM totals t
JOIN members m ON m.email = t.email
LEFT JOIN on_time o ON o.email = t.email AND o.week_no = t.week_no
LEFT JOIN answered a ON a.email = t.email AND a.week_no = t.week_no;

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
    rank() OVER (ORDER BY points DESC, question_points DESC, first_try_right DESC,
                 on_time_days DESC, reached_at ASC) AS rank,
    question_points, first_try_right
FROM per;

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
                 p.first_try_right DESC, p.reached_at ASC) AS rank,
    p.first_try_right
FROM per p
JOIN members m ON m.email = p.email
LEFT JOIN bonus b ON b.email = p.email AND b.day_no = p.day_no;

REVOKE ALL ON public.winterarc_board_week FROM anon, authenticated;
REVOKE ALL ON public.winterarc_board_final FROM anon, authenticated;
REVOKE ALL ON public.winterarc_board_day FROM anon, authenticated;

COMMIT;
