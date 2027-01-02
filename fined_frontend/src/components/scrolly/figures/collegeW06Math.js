// College course, Week 6 (Insurance): the sums behind the figures, the
// worksheet and the game. Order of cuts in our sample policies: items the
// policy never pays, extra room rent, co-pay, then the cover limit.
export const inr = (v) => `${v < 0 ? "−" : ""}₹${Math.round(Math.abs(v)).toLocaleString("en-IN")}`;

/** What a health policy pays on a bill, and where the rest goes. */
export function claim({ bill, notPaid = 0, roomRate = 0, roomLimit = Infinity, days = 0, copay = 0, cover = Infinity, waiting = false }) {
  const roomCut = Math.max(0, roomRate - roomLimit) * days;
  const approved = bill - notPaid - roomCut;
  const share = (approved * copay) / 100;
  const afterShare = approved - share;
  const insurer = waiting ? 0 : Math.min(afterShare, cover);
  return { bill, notPaid, roomCut, approved, share, overLimit: waiting ? 0 : afterShare - insurer, insurer, patient: bill - insurer };
}

export const POOL = { size: 100, me: 54, sick: 3, bill: 200000, price: 7500, guesses: [600, 6000, 20000, 60000], years: [[11, 46, 87], [4, 32, 70], [19, 63, 89], [7, 54, 76], [15, 41, 98]] };
export const poolShare = (p) => (p.sick * p.bill) / p.size;

export const BILL_LINES = [
  { id: "room", label: "Room, 5 days × ₹6,000", amount: 30000 },
  { id: "surgery", label: "Surgery and doctors", amount: 80000 },
  { id: "meds", label: "Medicines and tests", amount: 25000 },
  { id: "items", label: "Gloves, masks, throwaway items", amount: 15000 },
];
export const POLICY_A = { cover: 300000, roomLimit: 4000, roomRate: 6000, days: 5, copay: 10, notPaid: 15000, wait: 24 };
export const PREMIUMS = { both: 6000, noShare: 6900, noRoom: 7200, none: 8100 };
export const premiumFor = (noShare, noRoom) => PREMIUMS[noShare ? (noRoom ? "none" : "noShare") : noRoom ? "noRoom" : "both"];
export const claimA = ({ noShare = false, noRoom = false, waiting = false } = {}) =>
  claim({ bill: 150000, notPaid: POLICY_A.notPaid, roomRate: POLICY_A.roomRate, roomLimit: noRoom ? Infinity : POLICY_A.roomLimit, days: POLICY_A.days, copay: noShare ? 0 : POLICY_A.copay, cover: POLICY_A.cover, waiting });
/** The same big bill under three covers. No co-pay, and every item is covered. */
export const BIG_COVERS = [{ cover: 300000, price: 6900 }, { cover: 500000, price: 8600 }, { cover: 1000000, price: 10800 }];
export const claimBig = (cover = 300000) => claim({ bill: 360000, cover });
/** One year of the pool: money in, bills paid, and what is left for the insurer. */
export const poolYear = (p) => ({ in: p.size * p.price, bills: p.sick * p.bill, rest: p.size * p.price - p.sick * p.bill });
