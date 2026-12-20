-- ==========================================================
-- Migration 035: Author titles live in the authors table (2026-12-20).
--
-- Until now each author's job title ("Investment Writer", ...) was typed
-- into the code (fined_frontend/src/lib/authorTitles.js and
-- fined_backend/app/services/crawler_pages.py). This adds a `title` column
-- so the admin can edit titles at /admin/authors, and copies the five titles
-- from the code into it. Authors with no title show "Writer at FinEd".
--
-- Safe to re-run: it only fills a title that is still empty.
-- Run order: PRACTICE database first, then the live database, and BEFORE the
-- backend and frontend that read the column are deployed.
-- ==========================================================

BEGIN;

ALTER TABLE public.authors ADD COLUMN IF NOT EXISTS title text;

UPDATE public.authors AS a
SET title = t.title
FROM (VALUES
  ('shishir-bhartia', 'Directional Strategy Consultant, Ex Head Times Group Alliances and Brand Capital West'),
  ('deepan-datta', 'Investment Writer'),
  ('dharsana-gandhi-r', 'Finance Professional'),
  ('madhvendra', 'Finance Writer'),
  ('puja-tayal', 'Financial Writer & Equity Analyst')
) AS t(slug, title)
WHERE a.slug = t.slug AND (a.title IS NULL OR btrim(a.title) = '');

COMMIT;

-- Shows every author's title so you can check the five above were filled.
SELECT name, slug, title FROM public.authors ORDER BY name;
