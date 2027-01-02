// The money notebook: one spread a week. Weeks 1 to 5 show Arjun's example
// pages, week 6 is written by the student, later weeks say what is coming.
// Numbers follow from each other: ₹24,000 a month, ₹4,000 saved, ₹50,000 so far.
export const WEEKS = [
  { n: 1, tab: "Budget", title: "My month, on one page", left: { head: "Where ₹24,000* goes", rows: [["Rent and food", "₹11,000"], ["Sent home", "₹3,000"], ["Travel", "₹3,000"], ["Phone and fun", "₹3,000"], ["Saved", "₹4,000"]] }, right: { head: "Emergency fund", lines: ["Things I can't skip: ₹17,000 a month.", "3 months of that = ₹51,000.", "I have ₹50,000. Almost there!"], circle: "₹51,000", later: "Used in week 6: ₹50,000 saved" } },
  { n: 2, tab: "Goals", title: "A laptop, and what it will really cost", left: { head: "Laptop, ₹60,000* today", rows: [["In 18 months", "₹65,500"], ["Save each month", "₹3,640"], ["In 24 months", "₹67,400"], ["Save each month", "₹2,810"]], note: "Prices rising 6%* a year" }, right: { head: "What I decided", lines: ["18 months takes almost all my savings.", "24 months costs ₹1,900 more.", "But it leaves ₹1,190 a month for other things."], circle: "24 months", later: "Used in week 9: a 2-year goal" } },
  { n: 3, tab: "Bank", title: "Two accounts, one job each", left: { head: "My accounts", rows: [["Salary account", "bills, UPI"], ["Second account", "₹50,000, don't touch"], ["Money kept for UPI", "₹5,000"]] }, right: { head: "Payment rules", lines: ["My UPI PIN is only for paying. Never to receive.", "Card switched off for foreign use.", "Read the statement on the 1st."], circle: "the 1st", later: "Used in week 6: where a claim is paid" } },
  { n: 4, tab: "Loans", title: "What I owe, and when", left: { head: "Owed today", rows: [["Credit card bill", "₹2,400"], ["Due date", "the 5th"], ["Card limit", "₹30,000"], ["Other loans", "none"]] }, right: { head: "My card rule", lines: ["Pay the full bill, every month.", "If I can't pay it in full, I don't swipe.", "Check my credit report once a year."], circle: "full bill", later: "Used in week 15: what I owe" } },
  { n: 5, tab: "Fraud", title: "If something goes wrong", left: { head: "Call first, think later", rows: [["Money stolen online", "1930"], ["Report it at", "cybercrime.gov.in"], ["Tell the bank", "same day"]] }, right: { head: "Before I trust anyone", lines: ["Is the adviser registered with SEBI?", "Fixed high returns? Walk away.", "Bank won't fix it in 30 days? RBI Ombudsman."], circle: "1930", later: "Used in week 15: who I call first" } },
  { n: 6, tab: "Insurance", title: "What I can't pay for alone" },
  { n: 7, tab: "Salary", title: "My salary and my tax", next: "Your take-home pay, and the tax for the year." },
  { n: 8, tab: "Later life", title: "Money for when I stop working", next: "What goes into EPF, PPF or NPS, and from which year." },
  { n: 9, tab: "Risk", title: "Which money can take a risk?", next: "Each goal from week 2, with the years you have for it." },
  { n: 10, tab: "Funds", title: "Funds I understand", next: "One fund factsheet, read line by line." },
  { n: 11, tab: "Safe", title: "The steady part", next: "Deposits, bonds and gold: what is left after inflation and tax." },
  { n: 12, tab: "Shares", title: "How I would place an order", next: "What you would check before buying a share." },
  { n: 13, tab: "Company", title: "One company, on one page", next: "Three numbers from its statements, in your own words." },
  { n: 14, tab: "Habits", title: "My rules for bad days", next: "What you will do when prices fall, or a reel says buy now." },
  { n: 15, tab: "My plan", title: "My money plan", next: "All these pages come together on one. You explain it in a short online viva." },
];
export const ASK = [
  { id: "covered", q: "Am I covered today? By whom?", a: "Is Arjun covered today? By whom?", help: "Family, college or office. \"I need to ask\" is fine.", arjun: "His office* covers him. It ends if he leaves the job." },
  { id: "depends", q: "Who lives on my income?", a: "Who lives on his income?", help: "Today, and in five years.", arjun: "His parents earn today. In five years, his mother may not." },
  { id: "loss", q: "Which loss could I not pay for myself?", a: "Which loss could he not pay for himself?", help: "Use the gap you just worked out.", arjun: "Use the gap you just worked out." },
  { id: "check", q: "Three lines I will check in any policy", a: "Three lines he should check in any policy", help: "Think back to the policy sheet.", arjun: "Think back to Nirmal Health*." },
  { id: "nominee", q: "My nominee (relation only, no names)", a: "His nominee (relation only, no names)", help: "", arjun: "", short: true },
  { id: "next", q: "My next step, and by when", a: "His next step, and by when", help: "One small thing, with a date.", arjun: "One small thing, with a date.", short: true },
];
export const ARJUN = { have: 50000, cover: 200000, bill: 360000 };
