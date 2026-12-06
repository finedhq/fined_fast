-- ==========================================================
-- 021: WinterArc reading time
-- A question can wait a set number of seconds after a person first opens its
-- day (card_data.unlock_after_s). The first open is stored as one 0-point
-- row in winterarc_points: kind 'day_open', ref 'open:<day>' (the existing
-- winterarc_points_once_key index keeps it to one per person per day).
-- 0 points, so no board or total changes.
--
-- Also: winterarc_day_articles, the article suggested on each day's page.
-- An admin chooses one published article per day (WinterArc admin, Calendar).
-- The day page shows it as a card linking to the article page, where reading
-- it earns the usual once-a-day +3 (nothing new is stored for that).
-- Additive only. Safe to re-run. Needs 008-016.
-- Run on practice, then live, BEFORE the backend that uses it is deployed.
-- Without it the backend still works; questions just don't wait.
-- ==========================================================

BEGIN;

ALTER TABLE public.winterarc_points DROP CONSTRAINT IF EXISTS winterarc_points_kind_check;
ALTER TABLE public.winterarc_points ADD CONSTRAINT winterarc_points_kind_check
    CHECK (kind IN ('streak_bonus', 'referral', 'referral_rejected', 'admin_grant', 'reversal',
                    'reset_used', 'reset_earned', 'action_done', 'content_bonus', 'day_open'));

CREATE TABLE IF NOT EXISTS public.winterarc_day_articles (
    day_no       integer PRIMARY KEY CHECK (day_no BETWEEN 1 AND 30),
    article_slug text NOT NULL,
    updated_by   text,
    updated_at   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.winterarc_day_articles ENABLE ROW LEVEL SECURITY;

COMMIT;
