// The weekly quiz: ten situations, each in two versions. The second attempt
// uses version 2, with new numbers or a new case. `right` is the option index.
const q = (text, options, right, why) => ({ text, options, right, why });
export const QUIZ = [
  [
    q("A group of 500 people expects 5 hospital bills of ₹1,00,000* this year. Ignoring the insurer's costs, what does each person pay?", ["₹500", "₹1,000", "₹5,000", "₹20,000"], 1, "5 bills make ₹5,00,000. Shared by 500 people, that is ₹1,000 each. ₹20,000 is the total cost shared by only 25 people."),
    q("A group of 400 people expects 6 hospital bills of ₹1,00,000* this year. Ignoring the insurer's costs, what does each person pay?", ["₹250", "₹6,000", "₹1,500", "₹15,000"], 2, "6 bills make ₹6,00,000. Shared by 400 people, that is ₹1,500 each. ₹6,000 would be right for a group of only 100."),
  ],
  [
    q("Arjun paid ₹8,000* for health cover and made no claim this year. What did he get for it?", ["Nothing, so he should stop", "A refund next year", "Extra savings with the insurer", "Protection from a big bill all year"], 3, "He was covered every day of the year. He just didn't need it. A health policy doesn't save his money for him or pay it back at the end."),
    q("Arjun's sister says, \"I've paid for health cover for three years and never claimed. I've lost that money.\" What is the best reply?", ["You were covered for three years", "The insurer owes it back to you", "It is saved for your next claim", "You should have claimed something"], 0, "Her money bought three years of cover. It isn't a savings account, so it isn't waiting for her. Claiming without a real need would be fraud."),
  ],
  [
    q("Arjun can afford only one of these. Which protects him from the loss he could least handle?", ["Health cover for a ₹2,00,000* hospital stay", "Phone cover for a ₹6,000* screen", "An extended warranty on ₹2,000* earphones", "Cover for ₹1,000* doctor visits"], 0, "₹2,00,000 could empty his savings and leave him in debt. He can save up for the other three. They happen more often, but none of them would sink him."),
    q("Arjun has ₹50,000* saved. Which loss makes the most sense to insure?", ["A lost ₹900* water bottle", "A ₹5,000* laptop battery", "A theft of his ₹70,000* scooter", "A ₹1,200* dental check"], 2, "The scooter costs more than all his savings. He could pay for the battery himself, even though it hurts, so cover helps less there."),
  ],
  [
    q("A hospital bill is ₹1,00,000*. Items worth ₹10,000* are not covered, and Arjun has a 20% co-pay. What does the insurer pay?", ["₹90,000", "₹80,000", "₹72,000", "₹70,000"], 2, "Take off the ₹10,000 first. Then take 20% off the ₹90,000 that is left. ₹70,000 comes from taking 20% of the whole bill."),
    q("A hospital bill is ₹1,50,000*. Items worth ₹10,000* are not covered, and Arjun has a 10% co-pay. What does the insurer pay?", ["₹1,40,000", "₹1,26,000", "₹1,25,000", "₹1,35,000"], 1, "Take off the ₹10,000 first. Then take 10% off the ₹1,40,000 that is left. ₹1,25,000 comes from taking 10% of the whole bill."),
  ],
  [
    q("Arjun's policy pays up to ₹4,00,000* with no co-pay. His approved bill is ₹4,75,000*. What does he pay himself?", ["Nothing", "₹75,000", "₹47,500", "₹4,75,000"], 1, "The insurer stops at ₹4,00,000, so he pays the other ₹75,000. Going over the limit doesn't cancel the claim, so he never owes it all."),
    q("Arjun's policy pays up to ₹5,00,000* with no co-pay. His approved bill is ₹4,20,000*. What does he pay himself?", ["₹80,000", "₹42,000", "₹4,20,000", "Nothing"], 3, "The approved bill is below his limit and there is no co-pay, so the insurer pays all of it. The ₹80,000 is only the cover he didn't use."),
  ],
  [
    q("Arjun had asthma as a child. The health form asks about past illnesses. What is the safest choice?", ["Write it down, even if the price rises", "Leave it out, because he feels fine now", "Mention it only when he claims", "Let the agent decide"], 0, "The insurer can refuse a claim if it finds he hid an illness. Feeling fine now doesn't answer a question about the past. He signs the form, so the agent's choice becomes his problem."),
    q("The agent says, \"Leave out your old knee surgery, nobody checks.\" What should Arjun do?", ["Leave it out, the agent knows best", "Write it on the form anyway", "Leave it out and tell the hospital later", "Pay the agent to fix the form"], 1, "It is Arjun's form and his claim. If records show the surgery later, the insurer can say he hid it. Telling the hospital doesn't tell the insurer."),
  ],
  [
    q("Arjun's policy has a 30-day wait for illness, but not for accidents. He bought it 20 days ago. Which claim can be paid?", ["A hospital stay for dengue", "Surgery for an old hernia", "Treatment for typhoid", "A broken arm from a fall today"], 3, "A fall is an accident, so the wait doesn't apply. Dengue and typhoid are illnesses inside the first 30 days. The hernia is older than the policy."),
    q("Arjun's policy has a 24-month* wait for hernia surgery. He bought it 20 months ago. His doctor says it can wait safely. What should he check first?", ["Whether his room has a window", "Whether surgery after month 24 would be covered", "Whether a new policy has no wait", "Whether his friend can claim for him"], 1, "Four more months may turn an unpaid claim into a paid one, if his doctor agrees. A new policy would start its own wait from day one."),
  ],
  [
    q("The insurer refuses a cashless request, but Arjun needs treatment now. What can he still do?", ["Nothing, the claim is over", "Buy a second policy and claim on that", "Pay the hospital, keep the papers and file a claim", "Wait for the policy to renew"], 2, "He can still ask for the money after treatment, with his bills and reports. The insurer then decides on the full papers. A new policy won't cover a bill he already has."),
    q("Arjun is treated at a hospital that doesn't work with his insurer. How can he claim?", ["Send a claim form with the bills and discharge summary", "He can't, the hospital is wrong", "Ask the hospital to pay him back", "Show his policy card after he goes home"], 0, "He pays first and asks the insurer to pay him back. The papers show what was treated and what it cost. The card alone proves neither."),
  ],
  [
    q("Arjun complained to his insurer in writing. Its reply does not satisfy him. Where can he go next, for free?", ["The Insurance Ombudsman", "The hospital", "SEBI", "His bank"], 0, "The Ombudsman settles disputes between people and insurers. SEBI looks after the share market, and the hospital didn't refuse the claim."),
    q("The insurer refused Arjun's claim. He wants to go straight to the Insurance Ombudsman. What must he do first?", ["Hire a lawyer", "Pay a fee", "Cancel the policy", "Complain to the insurer in writing"], 3, "The Ombudsman asks whether the insurer had a chance to fix it. There is no fee. Cancelling the policy would only end his cover."),
  ],
  [
    q("Arjun has ₹15,000* saved. Plan X costs ₹7,500* and leaves him 20% of a hospital bill. Plan Y costs ₹9,500* and leaves him nothing. He fears a ₹2,00,000* bill. Which plan fits that worry?", ["Plan X, because it is cheaper", "Plan Y, because he can't pay ₹40,000", "Either, because both pay most of it", "Neither, because he may stay healthy"], 1, "Plan X leaves him ₹40,000 to pay, and he has ₹15,000. Plan Y costs ₹2,000 more a year and removes that gap. The cheaper price helps only if he can pay his share."),
    q("Arjun has ₹1,00,000* saved. Plan X costs ₹7,500* and leaves him 20% of a hospital bill. Plan Y costs ₹9,500* and leaves him nothing. What is true about a ₹2,00,000* bill?", ["Plan X leaves him in debt", "Plan X pays nothing", "He could pay his share under either plan", "Plan Y costs him ₹40,000"], 2, "His share under Plan X is ₹40,000, and he has ₹1,00,000. So both plans work for him. Now he is choosing between a lower price and a smaller risk."),
  ],
];
