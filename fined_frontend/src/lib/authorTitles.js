// Author job titles and the co-founder slugs, shared by the landing page's
// experts section and the About page so both say the same thing.

// The two co-founders: shown in their own section, never among the experts.
export const FOUNDER_SLUGS = new Set(["anish-pujari", "shravan-mutha"]);

// The advisors, in the order they're shown: on the About page they appear under
// "Guided by" instead of among the experts.
export const ADVISOR_SLUGS = new Set(["shishir-bhartia", "saurabh-mehta"]);

// In the authors table but no article yet, so not shown or counted among the
// experts writing for FinEd. Remove a slug once their first article is out.
const NOT_WRITING_YET = new Set(["saurabh-mehta"]);

// The people who write for FinEd: everyone but the founders and the above.
export function isExpert(author) {
  return Boolean(author?.name) && !FOUNDER_SLUGS.has(author.slug) && !NOT_WRITING_YET.has(author.slug);
}

export const DEFAULT_AUTHOR_TITLE = "Writer at FinEd";

// An author's job title: set by the admin at /admin/authors (authors.title,
// migration 035), or the default when it's empty.
export function authorTitle(author) {
  return (author?.title || "").trim() || DEFAULT_AUTHOR_TITLE;
}

const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
const letters = (s) => clean(s).replace(/[^a-z]/gi, "").toLowerCase();

// The short text to show under an author's name. Some bios just repeat the
// title; then the longer description reads better.
export function authorBlurb(author, title) {
  const bio = clean(author?.bio);
  if (bio && letters(bio) !== letters((title || "").replace(",", ""))) return bio;
  return clean(author?.description);
}
