-- ==========================================================
-- Migration 036: FinCoins replace FinStars across the site (2026-12-21).
--
-- 1. users.fin_coins: each learner's FinCoins balance. Everyone starts at 0
--    (owner, 21 Dec 2026: FinStars are not carried over). users.fin_stars is
--    left in place, untouched, and no longer read or written by the app. Drop
--    it in a later migration once the launch has settled.
-- 2. course_answers: one row per learner per question in a graded course
--    module. The server marks every try: a question finishes on a right answer
--    or on the 3rd try, and pays 10 / 5 / 2 FinCoins for a right 1st / 2nd /
--    3rd try (0 if all three are wrong). A question pays only once, ever.
-- 3. course_add_coins(email, coins): adds to a balance in one statement, so
--    two answers landing together can't overwrite each other.
-- 4. Cards: the keys in cards.card_data are renamed (allotted_finstars ->
--    allotted_fincoins, finstars -> fincoins, total_finstars -> total_fincoins),
--    values unchanged. The backend still reads the old names, so the order of
--    this and the deploys doesn't matter for cards.
--
-- Not the WinterArc wallet: that one (migration 030) has its own balance and
-- store until the challenge closes, and course FinCoins don't count towards it.
--
-- Safe to re-run. Run order: PRACTICE database first, then the live database,
-- BEFORE the backend and frontend that read these are deployed.
-- ==========================================================

BEGIN;

-- 1. Balance (everyone at 0) ------------------------------------------------------
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS fin_coins integer NOT NULL DEFAULT 0;

-- 2. Graded answers -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_answers (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email        text NOT NULL,
    card_id      uuid NOT NULL,
    module_id    uuid NOT NULL,
    tries        smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
    last_answer  text,
    is_correct   boolean NOT NULL DEFAULT false,
    finished     boolean NOT NULL DEFAULT false,
    coins        integer NOT NULL DEFAULT 0 CHECK (coins >= 0),
    first_try_at timestamptz NOT NULL DEFAULT now(),
    finished_at  timestamptz,
    updated_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (email, card_id)
);
CREATE INDEX IF NOT EXISTS course_answers_email_module_idx ON public.course_answers (email, module_id);

ALTER TABLE public.course_answers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.course_answers FROM anon, authenticated;

-- 3. Adding to a balance ----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.course_add_coins(p_email text, p_coins integer)
RETURNS integer
LANGUAGE sql
VOLATILE
SET search_path = public
AS $$
    UPDATE public.users
    SET fin_coins = coalesce(fin_coins, 0) + GREATEST(p_coins, 0)
    WHERE email = p_email
    RETURNING fin_coins
$$;
REVOKE ALL ON FUNCTION public.course_add_coins(text, integer) FROM PUBLIC, anon, authenticated;

-- 4. Card keys ---------------------------------------------------------------------
UPDATE public.cards
SET card_data = (card_data - 'allotted_finstars')
                || jsonb_build_object('allotted_fincoins', card_data -> 'allotted_finstars')
WHERE card_data ? 'allotted_finstars' AND NOT card_data ? 'allotted_fincoins';

UPDATE public.cards
SET card_data = (card_data - 'finstars') || jsonb_build_object('fincoins', card_data -> 'finstars')
WHERE card_data ? 'finstars' AND NOT card_data ? 'fincoins';

UPDATE public.cards
SET card_data = (card_data - 'total_finstars') || jsonb_build_object('total_fincoins', card_data -> 'total_finstars')
WHERE card_data ? 'total_finstars' AND NOT card_data ? 'total_fincoins';

UPDATE public.cards
SET card_data = (card_data - 'finstars_involved') || jsonb_build_object('fincoins_involved', card_data -> 'finstars_involved')
WHERE card_data ? 'finstars_involved' AND NOT card_data ? 'fincoins_involved';

COMMIT;

-- Check: everyone has a FinCoins balance (0 straight after the first run).
SELECT count(*) AS learners, sum(fin_coins) AS fincoins_total FROM public.users;

-- Check: no card still uses the old key names (expect 0).
SELECT count(*) AS cards_with_old_keys
FROM public.cards
WHERE card_data ?| array['allotted_finstars', 'finstars', 'total_finstars', 'finstars_involved'];
