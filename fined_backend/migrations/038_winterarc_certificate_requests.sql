-- ==========================================================
-- Migration 038: Requests to buy the WinterArc certificate (2026-12-30).
-- ₹199, or ₹99 for E-Cell RBU (ECP), FCC VJTI and FinEd community members. The backend sets the
-- price; amount_rupees is final once the request is marked paid.
--
-- No payment gateway. A member with 18 of 30 days done asks for the
-- certificate in the FinCoins Store. The FinEd team messages them the UPI QR,
-- and once the money arrives an admin marks the request paid at
-- /admin/winterarc/certificates. That unlocks the certificate.
--
-- One row per person (email_canonical, so every spelling of one inbox shares
-- it). No bank or UPI details are stored. Paying unlocks the certificate and
-- nothing else: no FinCoins, points, boards or prizes.
--
-- Additive and safe to re-run. Run on PRACTICE first, then live, BEFORE the
-- backend that reads it is deployed. (034, the unused Razorpay table, is not
-- needed for this.)
-- ==========================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.winterarc_certificate_requests (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email           text NOT NULL,
    email_canonical text NOT NULL UNIQUE,
    phone           text,
    amount_rupees   integer NOT NULL DEFAULT 199 CHECK (amount_rupees > 0),
    requested_at    timestamptz NOT NULL DEFAULT now(),
    contacted_at    timestamptz,
    contacted_by    text,
    paid_at         timestamptz,
    paid_by         text
);

-- Only the backend (service role) reads or writes it
ALTER TABLE public.winterarc_certificate_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.winterarc_certificate_requests FROM anon, authenticated;

COMMIT;

SELECT count(*) AS certificate_requests FROM public.winterarc_certificate_requests;
