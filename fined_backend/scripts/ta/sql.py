"""Write the Technical Analysis course cards as one SQL file to run in the Supabase SQL editor.

    python3 fined_backend/scripts/ta/sql.py [out_file]

Content lives in card files (one JSON list of cards per module) listed in
MODULES below. Each card is validated exactly as the admin does on save
(card_data.py), and the stored card_data is the validated dict.

The SQL is safe to re-run:
  - the course (slug COURSE_SLUG) is created as a DRAFT if missing;
  - module n is the module with order_index n in that course; a missing one
    is created as a DRAFT (publish it in the admin);
  - a card whose slug already exists is updated in place, so it keeps its
    card_id and any answers recorded against it; other cards are inserted;
  - nothing is deleted.
Run migration 036 (FinCoins) first: graded quizzes pay 10/5/2 FinCoins on the server.
"""
import importlib.util
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("card_data", ROOT / "app" / "models" / "card_data.py")
card_data = importlib.util.module_from_spec(spec)
spec.loader.exec_module(card_data)

FIXTURES = ROOT / "tests" / "course_safety" / "fixtures"
COURSE_SLUG = "technical-analysis-1"
COURSE_TITLE = "Technical Analysis 1: Reading Charts"
COURSE_DESCRIPTION = "Learn what a price chart can and can't tell you: line, bar and candle charts, the ideas behind technical analysis, and where it fails."
# Served by the frontend (fined_frontend/public/thumbnails). 16:10, like the course cards.
COURSE_THUMBNAIL = "/thumbnails/ta-course-1.png"
# Course 1 has 8 modules in the plan. Released module by module, so the
# course only counts as complete (certificate, reward) once all 8 are out.
PLANNED_MODULES = 8
MINUTES_PER_MODULE = 15
# (order_index, module slug, card file). Add a line per new module.
# (order_index, module slug, card file, module description shown on the course page)
MODULES = [
    (1, "ta-c1-m1", "ta_c1_m1_cards.json", "What a price chart can tell you, what it can't, and what traders use it for."),
    (2, "ta-c1-m2", "ta_c1_m2_cards.json", "The four ideas technical analysis rests on, and how a day's trading sums up in four numbers."),
    (3, "ta-c1-m3", "ta_c1_m3_cards.json", "Line, bar and candle charts: the same four numbers drawn three ways."),
    (4, "ta-c1-m4", "ta_c1_m4_cards.json", "Timeframes: why the same share can rise on one chart and fall on another, and how to choose a zoom."),
    (5, "ta-c1-m5", "ta_c1_m5_cards.json", "Uptrends, downtrends and sideways stretches, and the three rules traders use before they trust a candle."),
    (6, "ta-c1-m6", "ta_c1_m6_cards.json", "A candle with almost no wicks, what it says about the day, and how traders plan an exit before they enter."),
    (7, "ta-c1-m7", "ta_c1_m7_cards.json", "Candles with hardly any body: what a day nobody won can tell you, and what it can't."),
    (8, "ta-c1-m8", "ta_c1_m8_cards.json", "One candle shape with a long wick that gets a different name depending on where it shows up, and a checklist for all of them."),
]
TAG = "$ta_json$"


def lit(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def card_title(c: dict) -> str:
    return c.get("short_title") or c.get("title") or c.get("headline") or c.get("question") or c["card_type"]


def module_sql(n: int, slug: str, cards: list, desc: str) -> str:
    hero = cards[0]
    title = hero.get("short_title") or hero.get("headline")
    where_m = f"c.slug = {lit(COURSE_SLUG)} AND m.order_index = {n}"
    out = [
        f"-- ---------------- Module {n}: {len(cards)} cards ----------------",
        "INSERT INTO public.modules (course_id, title, description, order_index, slug, status)",
        f"SELECT c.id, {lit(title)}, {lit(desc)}, {n}, {lit(slug)}, 'draft'",
        f"FROM public.courses c WHERE c.slug = {lit(COURSE_SLUG)}",
        f"  AND NOT EXISTS (SELECT 1 FROM public.modules m WHERE m.course_id = c.id AND m.order_index = {n});",
        f"UPDATE public.modules m SET title = {lit(title)}, description = {lit(desc)} FROM public.courses c",
        f"WHERE c.id = m.course_id AND {where_m};",
        "",
    ]
    for i, c in enumerate(cards, 1):
        data = card_data.validate_card_data(c["card_type"], c)
        body = json.dumps(data, ensure_ascii=False)
        assert TAG not in body
        cslug = f"{slug}-{i:02d}-{c['card_type']}"
        out += [
            "WITH m AS (",
            "  SELECT m.id FROM public.modules m JOIN public.courses c ON c.id = m.course_id",
            f"  WHERE {where_m} ORDER BY m.id LIMIT 1",
            "), d AS (",
            f"  SELECT {lit(cslug)}::text AS slug, {i}::int AS order_index, {lit(c['card_type'])}::text AS card_template,",
            f"         {lit(card_title(c))}::text AS title, {TAG}{body}{TAG}::jsonb AS card_data",
            "), upd AS (",
            "  UPDATE public.cards k SET module_id = m.id, order_index = d.order_index, card_template = d.card_template,",
            "         title = d.title, card_data = d.card_data",
            "  FROM d, m WHERE k.slug = d.slug RETURNING k.card_id",
            ")",
            "INSERT INTO public.cards (module_id, order_index, card_template, title, slug, card_data)",
            "SELECT m.id, d.order_index, d.card_template, d.title, d.slug, d.card_data FROM d, m",
            "WHERE NOT EXISTS (SELECT 1 FROM upd) AND NOT EXISTS (SELECT 1 FROM public.cards k WHERE k.slug = d.slug);",
            "",
        ]
    return "\n".join(out)


def build() -> str:
    head = f"""-- ==========================================================
-- {COURSE_TITLE}: course, modules and cards
-- Generated by fined_backend/scripts/ta/sql.py. Do not edit by hand.
--
-- Run in the Supabase SQL editor: PRACTICE database first, then live.
-- Run migration 036_course_fincoins.sql before this.
-- Safe to re-run. Nothing is deleted. Course and modules start as DRAFTS:
-- publish them in the admin when ready.
-- ==========================================================

BEGIN;

ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS planned_modules integer;

INSERT INTO public.courses (title, description, modules_count, duration, thumbnail_url, slug, status, planned_modules)
SELECT {lit(COURSE_TITLE)}, {lit(COURSE_DESCRIPTION)}, 0, {MINUTES_PER_MODULE * PLANNED_MODULES}, {lit(COURSE_THUMBNAIL)}, {lit(COURSE_SLUG)}, 'draft', {PLANNED_MODULES}
WHERE NOT EXISTS (SELECT 1 FROM public.courses WHERE slug = {lit(COURSE_SLUG)});

-- Keep the course's details current on a re-run. Its status is left alone, and
-- a thumbnail already set (e.g. uploaded in Supabase) is kept.
UPDATE public.courses SET title = {lit(COURSE_TITLE)}, description = {lit(COURSE_DESCRIPTION)},
       duration = {MINUTES_PER_MODULE * PLANNED_MODULES}, thumbnail_url = coalesce(nullif(thumbnail_url, ''), {lit(COURSE_THUMBNAIL)}), planned_modules = {PLANNED_MODULES}
WHERE slug = {lit(COURSE_SLUG)};

"""
    body = "\n".join(module_sql(n, slug, json.loads((FIXTURES / f).read_text()), d) for n, slug, f, d in MODULES)
    check = f"""
-- ---------------- Check ----------------
SELECT m.order_index, m.title, m.status, count(k.*) AS cards,
       count(k.*) FILTER (WHERE k.card_template = 'quiz') AS quizzes
FROM public.modules m
JOIN public.courses c ON c.id = m.course_id AND c.slug = {lit(COURSE_SLUG)}
LEFT JOIN public.cards k ON k.module_id = m.id
GROUP BY m.order_index, m.title, m.status ORDER BY m.order_index;
"""
    return head + body + "\nCOMMIT;\n" + check


def publish_sql() -> str:
    """Going live. The admin can publish modules but has no switch for a
    course's status, so this file does both. Run it after the load file."""
    slugs = ", ".join(lit(s) for _, s, _, _ in MODULES)
    return f"""-- ==========================================================
-- {COURSE_TITLE}: PUBLISH (makes the course and its modules live)
-- Generated by fined_backend/scripts/ta/sql.py. Run AFTER ta_course1.sql,
-- once you've checked the course on the practice site.
-- ==========================================================
BEGIN;
UPDATE public.courses SET status = 'published', published_at = coalesce(published_at, now())
WHERE slug = {lit(COURSE_SLUG)};
UPDATE public.modules m SET status = 'published', published_at = coalesce(m.published_at, now())
FROM public.courses c WHERE c.id = m.course_id AND c.slug = {lit(COURSE_SLUG)} AND m.slug IN ({slugs});
COMMIT;
SELECT c.title, c.status, c.planned_modules, count(m.*) FILTER (WHERE m.status = 'published') AS live_modules
FROM public.courses c LEFT JOIN public.modules m ON m.course_id = c.id
WHERE c.slug = {lit(COURSE_SLUG)} GROUP BY c.title, c.status, c.planned_modules;
"""


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "launch/ta/ta_course1.sql")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(build())
    pub = out.with_name(out.stem + "_publish.sql")
    pub.write_text(publish_sql())
    print(f"wrote {out} and {pub}")
