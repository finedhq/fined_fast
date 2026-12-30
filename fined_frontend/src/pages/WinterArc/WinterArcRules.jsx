// WinterArc rules. Values come from winterarcConfig.js (final since launch).
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CROSS_SELL, PHASE2, TIE_BREAKS, WINTERARC as W, isPhase2 } from "./winterarcConfig";
import "./WinterArcLanding.css";

const SECTIONS = [
  ["fincoins", "From 16 Dec: FinCoins"],
  ["about", "About WinterArc"],
  ["entry", "Who can take part"],
  ["days", "How the days work"],
  ["points", "Points"],
  ["streaks", "Streaks and resets"],
  ["referrals", "Referrals"],
  ["boards", "Leaderboards and ties"],
  ["prizes", "Prizes"],
  ["fair", "Fair play and verification"],
  ["certificate", "Completion certificate"],
  ["privacy", "Your data"],
  ["changes", "Changes and contact"],
];

export default function WinterArcRules() {
  useEffect(() => {
    document.title = `${W.name} rules | FinEd`;
    // Links like /winterarc/rules#rush: jump to that section once the page is
    // drawn (ScrollToTop sends every new page to the top first)
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return undefined;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, []);

  const CP = CROSS_SELL.contentPoints;
  const weeks = W.weeks.map((w) => `${w.label} (${w.from}-${w.to} Dec)`).join(", ");

  return (
    <div className="wa wa-doc-page">
      <div className="wa-wrap wa-doc">

        <h1>{W.name} rules</h1>
        <p className="wa-lede">The rules for {W.name}: {W.tagline}, a free 30-day money challenge run by FinEd from {W.startDate} to {W.endDate} 2026.</p>

        <div className="wa-doc-grid">
          <nav className="wa-doc-toc" aria-label="On this page">
            <ol>
              {SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
            </ol>
          </nav>

          <div className="wa-doc-body">
            <section id="fincoins">
              <h2>From 16 Dec: {PHASE2.coinName}</h2>
              <p>Phase 1 (Days 1 to {PHASE2.lastPhase1Day}) was a race. Phase 2 (Days 16 to 30) is not: everyone who keeps learning can win.</p>
              <ul>
                <li>Every point you earn from the start of 16 Dec (midnight IST) is one {PHASE2.coinName.slice(0, -1)}. Points work as before: {W.tryPoints.join(" / ")} for a right answer on try 1 / 2 / 3, +3 for the day's article once a day, and +{W.referralPoints} for each friend who joins with your link and finishes any one day (after our check), and the friend gets +{W.referralPoints} too.</li>
                <li>A day's questions earn full {PHASE2.coinName} for {PHASE2.fullHours} hours after the day opens (midnight IST), and half after that, rounded up. Missed days from Day 16 on still count: play them any time until the end of {PHASE2.earningEnds}.</li>
                <li>Only Days 16 to 30 earn {PHASE2.coinName}. Days 1 to 15 were Phase 1 and had their own prizes, so playing them now doesn't earn coins. You can still play them to learn and towards your certificate. This way nobody who joins late can get ahead of people who played all along.</li>
                <li>You can earn at most {PHASE2.dailyCap} {PHASE2.coinName} a day (IST) in total, from questions, the article and referrals together. Questions answered on time always count first. Referral coins are dated on the day our team approves them.</li>
                <li>Spend {PHASE2.coinName} in the {PHASE2.storeName} at myfined.com/fincoins: {PHASE2.rewards.map((r) => `${r.name.charAt(0).toLowerCase()}${r.name.slice(1)} (${r.cost.toLocaleString("en-IN")})`).join(", ")}.</li>
                <li>Joining bonus: everyone who joined {W.name} by 15 Dec gets a one-time bonus, based on their place on the Phase 1 final leaderboard. {PHASE2.joiningBonus.map((t) => `Ranks ${t.ranks}: ${t.coins}`).join(". ")}. It's added when Day 16 opens (midnight IST on 16 Dec). Until the Phase 1 board is frozen at 12:00 noon that day, the rank is read from the live board.</li>
                <li>Each reward can be redeemed once per person. ₹50 cash can be redeemed once a week. "Per person" means per inbox and per mobile number: two accounts on the same inbox or the same number share these limits.</li>
                <li>You need a mobile number on your {W.name} profile to redeem. After you redeem, the FinEd team contacts you on it within 48 hours and sends your reward within 30 days.</li>
                <li>The certificate needs at least {W.certificateMinDays} of the {W.totalDays} days done (60%), with every question of a day answered. Once you redeem it, it unlocks straight away and you confirm the name printed on it. You can change that name once.</li>
                <li>Spent {PHASE2.coinName} can't be returned.</li>
                <li>Limited rewards (Aguafuel, cash and Imagicaa) are released in batches every Monday. A reward shows as all claimed until the next batch.</li>
                <li>Redeeming opens on 18 Dec. Everything you earn before then is kept. The store stays open until the end of {PHASE2.storeCloses}.</li>
                <li>{PHASE2.coinName} can't be exchanged for money except through the store, and can't be moved to another person. Anyone disqualified under section 9 loses their {PHASE2.coinName}.</li>
                <li>Phase 1's leaderboards closed with Day {PHASE2.lastPhase1Day}. Phase 1 winners are contacted directly by our team. There are no daily prizes or leaderboards from Day 16. The December referral contest has been cancelled.</li>
              </ul>
            </section>

            <section id="about">
              <h2>1. About WinterArc</h2>
              <ul>
                <li>{W.name} is organised by FinEd (myfined.com).</li>
                <li>It is educational only. Nothing in it is investment, tax or financial advice, and it never tells you what to buy or sell.</li>
                <li>Entry is free. You never need to pay to take part or to win.</li>
              </ul>
            </section>

            <section id="entry">
              <h2>2. Who can take part</h2>
              <ul>
                <li>You must be a resident of {W.residency} and {W.minAge} or older.</li>
                <li>One account per person. Duplicate or shared accounts can be removed.</li>
                <li>FinEd team members, their family and friends can take part and win, on exactly the same rules as everyone else.</li>
              </ul>
            </section>

            <section id="days">
              <h2>3. How the days work</h2>
              <ul>
                <li>The challenge runs for {W.totalDays} days, {W.startDate} to {W.endDate} 2026. All times are India Standard Time (IST).</li>
                <li>Each day has one task: a short read, {W.questionsPerDay} questions with an explanation after each answer, and one optional action.</li>
                <li>The optional action is a tick-box and earns no points.</li>
                <li>Day {W.totalDays} is the finale quiz, open all day.</li>
              </ul>
            </section>

            <section id="points">
              <h2>4. Points</h2>
              <ul>
                <li>You get up to {W.tryPoints.length} tries at each question. A right answer earns {W.tryPoints[0]} points on the first try, {W.tryPoints[1]} on the second and {W.tryPoints[2]} on the third.</li>
                <li>A question ends when you answer it right or after your third try. If all {W.tryPoints.length} tries are wrong, it earns 0.</li>
                <li>Every day's task earns full points from the moment it opens until the end of {W.endDate}, even if you join late or miss the day. This keeps it fair for everyone, whenever they join.</li>
                <li>A day's own board (its daily prize) counts only answers within {W.lateFullHours} hours of the day opening (for Sunday's day, until the cut-off that night). Days done later earn full points but never change a day's board.</li>
                <li>Points for a day done after its leaderboard week has closed count in the week you earn them, never in a week that has already closed.</li>
                <li>The finale quiz is worth {W.finalePoints} points.</li>
                <li>{W.name} points are kept separately from the FinCoins you earn in courses.</li>
                <li>There is no daily or weekly cap on points.</li>

              </ul>
            </section>

            {(W.show.streakBonuses || W.show.resets) && (
              <section id="streaks">
                <h2>5. Streaks and resets</h2>
                <ul>
                  <li>A day counts towards your streak if you answer all of its questions by {W.streakGrace}.</li>
                  <li>A day that did not open (for example, if it is delayed) does not break your streak.</li>
                  {W.show.streakBonuses && (
                    <>
                      <li>Streak bonuses: {W.streakBonuses.map((b) => `+${b.points} at ${b.days} days`).join(", ")}.</li>
                      <li>If your streak breaks, start again: a new streak earns these bonuses again when it reaches each length.</li>
                      <li>Reading bonus: read a FinEd article or finish a course module on any challenge day for +{CROSS_SELL.bonusPoints} points, once per day.</li>
                      <li>On {CP.date} only (a one-day trial), reading pays per item instead: every FinEd article you read earns +{CP.article} points and every course module you finish (outside {W.name} itself) earns +{CP.module}. Each article and module pays once per person, and not if it already earned the daily +{CROSS_SELL.bonusPoints} before.</li>
                      <li>On {CP.date}, an article pays once you reach its end and at least {CP.articleMinShare}% of its reading time has passed since you opened it (at least 1 minute). A module pays once you finish it and at least {CP.moduleMinMinutes} minutes have passed since you opened it. A module finished before {CP.date} does not pay again.</li>
                      <li>On {CP.date}, you can earn up to {CP.hourlyCap} reading points in any 60 minutes. Reading done over the limit is not lost: open the article or module again once there is room, still on {CP.date}, and its points are paid.</li>
                      <li>Reading points count on the daily (the day you earn them), weekly and overall leaderboards.</li>
                    </>
                  )}
                  {W.show.resets && (
                    <>
                      <li>Everyone starts with {W.startingResets} resets. You choose when to use one. A reset repairs one missed day, so your streak counts that day again.</li>
                      <li>A reset only repairs your streak. It does not change points: a missed day's task can be done for full points until {W.resetsExpire} with or without one.</li>
                      <li>You earn one extra reset for every leaderboard week (except the final stretch) in which you finish every task before that week closes, including tasks done late.</li>
                      <li>Unused resets expire at {W.resetsExpire}.</li>
                    </>
                  )}
                </ul>
              </section>
            )}

            {W.show.referrals && (
              <section id="referrals">
                <h2>6. Referrals</h2>
                <ul>
                  <li>Everyone gets a personal invite link.</li>
                  <li>A referral counts once your friend finishes any one day and passes a manual check.</li>
                  <li>You earn {W.referralPoints} points per counted referral, with no limit.</li>
                  <li>Referral points show as pending until checked. They count in the week the check passes, never in a closed week.</li>
                  <li>You cannot refer yourself, and each person can only be referred once.</li>
                </ul>
                <h3 id="rush">Referral Rush (9 to 13 Dec)</h3>
                <ul>
                  <li>The Referral Rush runs from 9 Dec, 9:00 AM to 13 Dec, 11:59 PM (IST). (It first ended on 12 Dec and was extended by one day.)</li>
                  <li>A friend counts when they join {W.name} with your link during the Rush and finish any one full day (every question of the day) by 13 Dec, 11:59 PM, and then pass a manual check. The check can happen after 13 Dec.</li>
                  <li>Each counted friend earns you 10 Rush points. Rush points are separate: they do not count on any leaderboard, and these friends do not earn leaderboard referral points or count for the {W.referralAwardName}.</li>
                  <li>Spend Rush points on vouchers: Aguafuel, a voucher for 2 bottles worth ₹250, for 200 points; Imagicaa, 2 passes worth ₹3,000 each, for 400 points.</li>
                  <li>Ready-made story: to help you bring in friends, your Referral Rush card has Instagram stories made for you, with your code on them. You can also make your own story instead. Friends who join from your story count like any other Rush friend. Post it by 13 Dec, 11:59 PM with the link sticker and a tag of {W.rushStory.tag}, then send us your Instagram username there; once our team has seen the tag, you also get a 10 Rush point bonus. Once per person. Keep the story up for 24 hours so we can check it.</li>
                  <li>Redeeming a voucher takes its points off your Rush points. Each person can redeem each voucher once.</li>
                  <li>Money Ladder: the game at myfined.com/play gives a code for the points you bank (20 to 100). Claim it from your WinterArc account by 13 Dec, 11:59 PM and the points are added as Rush points. One game per person, and each code can be claimed once.</li>
                  <li>Vouchers are limited. You can keep redeeming after 13 Dec until they run out, and a voucher shows as all claimed once it has.</li>
                  <li>After you redeem, our team contacts you on your phone number to send the voucher. Fake, duplicate or self-made sign-ups do not count.</li>
                </ul>
                {W.show.referralContest && (
                  <>
                    <h3>The {W.referralAwardName}</h3>
                    <ul>
                      <li>The {W.referralAwardName} is given for the referral contest below. (The December contest was cancelled on 15 Dec, when Phase 2 began.)</li>
                      {W.referralContests.map((c) => (
                        <li key={c.key}>
                          {c.name}: the person whose invite link brings in the most friends{c.opens ? ` from ${c.opens}` : ""} until {c.closes}{c.extended ? " (extended from 30 Nov)" : ""} wins {c.prize}. A friend counts once they finish {c.friendDays}. Results on {c.results}.
                        </li>
                      ))}
                      <li>To be eligible, you need at least {W.referralAwardMin} counted friends in that contest. If nobody reaches {W.referralAwardMin}, that contest's award is not given.</li>
                      <li>A friend counts in a contest when they join {W.name} with your link, using their FinEd account, inside that contest's dates, and then finish any one full day of the challenge (every question of the day). Friends who join during the Referral Rush (9 Dec, 9 AM to 13 Dec) do not count in these contests. You do not need to.</li>
                      <li>If two people have the same number, the one whose friends reached it first wins.</li>
                      <li>Every referral is checked before the prize is paid. Fake, duplicate or self-made sign-ups do not count.</li>
                      <li>Winners are told after the check, by a FinEd notification and email, and leave a phone number so our team can call them. Prizes are paid by UPI. These contests are separate from referral points during the challenge.</li>
                    </ul>
                  </>
                )}
              </section>
            )}

            <section id="boards">
              <h2>7. Leaderboards and ties</h2>
              <ul>
                <li>Weekly leaderboards: {weeks}.</li>
                <li>Each weekly board closes on Sunday night.</li>
                <li>Each day also has its own board: the highest score on that day's task within its {W.lateFullHours}-hour full-points window, plus the reading points earned that day. Only people who finished that day's task within the window are on it.</li>
                <li>The final leaderboard covers Phase 1 (Days 1 to {PHASE2.lastPhase1Day}). It was frozen at 12:00 noon IST on 16 Dec, when Day {PHASE2.lastPhase1Day}'s full-points window closed. Every day's task stays open until the end of {W.endDate} and earns {PHASE2.coinName} (see the first section).</li>
                <li>Ties on the weekly and final boards are broken in this order: {TIE_BREAKS.board.join("; then ")}. A day finished on time means every question within {W.lateFullHours} hours of opening.</li>
                <li>Day's boards rank by points only: everyone on the same points shares one rank. If a tie decides a daily prize, the winner is picked by a random draw. (The {CP.date} draw was made by our system from a secret random number, so nobody could know or change it in advance.)</li>
                <li>If still tied on the weekly or final board, the prize is split equally.</li>
              </ul>
            </section>

            {W.show.prizes && isPhase2() && (
              <section id="prizes">
                <h2>8. Prizes</h2>
                <ul>
                  <li>From 16 Dec, rewards come from {PHASE2.coinName} (see the first section). There is no prize pool, leaderboard or daily prize in Phase 2.</li>
                  <li>Phase 1 (Days 1 to {PHASE2.lastPhase1Day}) prizes were decided on the frozen boards. Phase 1 winners are contacted directly by our team.</li>
                  <li>Rewards are sent after our team contacts you on your phone number. Cash is paid by UPI.</li>
                  <li>FinEd will never ask for your OTP, UPI PIN, card number or passwords, or ask you to pay anything to receive a reward.</li>
                  <li>FinEd does not deduct tax from rewards. Any tax due is the winner's own responsibility.</li>
                </ul>
              </section>
            )}
            {W.show.prizes && !isPhase2() && (
              <section id="prizes">
                <h2>8. Prizes</h2>
                <ul>
                  <li>Total prize pool: {W.prizePool}.</li>
                  <li>Final leaderboard: {W.finalPrizes.map((p) => `${p.place} place ${p.amount}`).join(", ")}.</li>
                  <li>Daily prizes: {W.dailyPrizeEach} to the top scorer of each of Days 1 to {PHASE2.lastPhase1Day}. From Day 16, {PHASE2.coinName} replace daily prizes.</li>
                  {W.show.referralContest && (
                    <li>{W.referralAwardName}: {W.referralContests.map((c) => `${c.prize} to the top referrer until ${c.closes.split(",")[0]}${c.extended ? " (extended)" : ""}`).join(", and ")}, with at least {W.referralAwardMin} friends (see section 6).</li>
                  )}
                  {W.show.sponsor && (W.sponsors || []).length > 0 && (
                    <>
                      <li>{W.name} is presented by {W.sponsors.map((s) => s.name).join(" and ")}.</li>
                      {W.socialPartner && (
                        <li>{W.socialPartner.name} is the social media partner of {W.name}.</li>
                      )}
                      {W.sponsors.filter((s) => s.vouchers).map((s) => (
                        <li key={s.name}>
                          {s.voucherName}: {s.vouchers}{s.voucherReward && `, each ${s.voucherReward}`}.{s.vouchersHow && ` ${s.vouchersHow}`}
                        </li>
                      ))}
                    </>
                  )}
                  <li>Leaderboard winners are decided by score only, with ties broken as in section 7.</li>
                  <li>Verified winners are told by a FinEd notification and email, and leave a phone number on their prizes page. Someone from the FinEd team then calls them and takes their payment details on that call. Cash prizes are paid by UPI.</li>
                  <li>FinEd will never ask for your OTP, UPI PIN, card number or passwords, or ask you to pay anything to receive a prize.</li>
                  <li>FinEd does not deduct tax from prizes. Any tax due on winnings is the winner's own responsibility.</li>
                  <li>Winners are contacted after verification. If a winner does not reply within {W.winnerResponseHours} hours, the prize may pass to the next eligible person.</li>
                </ul>
              </section>
            )}

            <section id="fair">
              <h2>9. Fair play and verification</h2>
              <ul>
                <li>Every winner is verified before points are credited or any prize is paid.</li>
                <li>FinEd may disqualify an account, remove its points or withhold a prize for: more than one account per person, fake or self-referrals, automated or scripted entries, or any other attempt to game the challenge.</li>
                <li>FinEd's decision on verification and disqualification is final.</li>
              </ul>
            </section>

            {W.show.certificate && (
              <section id="certificate">
                <h2>10. Completion certificate</h2>
                <ul>
                  <li>Anyone who completes at least {W.certificateMinDays} of the {W.totalDays} days can get a completion certificate.</li>
                  {isPhase2() && <li>From 18 Dec you can also unlock it in the {PHASE2.storeName} with {PHASE2.coinName}. It unlocks as soon as you redeem it, as long as you have done at least {W.certificateMinDays} days by then.</li>}
                  <li>It records that you completed {W.name}. It is not an accredited qualification.</li>
                  <li>Getting a certificate never changes your points, rank or prize chances.</li>
                  <li>Without {PHASE2.coinName}, the certificate costs {W.certificatePrice}, or {W.certificatePartnerPrice} for E-Cell RBU, FCC VJTI and FinEd community members (club membership is checked against the club's member list). Ask for it in the {PHASE2.storeName}. Our team sends a UPI QR to your number within 48 hours, and the certificate unlocks once we confirm your payment.</li>
                  <li>We never ask for your OTP, UPI PIN or card number.</li>
                </ul>
              </section>
            )}

            <section id="privacy">
              <h2>11. Your data</h2>
              <ul>
                <li>We collect your name, email, college (optional) and how you heard about {W.name}, to run the challenge and contact you about it.</li>
                <li>We also ask for your mobile number, to send prizes and to add you to the {W.name} WhatsApp group. Only the FinEd team sees it; it is never shown on leaderboards or shared with partners.</li>
                <li>Payment details (such as UPI) are collected only from winners, only with their consent, and only to pay prizes. They are taken on a call with our team, never on the website.</li>
                <li>Reports shared with partner colleges are aggregated and never include your email.</li>
                <li>The <Link to="/privacy-policy">privacy policy</Link> has a WinterArc section covering what we collect, why, and how long we keep it.</li>
              </ul>
            </section>

            <section id="changes">
              <h2>12. Changes and contact</h2>
              <ul>
                <li>FinEd may update these rules. Any change will be announced on this page before it takes effect, and will never apply to a leaderboard week that has already closed.</li>
                <li>Questions? <Link to="/contact">Contact us</Link>.</li>
                <li>These rules are governed by the laws of India.</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
