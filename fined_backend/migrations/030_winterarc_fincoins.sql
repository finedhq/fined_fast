-- WinterArc Phase 2: FinCoins (from 16 Dec 2026 00:00 IST)
--
-- 1 point = 1 FinCoin, with the same scoring as Phase 1 and nothing extra.
-- Coins come from:
--   * every answer to a Phase 2 day (Days 16-30) finished on or after 16 Dec
--     00:00 IST, its normal 10/5/2 points. Days 1-15 never earn coins (owner,
--     15 Dec: a latecomer must never get ahead of a loyal player); HALF of that (rounded up) when
--     finished more than 36 hours after its day opened (owner, 15 Dec)
--   at most 170 coins ADDED a day in total (IST date); anything above waits for
--   the next day (nothing is lost); team grants aside
--   * points rows created on or after that time of kind
--       content_bonus  the day's article (+3)
--       referral       an approved friend (+10)
--       coin_welcome   +10 for a friend who joined with someone's link, when the
--                      referral is approved (new kind, coins only)
--       coin_grant     a FinCoins-only grant or take-back by the team (new kind)
--       admin_grant / reversal   the admin page's grant / take-back buttons
--                      (so taking back a bad referral also takes its coins)
--   minus whatever has been spent in the store.
-- A disqualified member has 0 coins.
--
-- 1. points kind 'coin_grant'
-- 2. winterarc_coin_balance(email [, today]) -> earned, spent, balance, pending, bonus
--    (earned includes the one-time joining bonus)  (one source of
--    truth: the wallet endpoint reads it, and the redeem function will too)
-- 3. store items, weekly stock and redemptions (redeeming itself comes in a
--    later migration; nothing here lets anyone spend yet)
-- 4. winterarc_phase1_final: the frozen Phase 1 final board. Created EMPTY.
--    It is filled once, at 16 Dec 12:00 IST, by
--    launch/live/winterarc_phase1_snapshot.sql
--
-- Additive and safe to re-run. Run on practice, then live, BEFORE the backend
-- deploy (the backend works without it: the wallet just stays hidden).

BEGIN;

-- 1. A new kind of points row ------------------------------------------------
ALTER TABLE public.winterarc_points DROP CONSTRAINT IF EXISTS winterarc_points_kind_check;
ALTER TABLE public.winterarc_points ADD CONSTRAINT winterarc_points_kind_check
    CHECK (kind IN ('streak_bonus', 'referral', 'referral_rejected', 'admin_grant', 'reversal',
                    'reset_used', 'reset_earned', 'action_done', 'content_bonus', 'day_open',
                    'voucher_referral', 'voucher_story', 'coin_grant', 'coin_welcome'));

-- 3. Store -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.winterarc_store_items (
    key         text PRIMARY KEY,
    name        text NOT NULL,             -- shown in the store
    prize       text NOT NULL,             -- shown on /winterarc/rewards once redeemed
    cost        integer NOT NULL CHECK (cost > 0),
    per_person  text NOT NULL CHECK (per_person IN ('once', 'weekly')),
    limited     boolean NOT NULL DEFAULT true,   -- false = no stock limit
    sort        smallint NOT NULL DEFAULT 0,
    active      boolean NOT NULL DEFAULT true
);

INSERT INTO public.winterarc_store_items (key, name, prize, cost, per_person, limited, sort) VALUES
    ('shoutout',    'A LinkedIn shout-out or recommendation from our founders', 'FinCoins: a LinkedIn shout-out or recommendation from FinEd''s founders', 300,  'once',   false, 1),
    ('aguafuel',    'Aguafuel voucher (2 bottles)',          'FinCoins: Aguafuel voucher for 2 bottles',          500,  'once',   true,  2),
    ('cash50',      '₹50 UPI cash',                          'FinCoins: ₹50 UPI cash',                            750,  'weekly', true,  3),
    ('certificate', 'Your WinterArc certificate',            'FinCoins: WinterArc certificate',                   1000,  'once',   false, 4),
    ('imagicaa',    'Imagicaa passes',                       'FinCoins: Imagicaa passes',                         1400, 'once',   true,  5)
ON CONFLICT (key) DO NOTHING;

-- Stock released each store week (week 1 = 16-20 Dec, 2 = 21-27 Dec,
-- 3 = 28 Dec - 5 Jan). Unused stock rolls into the next week.
CREATE TABLE IF NOT EXISTS public.winterarc_store_stock (
    item     text NOT NULL REFERENCES public.winterarc_store_items (key),
    week_no  smallint NOT NULL CHECK (week_no BETWEEN 1 AND 3),
    stock    integer NOT NULL CHECK (stock >= 0),
    PRIMARY KEY (item, week_no)
);

INSERT INTO public.winterarc_store_stock (item, week_no, stock) VALUES
    ('aguafuel', 1, 8),  ('aguafuel', 2, 14), ('aguafuel', 3, 12),
    ('cash50',   1, 6),  ('cash50',   2, 12), ('cash50',   3, 10),
    ('imagicaa', 1, 2),  ('imagicaa', 2, 6),  ('imagicaa', 3, 10)
ON CONFLICT (item, week_no) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.winterarc_store_redemptions (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email       text NOT NULL,
    item        text NOT NULL REFERENCES public.winterarc_store_items (key),
    week_no     smallint NOT NULL CHECK (week_no BETWEEN 1 AND 3),
    cost        integer NOT NULL,
    reward_id   uuid,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS winterarc_store_redemptions_email_idx
    ON public.winterarc_store_redemptions (lower(email));
CREATE INDEX IF NOT EXISTS winterarc_store_redemptions_created_idx
    ON public.winterarc_store_redemptions (created_at DESC);

ALTER TABLE public.winterarc_store_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.winterarc_store_stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.winterarc_store_redemptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_store_items FROM anon, authenticated;
REVOKE ALL ON public.winterarc_store_stock FROM anon, authenticated;
REVOKE ALL ON public.winterarc_store_redemptions FROM anon, authenticated;

-- 4. Frozen Phase 1 final board (same columns as winterarc_board_final) --------
CREATE TABLE IF NOT EXISTS public.winterarc_phase1_final (
    email            text PRIMARY KEY,
    display_name     text,
    points           integer NOT NULL,
    on_time_days     integer,
    question_points  integer,
    first_try_right  integer,
    reached_at       timestamptz,
    rank             integer NOT NULL,
    taken_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS winterarc_phase1_final_rank_idx ON public.winterarc_phase1_final (rank);
ALTER TABLE public.winterarc_phase1_final ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_phase1_final FROM anon, authenticated;

-- 2a. One person = one wallet: the inbox an email really reaches (lower case,
--     "+tag" dropped, Gmail dots dropped), the same rule as migration 012 and
--     routes/winterarc.py canonical_email. Coins and redemptions are counted
--     per canonical inbox, so two logins for one Gmail share one wallet.
CREATE OR REPLACE FUNCTION public.winterarc_canonical(p_email text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $fn$
    SELECT CASE
        WHEN split_part(lower(trim(p_email)), '@', 2) IN ('gmail.com', 'googlemail.com')
            THEN replace(split_part(split_part(lower(trim(p_email)), '@', 1), '+', 1), '.', '') || '@gmail.com'
        ELSE split_part(split_part(lower(trim(p_email)), '@', 1), '+', 1) || '@' || split_part(lower(trim(p_email)), '@', 2)
    END
$fn$;
CREATE INDEX IF NOT EXISTS winterarc_answers_canon_idx ON public.winterarc_answers (public.winterarc_canonical(email));
CREATE INDEX IF NOT EXISTS winterarc_points_canon_idx ON public.winterarc_points (public.winterarc_canonical(email));
CREATE INDEX IF NOT EXISTS winterarc_store_redemptions_canon_idx ON public.winterarc_store_redemptions (public.winterarc_canonical(email));

-- 2. Balance -------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.winterarc_coin_balance(p_email text, p_today date DEFAULT NULL)
RETURNS TABLE (earned integer, spent integer, balance integer, pending integer, bonus integer)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    WITH RECURSIVE me AS (
        SELECT lower(trim(p_email)) AS email,
               public.winterarc_canonical(p_email) AS canon,
               timestamptz '2026-12-16 00:00:00+05:30' AS starts,
               -- answers earn until the challenge ends; team rows (referral
               -- checks, grants) until the store closes
               timestamptz '2026-12-31 00:00:00+05:30' AS answers_end,
               timestamptz '2027-01-06 00:00:00+05:30' AS rows_end,
               coalesce(p_today, (now() AT TIME ZONE 'Asia/Kolkata')::date) AS today
    ),
    banned AS (
        SELECT EXISTS (
            SELECT 1 FROM public.winterarc_waitlist w, me
            WHERE w.disqualified_at IS NOT NULL
              AND (lower(w.email) = me.email OR public.winterarc_canonical(w.email) = me.canon)
        ) AS yes
    ),
    -- Everything earned, by IST date:
    --   answers (Phase 2 days only): full within 36 hours of their day
    --   opening (Day n opens at midnight IST on n Dec), half after that,
    --   rounded up (10/5/2 become 5/3/1);
    --   the day's article (+3), approved referrals (+10, dated when approved)
    --   and the +10 a referred friend gets (coin_welcome).
    earned_rows AS (
        SELECT (a.finished_at AT TIME ZONE 'Asia/Kolkata')::date AS d,
               CASE WHEN a.finished_at < timestamptz '2026-12-01 00:00:00+05:30'
                                         + (a.day_no - 1) * interval '1 day' + interval '36 hours'
                    THEN a.points
                    ELSE (a.points + 1) / 2 END AS coins
        FROM public.winterarc_answers a, me
        WHERE public.winterarc_canonical(a.email) = me.canon AND a.finished AND a.points > 0
          AND a.day_no >= 16   -- Phase 2 days only: Days 1-15 had their own prizes
          AND a.finished_at >= me.starts AND a.finished_at < me.answers_end
        UNION ALL
        SELECT (p.created_at AT TIME ZONE 'Asia/Kolkata')::date, p.points
        FROM public.winterarc_points p, me
        WHERE public.winterarc_canonical(p.email) = me.canon
          AND p.kind IN ('content_bonus', 'referral', 'coin_welcome')
          AND p.created_at >= me.starts AND p.created_at < me.rows_end
    ),
    -- The daily limit: at most 170 coins are added on any IST day. Anything
    -- above that waits and is added on the next days (nothing is lost), so
    -- nobody can jump ahead in one sitting, and a batch of referral approvals
    -- on one day still pays in full over the following days.
    raw AS (
        SELECT d, sum(coins)::integer AS c FROM earned_rows GROUP BY d
    ),
    cal AS (
        SELECT row_number() OVER (ORDER BY g) AS n, g::date AS d
        FROM me, generate_series(date '2026-12-16', me.today, interval '1 day') g
    ),
    seq AS (
        SELECT cal.n, coalesce(raw.c, 0) AS c FROM cal LEFT JOIN raw ON raw.d = cal.d
    ),
    walk (n, credited, carry) AS (
        SELECT n, least(170, c), c - least(170, c) FROM seq WHERE n = 1
        UNION ALL
        SELECT s.n, least(170, s.c + w.carry), s.c + w.carry - least(170, s.c + w.carry)
        FROM walk w JOIN seq s ON s.n = w.n + 1
    ),
    -- Joining bonus (owner, 15 Dec): once, for everyone who joined WinterArc
    -- by 15 Dec. The further down the frozen Phase 1 board, the bigger it is,
    -- so people who dropped off have a reason to come back: ranks 1-200 get
    -- 20, 201-400 get 40, 401-600 get 60, 601-800 get 80, below that or not
    -- on the board 100. Released with Day 16 (16 Dec 00:00 IST, owner). Until
    -- the Phase 1 snapshot is taken (16 Dec 12:00 IST) the rank comes from the
    -- live final board, after that from the frozen copy. Outside the daily
    -- limit.
    joined AS (
        SELECT EXISTS (SELECT 1 FROM public.winterarc_waitlist w, me
                       WHERE public.winterarc_canonical(w.email) = me.canon AND w.created_at < me.starts) AS yes
    ),
    snap AS (
        SELECT CASE WHEN EXISTS (SELECT 1 FROM public.winterarc_phase1_final)
                    THEN (SELECT min(f.rank) FROM public.winterarc_phase1_final f, me
                          WHERE public.winterarc_canonical(f.email) = me.canon)
                    ELSE (SELECT min(b.rank) FROM public.winterarc_board_final b, me
                          WHERE public.winterarc_canonical(b.email) = me.canon)
               END AS rank
    ),
    bonus AS (
        SELECT CASE WHEN NOT joined.yes OR me.today < date '2026-12-16' THEN 0
                    WHEN snap.rank IS NULL THEN 100
                    ELSE least(100, 20 * ceil(snap.rank / 200.0))::integer END AS coins
        FROM joined, snap, me
    ),
    e AS (
        SELECT
            (SELECT coins FROM bonus)
          + coalesce((SELECT sum(credited) FROM walk), 0)
          + coalesce((SELECT sum(p.points) FROM public.winterarc_points p, me
                      WHERE public.winterarc_canonical(p.email) = me.canon
                        AND p.kind IN ('coin_grant', 'admin_grant', 'reversal')
                        AND p.created_at >= me.starts AND p.created_at < me.rows_end), 0) AS earned,
            coalesce((SELECT carry FROM walk ORDER BY n DESC LIMIT 1), 0) AS pending
    ),
    s AS (
        SELECT coalesce((SELECT sum(r.cost) FROM public.winterarc_store_redemptions r, me
                         WHERE public.winterarc_canonical(r.email) = me.canon), 0) AS spent
    )
    SELECT CASE WHEN banned.yes THEN 0 ELSE e.earned::integer END,
           s.spent::integer,
           CASE WHEN banned.yes THEN 0 ELSE greatest(e.earned - s.spent, 0)::integer END,
           CASE WHEN banned.yes THEN 0 ELSE e.pending::integer END,
           CASE WHEN banned.yes THEN 0 ELSE (SELECT coins FROM bonus) END
    FROM e, s, banned;
$$;

REVOKE ALL ON FUNCTION public.winterarc_coin_balance(text, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.winterarc_canonical(text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.winterarc_coin_balance(text, date) TO service_role;

COMMIT;
