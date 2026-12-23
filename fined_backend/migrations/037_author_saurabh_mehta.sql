-- ==========================================================
-- Migration 037: Add Dr. Saurabh N. Mehta to the authors table (2026-12-22).
--
-- He is one of the two advisors in "Guided by" on the About page, which reads
-- both people from this table. He also becomes selectable as an article author.
--
-- Run order: PRACTICE first. On LIVE, run it AFTER the frontend is deployed:
-- the older site would list him among the experts, and his photo is served
-- from the new frontend (public/advisors/saurabh-mehta.webp).
-- Safe to re-run: it does nothing if his record already exists.
-- ==========================================================

INSERT INTO public.authors (name, slug, title, bio, description, image_url, linkedin_url)
SELECT
  'Dr. Saurabh N. Mehta',
  'saurabh-mehta',
  'Chief Academic Officer & Professor, Vidyalankar Institute of Technology, Mumbai',
  'Startup mentor and angel investor with a PhD and deep expertise in research & development, curriculum design, academic leadership and educational innovation. He builds holistic solutions that bridge education, technology, entrepreneurship and well-being, and is passionate about nurturing startups and creating impactful learning ecosystems.',
  'Dr. Saurabh N. Mehta is a Startup Mentor and Angel Investor, holding a PhD and extensive expertise in Research & Development, curriculum design, academic leadership, and educational innovation. As Chief Academic Officer (CAO) and Professor at Vidyalankar Institute of Technology, Mumbai, he focuses on developing holistic solutions that bridge education, technology, entrepreneurship, and well-being. He is passionate about fostering innovation, nurturing startups, and creating impactful learning ecosystems.',
  'https://myfined.com/advisors/saurabh-mehta.webp',
  'https://www.linkedin.com/in/saurabhnmehta/'
WHERE NOT EXISTS (SELECT 1 FROM public.authors WHERE slug = 'saurabh-mehta');

SELECT name, slug, title, image_url FROM public.authors ORDER BY name;
