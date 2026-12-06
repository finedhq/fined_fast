-- ==========================================================
-- 022: WinterArc call log
-- The team calls members who have dropped off and notes what was said.
-- One row per call: who was called (a waitlist row), the outcome, a note,
-- which admin logged it and when. The newest row is the person's status on
-- the admin Call list. Nothing is ever edited or deleted.
--
-- Outcomes: talked, no_answer, call_back, wrong_number, not_interested.
--
-- Additive only. Safe to re-run. Needs 008.
-- Run on practice, then live, BEFORE the backend that uses it is deployed.
-- Without it the backend still works: the Call list shows, but no call can
-- be logged.
-- ==========================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.winterarc_calls (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id   uuid NOT NULL REFERENCES public.winterarc_waitlist(id) ON DELETE CASCADE,
    outcome     text NOT NULL CHECK (outcome IN ('talked', 'no_answer', 'call_back', 'wrong_number', 'not_interested')),
    note        text,
    created_by  text NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS winterarc_calls_person_idx
    ON public.winterarc_calls (person_id, created_at DESC);

-- Only the backend (service role) reads or writes it
ALTER TABLE public.winterarc_calls ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_calls FROM anon, authenticated;

COMMIT;
