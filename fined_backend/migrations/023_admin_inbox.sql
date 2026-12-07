-- ==========================================================
-- 023: Admin inbox for contact messages and feedback forms
-- The admin Inbox page lists every Contact-us message (contact_us) and every
-- feedback form (user_feedbacks) in one place. The team marks each one and
-- can keep a private note. Same four columns on both tables:
--
--   inbox_status      new, replied, done, spam (every existing row starts as new)
--   inbox_note        the team's own note, never shown to the person
--   inbox_updated_by  the admin's email who last changed it
--   inbox_updated_at  when
--
-- Additive only. Safe to re-run. Nothing is deleted.
-- Run on practice, then live, BEFORE the backend that uses it is deployed.
-- Without it the backend still works: the Inbox lists everything as "new",
-- but nothing can be marked.
-- ==========================================================

BEGIN;

ALTER TABLE public.contact_us
    ADD COLUMN IF NOT EXISTS inbox_status     text NOT NULL DEFAULT 'new',
    ADD COLUMN IF NOT EXISTS inbox_note       text,
    ADD COLUMN IF NOT EXISTS inbox_updated_by text,
    ADD COLUMN IF NOT EXISTS inbox_updated_at timestamptz;

ALTER TABLE public.user_feedbacks
    ADD COLUMN IF NOT EXISTS inbox_status     text NOT NULL DEFAULT 'new',
    ADD COLUMN IF NOT EXISTS inbox_note       text,
    ADD COLUMN IF NOT EXISTS inbox_updated_by text,
    ADD COLUMN IF NOT EXISTS inbox_updated_at timestamptz;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'contact_us_inbox_status_check') THEN
        ALTER TABLE public.contact_us ADD CONSTRAINT contact_us_inbox_status_check
            CHECK (inbox_status IN ('new', 'replied', 'done', 'spam'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_feedbacks_inbox_status_check') THEN
        ALTER TABLE public.user_feedbacks ADD CONSTRAINT user_feedbacks_inbox_status_check
            CHECK (inbox_status IN ('new', 'replied', 'done', 'spam'));
    END IF;
END $$;

COMMIT;
