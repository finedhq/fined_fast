-- ==========================================================
-- 019: phone number on the WinterArc list (2026-11-30)
-- WinterArc members give a mobile number so we can send prizes and add them
-- to the WinterArc WhatsApp groups. New joiners type it on the join form;
-- people who joined before this get a popup on the hub and day pages.
-- Stored as +91 and 10 digits. Only admins see it.
-- Additive only. Safe to re-run.
-- Run on practice, then live, BEFORE the backend that uses it is deployed
-- (until then /winterarc/status just never asks for a number).
-- ==========================================================
alter table public.winterarc_waitlist add column if not exists phone text;
alter table public.winterarc_waitlist add column if not exists phone_added_at timestamptz;
