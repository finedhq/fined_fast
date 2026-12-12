// Money Ladder codes (owner 2026-12-11): the game runs in the browser with no
// sign-in and checks answers there, so the code is made here too. It carries
// the score and a check letter, e.g. "ES60-K7QM". The backend
// (services/winterarc_rush.py parse_game_code) runs the same check before it
// adds the score as Rush points, once per account. It only stops typos and
// casual guessing, not someone who reads this file: the owner accepted that.
export const SCORES = [20, 40, 60, 80, 100];
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const SALT = "fined-esummit-ladder";
export const PENDING_KEY = "fined_game_code";

function check(body) {
  let h = 7;
  for (const ch of body + SALT) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return ALPHA[h % ALPHA.length];
}

export function makeCode(score, rand = Math.random) {
  let body = `ES${score}-`;
  for (let i = 0; i < 3; i++) body += ALPHA[Math.floor(rand() * ALPHA.length)];
  return body + check(body);
}

// "es 60 - k7qm" -> "ES60-K7QM", or "" when it can't be a code
export function cleanGameCode(raw) {
  const s = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = s.match(/^ES(\d{2,3})([A-Z0-9]{4})$/);
  return m ? `ES${m[1]}-${m[2]}` : "";
}

export function scoreOf(code) {
  const c = cleanGameCode(code);
  if (!c) return null;
  const score = Number(c.slice(2, c.indexOf("-")));
  return SCORES.includes(score) && check(c.slice(0, -1)) === c.slice(-1) ? score : null;
}

// The code waiting to be claimed, kept in this browser through sign-in
export function pendingCode() {
  try {
    return cleanGameCode(localStorage.getItem(PENDING_KEY));
  } catch {
    return "";
  }
}

export function setPendingCode(code) {
  try {
    if (code) localStorage.setItem(PENDING_KEY, code);
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    /* private mode: the join form still takes it typed in */
  }
}
