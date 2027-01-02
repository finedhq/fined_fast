// The Bad Luck Wheel: prices, events and sums (Week 6 plan, approved rules).
// Pure functions. A seed fixes a student's spins, so a refresh can't change
// their luck and a teacher can replay the same round.
export const START = 50000;
export const BUDGET = 12000;
export const DEBT_RATE = 0.05;
export const ROUNDS = { 1: { save: 12000, certain: false }, 2: { save: 8000, certain: true } };
export const COVERS = [
  { id: "basic", name: "Health, basic", price: 7500, pays: "80% of a hospital bill, up to ₹3,00,000" },
  { id: "full", name: "Health, full", price: 9500, pays: "The whole approved bill, up to ₹5,00,000" },
  { id: "scooter", name: "Scooter damage and theft", price: 4300, pays: "Repairs above ₹1,000, and theft in full" },
  { id: "phone", name: "Phone", price: 2200, pays: "Repairs above ₹1,000" },
  { id: "life", name: "Life", price: 4000, pays: "Pays his family if he dies" },
];
export const EVENTS = [
  { id: "none", name: "Nothing happens", slots: 68, bill: 0 },
  { id: "doctor", name: "Doctor visit", slots: 16, bill: 1000 },
  { id: "phone", name: "Phone breaks", slots: 8, bill: 6000 },
  { id: "repair", name: "Scooter repair", slots: 6, bill: 8000 },
  { id: "theft", name: "Scooter stolen", slots: 1, bill: 50000 },
  { id: "hospital", name: "Serious hospital stay", slots: 1, bill: 200000 },
];
export const eventById = (id) => EVENTS.find((e) => e.id === id);
export const priceOf = (covers) => covers.reduce((s, id) => s + COVERS.find((c) => c.id === id).price, 0);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Twelve events. Round 2 always holds one theft or hospital stay. */
export function makeSpins(seed, certain) {
  const r = rng(seed);
  const spins = Array.from({ length: 12 }, () => {
    let x = r() * 100;
    return (EVENTS.find((e) => (x -= e.slots) < 0) || EVENTS[0]).id;
  });
  if (certain && !spins.some((e) => e === "theft" || e === "hospital")) spins[Math.floor(r() * 12)] = r() < 0.5 ? "hospital" : "theft";
  return spins;
}

export function pays(eventId, covers) {
  const { bill } = eventById(eventId);
  if (eventId === "hospital") return covers.includes("full") ? Math.min(bill, 500000) : covers.includes("basic") ? Math.min(bill * 0.8, 300000) : 0;
  if (eventId === "theft") return covers.includes("scooter") ? bill : 0;
  if (eventId === "repair") return covers.includes("scooter") ? bill - 1000 : 0;
  if (eventId === "phone") return covers.includes("phone") ? bill - 1000 : 0;
  return 0;
}

/** Plays `upto` spins. `years` = covers picked for each of the 3 years. */
/** What a debt grows by in one season. Nothing when he has money. */
export const interestOn = (money) => (money < 0 ? money - Math.round(money * (1 + DEBT_RATE)) : 0);

export function play(spins, years, save, upto = spins.length) {
  let money = START;
  let low = START;
  let premiums = 0;
  let own = 0;
  let paid = 0;
  const log = [];
  for (let q = 0; q < upto; q += 1) {
    const covers = years[Math.floor(q / 4)] || [];
    if (q % 4 === 0) {
      const p = priceOf(covers);
      premiums += p;
      money -= p;
    }
    money -= interestOn(money);
    const { bill } = eventById(spins[q]);
    const cover = pays(spins[q], covers);
    money += save - bill + cover;
    own += bill - cover;
    paid += cover;
    low = Math.min(low, money);
    log.push({ q, event: spins[q], bill, cover, own: bill - cover, money });
  }
  return { money, low, premiums, own, paid, total: premiums + own, log };
}

/** What the round would have cost with no cover at all. */
export const withoutCover = (spins) => spins.reduce((s, id) => s + eventById(id).bill, 0);

/** 100 other Arjuns with the same covers, at normal odds. The count comes from
 *  4,000 simulated lives, so a small sample can't mislead. True = had to borrow. */
export function hundred(years, save, runs = 4000) {
  let borrowed = 0;
  for (let i = 0; i < runs; i += 1) if (play(makeSpins(606 + i * 2654435761, false), years, save).low < 0) borrowed += 1;
  const bad = Math.round((borrowed / runs) * 100);
  return Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100 < bad);
}

/** Three amounts to choose from when a bill lands, smallest first. */
export function payChoices(eventId, covers) {
  const { bill } = eventById(eventId);
  const right = pays(eventId, covers);
  const all = new Set([right, 0, bill]);
  for (const x of [bill * 0.8, bill - 1000, bill / 2]) if (all.size < 3) all.add(x);
  return [...all].sort((a, b) => a - b);
}

export const CLAIMS = [
  { id: "A", title: "Dengue, 20 days after buying", bill: 60000, detail: "Hospital bill ₹60,000*.", answer: 0, why: "Illness claims are not paid in the first 30 days." },
  { id: "B", title: "Broken arm in a fall, 20 days after buying", bill: 90000, detail: "Bill ₹90,000*, with ₹5,000* of throwaway items. Room within the limit.", answer: 76500, why: "Accidents are covered from the start. ₹90,000 minus ₹5,000 is ₹85,000. Take off his 10% share." },
  { id: "C", title: "Hernia surgery in month 30", bill: 120000, detail: "Bill ₹1,20,000*, with ₹8,000* of throwaway items. Room ₹5,000* a day for 2 days.", answer: 99000, why: "The 24 months are over. Take off ₹8,000, then ₹2,000 of extra room rent. That leaves ₹1,10,000. Take off his 10% share." },
];
