-- ==========================================================
-- Migration 026: Referral Rush story bonus (2026-12-10)
--
-- Owner's rules (2026-12-10):
--   - WinterArc members can post one of our ready-made Instagram stories,
--     tagging @fined.personalfinance, during Referral Rush (till 12 Dec
--     23:59:59 IST).
--   - They tell us their Instagram handle; an admin checks the tag and
--     approves it. Approved: +10 Rush points (voucher points, not
--     leaderboard points). Once per person.
--
-- 1. winterarc_rush_stories: one row per person: handle, which card, status
--    ('waiting', 'approved', 'rejected'), the reason for a rejection.
--    A rejected person may send it again while the Rush is open.
-- 2. winterarc_points kind 'voucher_story' (0 points, ref 'story'): written
--    on approval. The unique (email, kind, ref) index from 011 makes it once
--    per person.
-- 3. winterarc_redeem_voucher() counts 'voucher_story' as 10 Rush points too.
--
-- Only the backend's service role reads or calls any of this.
-- Additive (plus the kind check and the function). Safe to re-run. Needs 025.
-- Run order: PRACTICE database first, then live, BEFORE the backend that
-- uses it is deployed.
-- ==========================================================

BEGIN;

-- 1. Story submissions ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.winterarc_rush_stories (
    email        text PRIMARY KEY,               -- lower-case account email
    ig_handle    text NOT NULL,
    card         text NOT NULL,
    status       text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'approved', 'rejected')),
    reason       text,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    decided_at   timestamptz,
    decided_by   text
);

ALTER TABLE public.winterarc_rush_stories ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_rush_stories FROM anon, authenticated;

-- 2. A new kind of points row --------------------------------------------------
ALTER TABLE public.winterarc_points DROP CONSTRAINT IF EXISTS winterarc_points_kind_check;
ALTER TABLE public.winterarc_points ADD CONSTRAINT winterarc_points_kind_check
    CHECK (kind IN ('streak_bonus', 'referral', 'referral_rejected', 'admin_grant', 'reversal',
                    'reset_used', 'reset_earned', 'action_done', 'content_bonus', 'day_open',
                    'voucher_referral', 'voucher_story'));

-- 3. Redeeming counts the story too (025's function, one line changed) ---------
CREATE OR REPLACE FUNCTION public.winterarc_redeem_voucher(p_email text, p_voucher text)
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    v       public.winterarc_vouchers%ROWTYPE;
    me      text := lower(trim(p_email));
    earned  integer;
    spent   integer;
    reward  uuid;
BEGIN
    -- One redemption of this voucher at a time (so the last one goes to one person)
    SELECT * INTO v FROM public.winterarc_vouchers WHERE key = p_voucher FOR UPDATE;
    IF NOT FOUND THEN
        RETURN 'no_voucher';
    END IF;
    -- And one redemption per person at a time (so points can't be spent twice)
    PERFORM pg_advisory_xact_lock(hashtext('winterarc_voucher:' || me));

    IF EXISTS (SELECT 1 FROM public.winterarc_voucher_redemptions
               WHERE lower(email) = me AND voucher = p_voucher) THEN
        RETURN 'already';
    END IF;
    IF v.stock <= 0 THEN
        RETURN 'sold_out';
    END IF;

    SELECT 10 * count(*) INTO earned FROM public.winterarc_points
        WHERE lower(email) = me AND kind IN ('voucher_referral', 'voucher_story');
    SELECT coalesce(sum(cost), 0) INTO spent FROM public.winterarc_voucher_redemptions
        WHERE lower(email) = me;
    IF earned - spent < v.cost THEN
        RETURN 'short';
    END IF;

    UPDATE public.winterarc_vouchers SET stock = stock - 1 WHERE key = p_voucher;
    INSERT INTO public.winterarc_rewards (email, prize, note, created_by)
        VALUES (me, v.prize, 'Redeemed with your Rush points. The FinEd team will send you the voucher.',
                'referral-rush')
        ON CONFLICT DO NOTHING
        RETURNING id INTO reward;
    INSERT INTO public.winterarc_voucher_redemptions (email, voucher, cost, reward_id)
        VALUES (me, p_voucher, v.cost, reward);
    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.winterarc_redeem_voucher(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.winterarc_redeem_voucher(text, text) TO service_role;

COMMIT;
