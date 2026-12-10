// Referral Rush: how close each referrer is to each voucher, for the admin
// Referral checks page. Built from what that page already loads:
//   referrals    GET /winterarc/admin/referrals (r.rush, r.status, referrer)
//   redemptions  GET /winterarc/admin/rush (email, voucher, cost)
//   vouchers     GET /winterarc/admin/rush (key, name, cost)
// "Points now" is what they can spend (approved x 10 minus what they spent),
// matching the member's own Rush card. "If you approve" adds the friends
// that are ready to check now. "Waiting" friends joined but have no finished
// day yet (they can still count until 12 Dec ends).
// stories (GET /winterarc/admin/rush/stories, optional): an approved story
// is worth one friend; one waiting for its check counts as "ready".
export function rushStandings(referrals, redemptions, vouchers, pointsEach = 10, stories = []) {
  const people = new Map();
  for (const r of referrals || []) {
    if (!r.rush || !r.referrer_email) continue;
    const key = r.referrer_email.toLowerCase();
    if (!people.has(key)) {
      people.set(key, { email: r.referrer_email, name: r.referrer_name, id: r.referrer_id,
                        approved: 0, ready: 0, waiting: 0, late: 0, rejected: 0 });
    }
    const p = people.get(key);
    if (p[r.status] != null) p[r.status] += 1;
  }
  for (const st of stories || []) {
    if (st.status !== "approved" && st.status !== "waiting") continue;
    const key = (st.email || "").toLowerCase();
    if (!people.has(key)) {
      people.set(key, { email: st.email, name: st.name, id: null,
                        approved: 0, ready: 0, waiting: 0, late: 0, rejected: 0 });
    }
    people.get(key)[st.status === "approved" ? "approved" : "ready"] += 1;
  }

  const spentBy = new Map();
  for (const x of redemptions || []) {
    const key = (x.email || "").toLowerCase();
    if (!spentBy.has(key)) spentBy.set(key, []);
    spentBy.get(key).push(x);
  }

  const rows = [...people.values()].map((p) => {
    const mine = spentBy.get(p.email.toLowerCase()) || [];
    const spent = mine.reduce((s, x) => s + (x.cost || 0), 0);
    const points = p.approved * pointsEach - spent;
    const ifApproved = points + p.ready * pointsEach;
    const redeemed = new Set(mine.map((x) => x.voucher));
    const goals = (vouchers || []).map((v) => {
      if (redeemed.has(v.key)) return { key: v.key, name: v.name, state: "redeemed" };
      if (points >= v.cost) return { key: v.key, name: v.name, state: "ready" };
      const short = v.cost - points;
      return { key: v.key, name: v.name, state: "short", points: short,
               friends: Math.ceil(short / pointsEach), afterChecks: Math.max(0, v.cost - ifApproved) };
    });
    return { ...p, spent, points, ifApproved, goals };
  });

  // Closest first: who could hold the most points once the ready ones are checked
  rows.sort((a, b) => b.ifApproved - a.ifApproved || b.points - a.points || b.waiting - a.waiting);
  return rows;
}
