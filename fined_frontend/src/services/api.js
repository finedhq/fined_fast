import { getAuthToken } from "../lib/axios";

const rawBase = (import.meta.env.VITE_API_URL || "http://localhost:8000").trim();
const API_BASE_URL = rawBase.endsWith("/api")
  ? rawBase
  : `${rawBase.replace(/\/+$/, "")}/api`;

export async function request(path, options = {}) {
  const fallbackToken = await getAuthToken();
  const headers = {
    ...(options.headers || {}),
  };
  if (fallbackToken && !headers.Authorization && !headers.authorization) {
    headers.Authorization = `Bearer ${fallbackToken}`;
  }
  options.headers = headers;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, options);
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detail = typeof data === "object" ? data.detail || JSON.stringify(data) : data;
    const err = new Error(detail || `Request failed with status ${response.status}`);
    err.status = response.status;
    throw err;
  }

  return data;
}

const articleCache = new Map();
const singleArticleCache = new Map();
const adjacentArticlesCache = new Map();
const authorProfileCache = new Map();
const CACHE_TTL_MS = 1000 * 60 * 10; // 10 minutes cache for instant navigation & reading

const STORAGE_KEY_ARTICLES = "fined_articles_cache_v2";

export function getLocalCachedArticles() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY_ARTICLES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // sessionStorage unavailable
  }
  return null;
}

export function setLocalCachedArticles(articles) {
  try {
    if (Array.isArray(articles) && articles.length > 0) {
      sessionStorage.setItem(STORAGE_KEY_ARTICLES, JSON.stringify(articles));
    }
  } catch {
    // ignore
  }
}

export function getCachedArticle(slug) {
  if (!slug) return null;
  const entry = singleArticleCache.get(slug);
  if (entry && entry.data && entry.data.content) {
    return entry.data;
  }
  try {
    const localArticles = getLocalCachedArticles();
    if (Array.isArray(localArticles)) {
      const found = localArticles.find((a) => a.slug === slug);
      if (found && found.content) {
        singleArticleCache.set(slug, { data: found, timestamp: Date.now() });
        return found;
      }
    }
  } catch (e) {
    // ignore
  }
  return null;
}

export function clearArticleCache() {
  articleCache.clear();
  singleArticleCache.clear();
  adjacentArticlesCache.clear();
  try {
    sessionStorage.removeItem(STORAGE_KEY_ARTICLES);
  } catch {
    // ignore
  }
}

export async function prefetchArticle(slug) {
  if (!slug || singleArticleCache.has(slug)) return;
  try {
    const data = await request(`/articles/slug/${slug}`, { method: "GET" });
    singleArticleCache.set(slug, { data, timestamp: Date.now() });
  } catch {
    // Ignore prefetch errors silently
  }
}

// Blogs are promotional/SEO posts. They only show under their own tag (/tags/blogs),
// so untagged article lists (All feed, homepage, dashboard) leave them out.
// The backend already does this; this also covers older backends and cached data.
export const BLOGS_TAG = "Blogs";
export const isBlogArticle = (article) => (article?.tag || "").toLowerCase() === BLOGS_TAG.toLowerCase();

function withoutBlogs(data) {
  if (Array.isArray(data)) return data.filter((a) => !isBlogArticle(a));
  if (data && Array.isArray(data.articles)) {
    return { ...data, articles: data.articles.filter((a) => !isBlogArticle(a)) };
  }
  return data;
}

export async function fetchArticles({ limit = 30, offset = 0, tag = null } = {}) {
  const cacheKey = `articles-${limit}-${offset}-${tag || "all"}`;
  
  if (articleCache.has(cacheKey)) {
    const { data, timestamp } = articleCache.get(cacheKey);
    if (Date.now() - timestamp < CACHE_TTL_MS) {
      return data;
    }
  }

  const params = new URLSearchParams();
  if (limit) params.append("limit", limit);
  if (offset) params.append("offset", offset);
  if (tag) params.append("tag", tag);
  const queryStr = params.toString() ? `?${params.toString()}` : "";

  let data = await request(`/articles${queryStr}`, {
    method: "GET",
  });
  if (!tag) data = withoutBlogs(data);

  const now = Date.now();
  
  // Prime single article cache only if content is present
  const articles = Array.isArray(data) ? data : (data.articles || []);
  articles.forEach(article => {
    if (article.slug && article.content) {
      singleArticleCache.set(article.slug, { data: article, timestamp: now });
    }
  });

  articleCache.set(cacheKey, { data, timestamp: now });
  if (offset === 0 && (!tag || tag === "all")) {
    setLocalCachedArticles(articles);
  }
  
  return data;
}

export async function fetchArticleBySlug(slug, { force = false } = {}) {
  if (!force && singleArticleCache.has(slug)) {
    const { data, timestamp } = singleArticleCache.get(slug);
    if (Date.now() - timestamp < CACHE_TTL_MS) {
      return data;
    }
  }

  const data = await request(`/articles/slug/${slug}`, {
    method: "GET",
  });
  
  singleArticleCache.set(slug, { data, timestamp: Date.now() });
  return data;
}

export async function fetchAdjacentArticles(slug) {
  if (adjacentArticlesCache.has(slug)) {
    const { data, timestamp } = adjacentArticlesCache.get(slug);
    if (Date.now() - timestamp < CACHE_TTL_MS) {
      return data;
    }
  }

  const data = await request(`/articles/adjacent/${slug}`, {
    method: "GET",
  });
  adjacentArticlesCache.set(slug, { data, timestamp: Date.now() });
  return data;
}

export async function fetchRelatedArticles(slug, limit = 3) {
  try {
    return await request(`/articles/related/${slug}?limit=${limit}`, {
      method: "GET",
    });
  } catch (err) {
    console.warn("Failed to fetch related articles, falling back to general list:", err);
    try {
      const data = await fetchArticles({ limit: 6 });
      const articles = Array.isArray(data) ? data : (data.articles || []);
      return articles.filter(a => a.slug !== slug).slice(0, limit);
    } catch {
      return [];
    }
  }
}

export async function postArticle(formData) {
  const result = await request("/articles/add", {
    method: "POST",
    body: formData,
  });
  clearArticleCache();
  return result;
}

export function fetchAdminArticles({ limit = 50, offset = 0, status = "all" } = {}) {
  const query = new URLSearchParams();
  if (limit) query.append("limit", limit);
  if (offset) query.append("offset", offset);
  if (status && status !== "all") query.append("status_filter", status);
  return request(`/articles/admin/all?${query.toString()}`, {
    method: "GET",
  });
}

export function uploadArticleImage(formData) {
  return request("/articles/upload-image", {
    method: "POST",
    body: formData,
  });
}

export async function deleteArticle(id) {
  const result = await request(`/articles/${id}`, {
    method: "DELETE",
  });
  clearArticleCache();
  return result;
}

export function sendNewsletter(data) {
  return request("/admin/newsletters", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
}

export function sendContactQuery(name, email, message) {
  return request("/contact/user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, message }),
  });
}

export function sendFeedback(form) {
  return request("/home/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ form }),
  });
}

export function getCourses() {
  return request("/courses/getall", {
    method: "GET",
  });
}

export function getCourseDetails(courseId, email) {
  return request(`/courses/course/${courseId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email || "" }),
  });
}

export function addCard(payload) {
  return request("/courses/cards/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// ── Admin course authoring (draft courses only; the backend enforces it) ──

export function editCard(cardId, changes) {
  return request(`/courses/cards/${cardId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
}

export function deleteCard(cardId) {
  return request(`/cards/${cardId}`, { method: "DELETE" });
}

export function getModuleCards(moduleId) {
  return request(`/cards/${moduleId}/getall`, { method: "GET" });
}

export function getCourseModules(courseId) {
  return request(`/modules/course/${courseId}`, { method: "GET" });
}

export function getAdminCourses() {
  return request("/courses/admin/all", { method: "GET" });
}

// Admin-only list of content sources: the links behind facts and numbers in
// course content (backend routes/sources.py). Learners never see these.
export function getSources(moduleId) {
  const query = moduleId ? `?module_id=${encodeURIComponent(moduleId)}` : "";
  return request(`/sources${query}`, { method: "GET" });
}

export function addSource(source) {
  return request("/sources", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(source),
  });
}

export function editSource(sourceId, changes) {
  return request(`/sources/${sourceId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
}

export function deleteSource(sourceId) {
  return request(`/sources/${sourceId}`, { method: "DELETE" });
}

export function getModuleBundle(courseId, moduleId, email) {
  return request(`/courses/course/${courseId}/module/${moduleId}/bundle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email || "" }),
  });
}

export function getCard(courseId, moduleId, cardId, email) {
  return request(`/courses/course/${courseId}/module/${moduleId}/card/${cardId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email || "" }),
  });
}

export function updateCard(courseId, moduleId, cardId, body) {
  return request(`/courses/course/${courseId}/module/${moduleId}/card/${cardId}/updateCard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function getBundleByCardSlug(cardSlug, email) {
  return request(`/courses/card/${cardSlug}/bundle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email || "" }),
  });
}

// Newsletter sign-up (signed-in users; saved against their account).
export function saveNewsletterEmail(email, enteredEmail) {
  return request("/articles/saveemail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, enteredEmail }),
  });
}

// Public: Module 1 of the stock-market course, for visitors who aren't signed in.
export function getSampleModule() {
  return request("/courses/sample-module", { method: "GET" });
}

export function updateCardBySlug(cardSlug, body) {
  return request(`/courses/card/${cardSlug}/updateCard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// The course test (Module 12): clear the learner's answers so they can take it
// again, when they finished it below its pass mark (never pays stars twice).
export function retakeTest(moduleSlugOrId) {
  return request(`/courses/module/${moduleSlugOrId}/retake-test`, { method: "POST" });
}

// One try at a quick check in a graded course module (FinCoins 10 / 5 / 2).
// The answer key and explanation come back once the question is finished.
export function answerCourseQuestion(moduleSlugOrId, cardId, answer) {
  return request(`/courses/module/${moduleSlugOrId}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ card_id: cardId, answer }),
  });
}

export function fetchAuthors() {
  return request("/authors/");
}

// Admin: change an author's job title ("" clears it back to the default).
export function editAuthorTitle(authorId, title) {
  return request(`/authors/${authorId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
}

export async function fetchAuthorDetails(slug, { limit = 12, offset = 0 } = {}) {
  const cacheKey = `author-${slug}-${limit}-${offset}`;
  if (authorProfileCache.has(cacheKey)) {
    const { data, timestamp } = authorProfileCache.get(cacheKey);
    if (Date.now() - timestamp < CACHE_TTL_MS) {
      return data;
    }
  }

  const data = await request(`/authors/${slug}?limit=${limit}&offset=${offset}`);
  authorProfileCache.set(cacheKey, { data, timestamp: Date.now() });
  return data;
}


export function joinWaitlist(email) {
  return request("/home/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
}

export function fetchPersonalLens(articleId, answers) {
  return request("/personal-lens", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      article_id: articleId,
      answers: answers
    }),
  });
}

export function fetchArticleQuestions(articleId) {
  return request(`/personal-lens/questions/${articleId}`, {
    method: "GET",
  });
}

export function fetchArticleIndexExport() {
  return request("/admin/article-index-export", {
    method: "GET",
  });
}

const leaderboardCache = new Map();
const LEADERBOARD_CACHE_TTL_MS = 1000 * 60 * 3; // 3 minutes

export async function getLeaderboard(timeframe = "all_time", { force = false } = {}) {
  const cacheKey = `leaderboard_${timeframe}`;
  if (!force && leaderboardCache.has(cacheKey)) {
    const { data, timestamp } = leaderboardCache.get(cacheKey);
    if (Date.now() - timestamp < LEADERBOARD_CACHE_TTL_MS) {
      return data;
    }
  }

  try {
    const data = await request(`/home/leaderboard?timeframe=${timeframe}`, {
      method: "GET",
    });
    if (data && Array.isArray(data)) {
      leaderboardCache.set(cacheKey, { data, timestamp: Date.now() });
    }
    return data;
  } catch (err) {
    console.warn("Failed to fetch leaderboard from API, fallback to default rankings:", err);
    if (leaderboardCache.has(cacheKey)) {
      return leaderboardCache.get(cacheKey).data;
    }
    return null;
  }
}

export function notifyRewardInterest(email) {
  return request("/home/rewards/notify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
}

export function claimEarnCoins(action, coins, email) {
  return request("/home/earn-fincoins", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, coins, email }),
  });
}

export function getUserProfile(token) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return request("/v1/users/me", {
    method: "GET",
    headers,
  });
}

export function updateUserProfile(payload, token) {
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return request("/v1/users/me", {
    method: "PATCH",
    headers,
    body: JSON.stringify(payload),
  });
}

export const fetchUserProfile = getUserProfile;

export { API_BASE_URL };



// WinterArc waitlist (public, no login). `form` holds the sign-up fields plus
// the first-touch source from utils/attribution.
export function joinWinterArcWaitlist(form) {
  return request("/winterarc/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });
}

// WinterArc daily engine (routes/winterarc_days.py). Errors carry `status`:
// 403 = not on the WinterArc list, 423 = that day isn't open yet.
// Light: joined?, today's day and whether it's done (navbar, landing, dashboard)
export function getWinterArcStatus() {
  return request("/winterarc/status");
}

export function getWinterArcMe() {
  return request("/winterarc/me");
}

// A member's mobile number, for prizes and the WinterArc WhatsApp groups
export function saveWinterArcPhone(phone) {
  return request("/winterarc/phone", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
}

export function getWinterArcDay(day) {
  return request(`/winterarc/days/${day}`);
}

export function answerWinterArcQuestion(day, cardId, answer) {
  return request(`/winterarc/days/${day}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ card_id: cardId, answer }),
  });
}

// WinterArc points for an article / course module page: `open` starts its
// minimum time and says what it pays ({ open: false } for anyone not on
// WinterArc); `claim` collects them once it's read. Days 1-10: +3 once a day.
// Day 11 on: each item once, after its minimum time, within the hourly limit.
export function openWinterArcContent(kind, ref) {
  return request("/winterarc/content/open", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, ref }),
  });
}

export function claimWinterArcBonus(kind, ref) {
  return request("/winterarc/bonus", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, ref }),
  });
}

export function tickWinterArcAction(day, done) {
  return request(`/winterarc/days/${day}/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ done }),
  });
}

export function getWinterArcCalendar() {
  return request("/winterarc/admin/calendar");
}

// Admin: published articles, and the bonus article picked for each day
export function getWinterArcArticleOptions() {
  return request("/winterarc/admin/articles");
}

export function setWinterArcDayArticle(day, slug) {
  return request(`/winterarc/admin/day-articles/${day}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug: slug || null }),
  });
}

// Admin home: site-wide numbers (routes/admin_overview.py, read only)
export function getAdminOverview() {
  return request("/admin/overview");
}

export function getAdminCourseFunnel(courseId) {
  return request(`/admin/funnel/${encodeURIComponent(courseId)}`);
}

export function getWinterArcMetrics() {
  return request("/winterarc/admin/metrics");
}

// partner: a partner club key for that club's referral prize (to 12 Dec)
export function getWinterArcReferralContest(contest, partner = null) {
  const q = new URLSearchParams();
  if (contest) q.set("contest", contest);
  if (partner) q.set("partner", partner);
  return request(`/winterarc/admin/referral-contest${q.toString() ? `?${q}` : ""}`);
}

export function spendWinterArcReset(day) {
  return request("/winterarc/resets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ day }),
  });
}

// board: a partner club key (ecell_rbu, fcc_vjti) for that club's members only
// week: 1-5, "today" for today's board, or null for the final board
export function getWinterArcLeaderboard(week, board) {
  const q = new URLSearchParams();
  if (week === "today") q.set("today", "true");
  else if (week) q.set("week", week);
  if (board) q.set("board", board);
  return request(`/winterarc/leaderboard${q.toString() ? `?${q}` : ""}`);
}

// Phase 2 (from 16 Dec): my FinCoins and the FinEd Rewards store, with how
// many coins each reward still needs (needs migration 030; enabled: false
// until then)
export function getWinterArcWallet() {
  return request("/winterarc/wallet");
}

// Ask to buy the WinterArc certificate (₹199): the team sends the UPI QR and
// unlocks it once paid (migration 038): { ok, wallet }
export function requestWinterArcCertificate() {
  return request("/winterarc/certificate/request", { method: "POST" });
}

// Spend FinCoins on a store reward (Phase 2 Drop 2): { ok, message, wallet, certificate }
export function redeemFinCoins(item) {
  return request("/winterarc/store/redeem", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ item }),
  });
}

// Public: latest redemptions (first name, college, reward)
export function getFinCoinsFeed() {
  return request("/winterarc/store/feed");
}

// The signed-in member's own place: overall rank and points to the next
// person up, today's rank, and the days they topped (hub rank card + share card)
export function getWinterArcStanding() {
  return request("/winterarc/standing");
}

// A partner club's referral prize (most friends by 12 Dec), its members only
// The Avalanche Award race for everyone: one referral contest ('nov' or
// 'dec'; empty = the one running now), top 50 by friends who count.
export function getWinterArcReferralBoard(contest) {
  return request(`/winterarc/referrals/leaderboard${contest ? `?contest=${encodeURIComponent(contest)}` : ""}`);
}

export function getWinterArcPartnerReferrals(partner) {
  return request(`/winterarc/partners/${encodeURIComponent(partner)}/referrals`);
}

// WinterArc prizes (routes/winterarc_rewards.py): the signed-in person's
// prizes, and leaving a phone number so the FinEd team can call about one.
export function getMyWinterArcRewards() {
  return request("/winterarc/rewards");
}

// Everyone the team has told they've won: leaderboard name and prize only.
// Open to anyone (shown on the leaderboard and hub).
export function getWinterArcWinners() {
  return request("/winterarc/winners");
}

export function claimWinterArcReward(id, phone, consent) {
  return request(`/winterarc/rewards/${id}/claim`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, consent }),
  });
}

// Referral Rush (routes/winterarc_rush.py, 9-13 Dec): my Rush points, friends
// and vouchers, and redeeming one (it then shows on /winterarc/rewards).
export function getWinterArcRush() {
  return request("/winterarc/rush");
}

export function redeemWinterArcVoucher(voucher) {
  return request("/winterarc/rush/redeem", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ voucher }),
  });
}

// Money Ladder (/play, migration 028): my game code; its score becomes Rush points once
export function claimWinterArcGame(code) {
  return request("/winterarc/rush/game", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
}

// Admin: stock left and every redemption
export function getWinterArcRushAdmin() {
  return request("/winterarc/admin/rush");
}

// Referral Rush story bonus (migration 026)
export function sendWinterArcRushStory(handle, card) {
  return request("/winterarc/rush/story", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ handle, card }),
  });
}

export function getWinterArcRushStories() {
  return request("/winterarc/admin/rush/stories");
}

export function decideWinterArcRushStory(email, decision, reason) {
  return request("/winterarc/admin/rush/stories/decide", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, decision, reason }),
  });
}
