-- ==========================================================
-- Migration 018: WinterArc reward messages and claims (2026-11-29)
--
-- Winners and top referrers are told about their prize inside FinEd (the
-- bell icon) and by email. They open /winterarc/rewards and leave a phone
-- number; someone from the FinEd team then calls them to arrange payment.
-- No bank or UPI details are collected on the site.
--
-- 1. winterarc_rewards: one row per prize per person.
--      prize          what they won, as shown to them ("Day 4 top scorer: Rs 100")
--      note           an optional line from the team
--      phone          +91XXXXXXXXXX, given by the winner when they claim
--      claimed_at     when they gave the number and agreed to be contacted
--      contacted_at   when the team reached them
--      paid_at        when the prize was paid
--    A person can't get the same prize text twice.
-- 2. notifications.link: an optional in-site link shown as a button under
--    a notification (here: /winterarc/rewards).
--
-- Phone numbers are cleared by hand once the prize is paid (privacy policy,
-- section 8). Only the backend's service role reads this table.
--
-- Additive only. Safe to re-run. Needs 008.
-- Run order: PRACTICE database first; live only when the owner says so,
-- and BEFORE the backend that uses it is deployed.
-- ==========================================================

CREATE TABLE IF NOT EXISTS public.winterarc_rewards (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email         text NOT NULL,
    prize         text NOT NULL,
    note          text,
    created_by    text,
    created_at    timestamptz NOT NULL DEFAULT now(),
    email_sent_at timestamptz,
    phone         text,
    claimed_at    timestamptz,
    contacted_at  timestamptz,
    contacted_by  text,
    paid_at       timestamptz,
    paid_by       text
);

CREATE UNIQUE INDEX IF NOT EXISTS winterarc_rewards_email_prize_key
    ON public.winterarc_rewards (lower(email), prize);
CREATE INDEX IF NOT EXISTS winterarc_rewards_email_idx
    ON public.winterarc_rewards (lower(email));

ALTER TABLE public.winterarc_rewards ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS link text;
