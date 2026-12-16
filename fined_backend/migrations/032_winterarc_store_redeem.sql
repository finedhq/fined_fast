-- WinterArc Phase 2, Drop 2: spending FinCoins in the store (needs 030).
--
-- 1. winterarc_redeem_item(email, item [, at]) -> a result code:
--      ok            redeemed: coins spent, a Prizes row made for the team
--      closed        the store isn't open (16 Dec 00:00 - 5 Jan 23:59 IST)
--      no_item       no such reward, or it's switched off
--      not_member    not on the WinterArc list
--      disqualified  disqualified members can't redeem
--      no_phone      no mobile number on file (owner, 16 Dec: ask for it first)
--      already       a once-per-person reward this inbox or phone already took
--      this_week     the weekly reward (cash) already taken this store week
--      sold_out      no stock left (this week's batch plus unused earlier ones)
--      short         not enough coins
--    Checks run with the reward's row locked (so the last one goes to one
--    person) and a lock per inbox (so coins can't be spent twice at once).
--    A person = a canonical inbox (winterarc_canonical) AND a phone number:
--    two logins on one inbox, or two inboxes with one phone, share the limits.
--    The certificate needs 18 of 30 days done; the backend checks that before
--    calling (it is the one that knows each day's question count).
-- 2. winterarc_store_feed(limit) -> the latest redemptions as "first name,
--    college, reward" for the public "Recently redeemed" strip. No email or
--    phone ever leaves the database through it.
--
-- Weekly cash gets its week in the prize text ("... · week 2") because the
-- Prizes table allows one row per person per prize text.
--
-- Additive and safe to re-run. Run on practice, then live, BEFORE the backend
-- deploy that opens redeeming.

BEGIN;

-- Phone digits as the last 10 (so +91 98765 43210, 098765..., 9876543210 match)
CREATE OR REPLACE FUNCTION public.winterarc_phone10(p_phone text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $fn$
    SELECT nullif(right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10), '')
$fn$;

CREATE OR REPLACE FUNCTION public.winterarc_store_week(p_at timestamptz)
RETURNS smallint
LANGUAGE sql
IMMUTABLE
AS $fn$
    SELECT CASE
        WHEN p_at <  timestamptz '2026-12-16 00:00:00+05:30' THEN NULL
        WHEN p_at <  timestamptz '2026-12-21 00:00:00+05:30' THEN 1
        WHEN p_at <  timestamptz '2026-12-28 00:00:00+05:30' THEN 2
        WHEN p_at <  timestamptz '2027-01-06 00:00:00+05:30' THEN 3
        ELSE NULL
    END::smallint
$fn$;

CREATE OR REPLACE FUNCTION public.winterarc_redeem_item(p_email text, p_item text, p_at timestamptz DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    it      public.winterarc_store_items%ROWTYPE;
    at_     timestamptz := coalesce(p_at, now());
    me      text := lower(trim(p_email));
    canon   text := public.winterarc_canonical(p_email);
    wk      smallint := public.winterarc_store_week(coalesce(p_at, now()));
    v_phone text;
    v_phones text[];
    banned  boolean;
    found_  boolean;
    left_   integer;
    coins   integer;
    v_prize text;
    v_reward uuid;
BEGIN
    IF wk IS NULL THEN
        RETURN 'closed';
    END IF;
    SELECT * INTO it FROM public.winterarc_store_items WHERE key = p_item AND active FOR UPDATE;
    IF NOT FOUND THEN
        RETURN 'no_item';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('winterarc_store:' || canon));

    SELECT count(*) > 0, bool_or(w.disqualified_at IS NOT NULL),
           max(public.winterarc_phone10(w.phone)),
           array_remove(array_agg(DISTINCT public.winterarc_phone10(w.phone)), NULL)
      INTO found_, banned, v_phone, v_phones
      FROM public.winterarc_waitlist w
     WHERE public.winterarc_canonical(w.email) = canon;
    IF NOT found_ THEN
        RETURN 'not_member';
    END IF;
    IF banned THEN
        RETURN 'disqualified';
    END IF;
    IF v_phone IS NULL OR length(v_phone) < 10 THEN
        RETURN 'no_phone';
    END IF;

    -- Earlier redemptions of this reward by this person: same inbox, or an
    -- inbox whose member row has the same phone
    IF EXISTS (
        SELECT 1 FROM public.winterarc_store_redemptions r
         WHERE r.item = p_item
           AND (it.per_person = 'once' OR r.week_no = wk)
           AND (public.winterarc_canonical(r.email) = canon
                OR EXISTS (SELECT 1 FROM public.winterarc_waitlist w2
                            WHERE public.winterarc_canonical(w2.email) = public.winterarc_canonical(r.email)
                              AND public.winterarc_phone10(w2.phone) = ANY (v_phones)))
    ) THEN
        RETURN CASE WHEN it.per_person = 'once' THEN 'already' ELSE 'this_week' END;
    END IF;

    IF it.limited THEN
        SELECT coalesce((SELECT sum(s.stock) FROM public.winterarc_store_stock s
                          WHERE s.item = p_item AND s.week_no <= wk), 0)
             - (SELECT count(*) FROM public.winterarc_store_redemptions r
                 WHERE r.item = p_item AND r.week_no <= wk)
          INTO left_;
        IF left_ <= 0 THEN
            RETURN 'sold_out';
        END IF;
    END IF;

    SELECT b.balance INTO coins
      FROM public.winterarc_coin_balance(p_email, (at_ AT TIME ZONE 'Asia/Kolkata')::date) b;
    IF coalesce(coins, 0) < it.cost THEN
        RETURN 'short';
    END IF;

    v_prize := it.prize || CASE WHEN it.per_person = 'weekly' THEN ' · week ' || wk ELSE '' END;
    INSERT INTO public.winterarc_rewards (email, prize, note, created_by, paid_at, paid_by)
        VALUES (me, v_prize,
                CASE WHEN p_item = 'certificate'
                     THEN 'Redeemed with FinCoins. Your certificate is unlocked: claim it from the FinCoins Store.'
                     ELSE 'Redeemed with FinCoins. The FinEd team will contact you within 48 hours.'
                END,
                'fincoins',
                -- the certificate is issued by the site itself, nothing for the team to do
                CASE WHEN p_item = 'certificate' THEN at_ END,
                CASE WHEN p_item = 'certificate' THEN 'fincoins-auto' END)
        ON CONFLICT DO NOTHING
        RETURNING id INTO v_reward;
    IF v_reward IS NULL THEN
        -- the same prize text is already in Prizes for this inbox
        RETURN CASE WHEN it.per_person = 'once' THEN 'already' ELSE 'this_week' END;
    END IF;
    INSERT INTO public.winterarc_store_redemptions (email, item, week_no, cost, reward_id, created_at)
        VALUES (me, p_item, wk, it.cost, v_reward, at_);
    RETURN 'ok';
END;
$$;

CREATE OR REPLACE FUNCTION public.winterarc_store_feed(p_limit integer DEFAULT 12)
RETURNS TABLE (first_name text, college text, item text, at timestamptz)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    SELECT initcap(split_part(trim(coalesce(w.name, '')), ' ', 1)) AS first_name,
           nullif(trim(coalesce(w.college, '')), '') AS college,
           r.item,
           r.created_at
    FROM public.winterarc_store_redemptions r
    CROSS JOIN LATERAL (
        SELECT w.name, w.college, w.disqualified_at
        FROM public.winterarc_waitlist w
        WHERE public.winterarc_canonical(w.email) = public.winterarc_canonical(r.email)
        ORDER BY w.created_at
        LIMIT 1
    ) w
    WHERE w.disqualified_at IS NULL
    ORDER BY r.created_at DESC
    LIMIT least(greatest(coalesce(p_limit, 12), 1), 50);
$$;

REVOKE ALL ON FUNCTION public.winterarc_redeem_item(text, text, timestamptz) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.winterarc_store_feed(integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.winterarc_phone10(text) FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.winterarc_store_week(timestamptz) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.winterarc_redeem_item(text, text, timestamptz) TO service_role;
GRANT EXECUTE ON FUNCTION public.winterarc_store_feed(integer) TO service_role;

COMMIT;
