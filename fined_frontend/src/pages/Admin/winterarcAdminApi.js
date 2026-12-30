// Admin calls for WinterArc referral checks, people and winners
// (backend routes/winterarc_admin.py).
import { request } from "../../services/api";

const post = (path, body) =>
  request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });

export const getReferrals = () => request("/winterarc/admin/referrals");
export const decideReferral = (friendId, decision, reason) =>
  post("/winterarc/admin/referrals/decide", { friend_id: friendId, decision, reason: reason || null });

export const searchPeople = (q) => request(`/winterarc/admin/people?q=${encodeURIComponent(q)}`);
export const getPerson = (id) => request(`/winterarc/admin/people/${id}`);
export const grantPoints = (id, points, reason) => post(`/winterarc/admin/people/${id}/grant`, { points, reason });
export const giftReset = (id, reason) => post(`/winterarc/admin/people/${id}/gift-reset`, { reason });
export const disqualifyPerson = (id, reason) => post(`/winterarc/admin/people/${id}/disqualify`, { reason });
export const reinstatePerson = (id) => post(`/winterarc/admin/people/${id}/reinstate`);

// partner: a partner club key (ecell_rbu, fcc_vjti) for that club's members only
export const getWinners = (week, day, partner = null) => {
  const q = new URLSearchParams();
  if (day) q.set("day", day);
  else if (week) q.set("week", week);
  if (partner) q.set("partner", partner);
  return request(`/winterarc/admin/winners${q.toString() ? `?${q}` : ""}`);
};

// Everyone's mobile number, for the WhatsApp groups (partner: one club only)
export const getPhoneList = (partner = null) =>
  request(`/winterarc/admin/phones${partner ? `?partner=${encodeURIComponent(partner)}` : ""}`);

// Partner clubs: compare a club's member list (never stored) and mark someone a member
export const checkEcpList = (entries, partner) => post("/winterarc/admin/ecp/check", { entries, partner });
export const markEcp = (id, on, partner) => post(`/winterarc/admin/people/${id}/ecp`, { on, partner });

// Prize messages and claims (routes/winterarc_rewards.py)
export const sendRewards = (personIds, prize, note) => post("/winterarc/admin/rewards", { person_ids: personIds, prize, note: note || null });
export const getRewards = () => request("/winterarc/admin/rewards");
export const rewardStep = (id, step) => post(`/winterarc/admin/rewards/${id}/step`, { step });

// ₹199 certificate requests (routes/winterarc_certificate_requests.py)
export const getCertificateRequests = () => request("/winterarc/admin/certificate-requests");
export const certificateRequestStep = (id, step) => post(`/winterarc/admin/certificate-requests/${id}/step`, { step });

// Call list: every member, who has dropped off, and the team's call log
export const getCallList = () => request("/winterarc/admin/call-list");
export const getCalls = (id) => request(`/winterarc/admin/people/${id}/calls`);
export const logCall = (id, outcome, note) => post(`/winterarc/admin/people/${id}/calls`, { outcome, note: note || null });

export const when = (iso) =>
  iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "";

// FinCoins board: every member's coins, richest first (migration 031)
export const getCoinBoard = () => request("/winterarc/admin/coins");

// FinCoins Store (Phase 2 Drop 2): items, weekly stock and what's been redeemed
const put = (path, body) =>
  request(path, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
export const getStoreStock = () => request("/winterarc/admin/store");
export const setStoreStock = (item, weekNo, stock) => put("/winterarc/admin/store/stock", { item, week_no: weekNo, stock });
export const setStoreItemActive = (item, active) => put("/winterarc/admin/store/item", { item, active });
