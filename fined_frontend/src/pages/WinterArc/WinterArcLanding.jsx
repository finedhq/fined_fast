// WinterArc: 30 Days of Money. Public landing page + join form (live 6 Nov 2026).
// The FinEd world in winter: the home page's illustrated hills with snow
// falling and piling up on the buttons, a 30-door advent calendar, a snowball
// that grows with your streak, and a frosted window hiding the prizes.
// All challenge values come from winterarcConfig.js.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { motion, useReducedMotion } from "motion/react";
import {
  PiArrowRightBold, PiSnowflakeBold, PiBookOpenTextBold, PiChatCircleDotsBold,
  PiCheckSquareOffsetBold, PiTargetBold, PiArrowCounterClockwiseBold, PiTrophyBold,
  PiUsersThreeBold, PiCheckBold, PiGiftBold,
} from "react-icons/pi";
import { PHASE2, WINTERARC as W, isPhase2 } from "./winterarcConfig";
import SnowField from "./SnowField";
import LearnEarnRedeem from "./LandingPhase2";
import AdventCalendar from "./AdventCalendar";
import SnowballStreak from "./SnowballStreak";
import FrostWindow from "./FrostWindow";
import PrizeTicket from "./PrizeTicket";
import CertificateShowcase from "./CertificateShowcase";
import SampleQuestion from "./SampleQuestion";
import PresentedBy from "./PresentedBy";
import { Countdown } from "./WinterArcSignup";
import useJoinWinterArc from "./useJoinWinterArc";
import useWinterArcStatus from "./useWinterArcStatus";
import sceneImg from "../../assets/newnewbg-imgofhomepg.webp";
import planeImg from "../../assets/newnewplane.webp";
import { trackEvent } from "../../utils/analytics";
import "./WinterArcLanding.css";

const EASE = [0.16, 1, 0.3, 1];

function Reveal({ children, delay = 0, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

// A hand-drawn note pointing at the countdown card, so people find out the
// snow piling on it can be knocked off. Shows once snow has had time to
// build up, and fades away as soon as they touch the card.
const CAN_HOVER = typeof window !== "undefined" && window.matchMedia?.("(hover: hover)").matches;

function SnowHint({ hidden }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="wa-snow-hint"
      aria-hidden="true"
      initial={{ opacity: 0, y: 6 }}
      animate={hidden ? { opacity: 0, y: -4 } : { opacity: 1, y: 0 }}
      transition={{ duration: hidden ? 0.4 : 0.7, delay: hidden || reduce ? 0 : 4, ease: EASE }}
    >
      <span className="wa-snow-hint-text">
        {CAN_HOVER ? "Hover to see the winter magic" : "Tap the snow for some winter magic"}{" "}
        <PiSnowflakeBold />
      </span>
      <svg className="wa-snow-hint-arrow" viewBox="0 0 60 48" fill="none">
        <path d="M52 4 C 50 22, 36 34, 12 38" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M20 30 L 10 38 L 21 44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

function Hero() {
  const reduce = useReducedMotion();
  const { joined } = useWinterArcStatus();
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const join = useJoinWinterArc();
  const [triedSnow, setTriedSnow] = useState(false);
  const heroRef = useRef(null);
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE },
  });

  return (
    <section className="wa-hero" ref={heroRef}>
      <div className="wa-hero-scene" aria-hidden="true">
        <img src={sceneImg} alt="" fetchPriority="high" />
      </div>

      <div className="wa-hero-inner">
        <div className="wa-hero-copy">
          <motion.p className="wa-eyebrow" {...rise(0)}>
            <PiSnowflakeBold aria-hidden="true" /> WinterArc · 1 to 30 Dec
          </motion.p>
          <motion.h1 {...rise(0.08)}>
            Give your money a{" "}
            <span className="wa-hl">
              winter arc.
              <svg className="wa-hl-line" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                <motion.path
                  d="M4 16 C 70 6, 150 4, 296 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.7, ease: EASE }}
                />
              </svg>
            </span>
          </motion.h1>
          <motion.div className="wa-hero-sponsor" {...rise(0.12)}>
            <PresentedBy size="lg" placement="landing_hero" />
          </motion.div>
          <motion.p className="wa-hero-sub" {...rise(0.16)}>
            {isPhase2()
              ? <>Learn a little about money every day and earn {PHASE2.coinName} for it. Redeem them for Imagicaa passes, Aguafuel and cash. <strong>No catch.</strong></>
              : <>One short money task a day for {W.totalDays} days. Free to enter, free to win.</>}
          </motion.p>
          <motion.div className="wa-hero-ctas" {...rise(0.24)}>
            {joined ? (
              <Link className="wa-btn wa-btn-primary" data-snow-ledge="11" to="/winterarc/challenge">
                Go to your hub <PiArrowRightBold aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" className="wa-btn wa-btn-primary" data-snow-ledge="11" onClick={join}>
                Join WinterArc <PiArrowRightBold aria-hidden="true" />
              </button>
            )}
            <button type="button" className="wa-btn wa-btn-ghost" data-snow-ledge="9" onClick={() => scrollTo("calendar")}>
              See the 30 days
            </button>
          </motion.div>
          {!isAuthenticated && !isLoading && (
            <motion.p className="wa-hero-login" {...rise(0.3)}>
              Already joined?{" "}
              <button
                type="button"
                onClick={() => loginWithRedirect({ appState: { returnTo: "/winterarc/challenge" } })}
              >
                Log in to go to your hub
              </button>
            </motion.p>
          )}
        </div>

        <motion.div
          className="wa-hero-side"
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
        >
          <img className="wa-plane" src={planeImg} alt="" aria-hidden="true" />
          <SnowHint hidden={triedSnow} />
          <div
            className="wa-hero-card"
            data-snow-ledge="16"
            onPointerEnter={() => setTriedSnow(true)}
            onPointerDown={() => setTriedSnow(true)}
          >
            <Countdown labelClass="wa-hero-card-label" />
            <ul className="wa-hero-facts">
              <li><strong>{W.totalDays}</strong> days</li>
              <li><strong>{isPhase2() ? 8 : W.questionsPerDay}</strong> questions a day</li>
              <li><strong>₹0</strong> to enter</li>
            </ul>
          </div>
          {W.show.prizes && (
            <div className="wa-hero-ticket">
              {isPhase2()
                ? <PrizeTicket amount={W.prizePool} label="prize pool" delay={0.9} data-snow-ledge="12" />
                : <PrizeTicket amount={W.prizePool} delay={0.9} data-snow-ledge="12" />}
            </div>
          )}
        </motion.div>
      </div>

      <SnowField hostRef={heroRef} />
    </section>
  );
}

function HowADayWorks() {
  const steps = [
    { Icon: PiBookOpenTextBold, tone: "blue", title: "Read", body: "A short, story-led lesson on one money idea." },
    { Icon: PiChatCircleDotsBold, tone: "gold", title: `Answer ${isPhase2() ? 8 : W.questionsPerDay} questions`, body: isPhase2() ? `Every right answer earns ${PHASE2.coinName}, with an explanation either way.` : "Every answer comes with an explanation, right or wrong." },
    { Icon: PiCheckSquareOffsetBold, tone: "purple", title: "Try it, if you like", body: "One small real-life step to tick off. Optional, no points." },
  ];
  return (
    <section className="wa-section" id="try">
      <div className="wa-wrap wa-split">
        <Reveal>
          <h2>A few minutes a day.</h2>
          <p className="wa-lede">Each day brings one task you can finish between classes or on the bus.</p>
          <ol className="wa-steps">
            {steps.map(({ Icon, tone, title, body }) => (
              <li key={title}>
                <span className={`wa-icon wa-icon-${tone}`}><Icon aria-hidden="true" /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={0.1}>
          <SampleQuestion />
        </Reveal>
      </div>
    </section>
  );
}

function Calendar() {
  return (
    <section className="wa-section wa-section-tint" id="calendar">
      <div className="wa-wrap">
        <Reveal className="wa-head">
          <h2>30 doors. One for every day.</h2>
          <p className="wa-lede">
            {isPhase2()
              ? `From Day 16, every day you finish earns ${PHASE2.coinName}, even the ones you catch up on later. The coloured stripes show the four learning themes.`
              : "Each row is a leaderboard week, and every day has its own winner. The coloured stripes show the four learning themes."}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <AdventCalendar />
        </Reveal>
      </div>
    </section>
  );
}

// Phase 2: points are FinCoins. No streak bonuses, no leaderboard, no finale points.
function EarnCoins() {
  const facts = [
    { Icon: PiTargetBold, tone: "gold", title: `${W.tryPoints[0]} / ${W.tryPoints[1]} / ${W.tryPoints[2]} per right answer`, body: "Full coins on your first try. Each retry earns a little less." },
    { Icon: PiBookOpenTextBold, tone: "blue", title: "+3 for the day's article", body: "Read the article picked for the day. Once a day." },
    { Icon: PiArrowCounterClockwiseBold, tone: "purple", title: "Missed days still pay", body: `From Day 16: full coins for ${PHASE2.fullHours} hours after a day opens, half after that, until the end of ${W.endDate}.` },
    { Icon: PiUsersThreeBold, tone: "green", title: `+${W.referralPoints} per friend`, body: "When a friend you invite finishes any one day. No limit." },
  ];
  return (
    <section className="wa-section">
      <div className="wa-wrap">
        <Reveal className="wa-head">
          <h2>Every point is a {PHASE2.coinName.slice(0, -1)}.</h2>
          <p className="wa-lede">Learn, earn coins, and spend them on real rewards. No ranks and no racing. Everyone who keeps going gets there.</p>
        </Reveal>
        <div className="wa-facts">
          {facts.map(({ Icon, tone, title, body }, i) => (
            <Reveal key={title} delay={i * 0.06} className="wa-fact">
              <span className={`wa-icon wa-icon-${tone}`}><Icon aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Scoring() {
  if (isPhase2()) return <EarnCoins />;
  const facts = [
    { Icon: PiTargetBold, tone: "gold", title: `${W.pointsPerQuestion} points per right answer`, body: "Full points on your first try. Each retry earns a little less.", show: true },
    { Icon: PiArrowCounterClockwiseBold, tone: "blue", title: `${W.startingResets} streak resets`, body: "Missed a day? Use a reset to repair your streak.", show: W.show.resets },
    { Icon: PiTrophyBold, tone: "purple", title: "Day 30 finale", body: `A final quiz worth ${W.finalePoints} points.`, show: true },
    { Icon: PiUsersThreeBold, tone: "green", title: `+${W.referralPoints} per friend`, body: `When a friend you invite finishes any one day. No limit.`, show: W.show.referrals },
  ].filter((f) => f.show);

  return (
    <section className="wa-section">
      <div className="wa-wrap">
        <Reveal className="wa-head">
          <h2>{W.show.streakBonuses ? "Your streak snowballs." : "How you score"}</h2>
          {W.show.streakBonuses && (
            <p className="wa-lede">Show up day after day and your streak bonus keeps getting bigger.</p>
          )}
          {W.show.prizes && (
            <p className="wa-prize-tie">
              Every bonus point lifts you up the leaderboard. The top 3 overall win{" "}
              <strong className="wa-cash">{W.finalPrizes.map((p) => p.amount).join(", ")}</strong>.
            </p>
          )}
        </Reveal>
        {W.show.streakBonuses && <SnowballStreak />}
        <div className="wa-facts">
          {facts.map(({ Icon, tone, title, body }, i) => (
            <Reveal key={title} delay={i * 0.06} className="wa-fact">
              <span className={`wa-icon wa-icon-${tone}`}><Icon aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </Reveal>
          ))}
        </div>
        <p className="wa-small wa-center">Point values may change before the full rules are published on 27 Nov.</p>
      </div>
    </section>
  );
}

function PrizesAndRules() {
  const rules = [
    "Free to enter, always. You never pay to take part or to win.",
    `Open to residents of ${W.residency} aged ${W.minAge} and over.`,
    "Learning only. WinterArc never tells you what to buy or sell.",
  ];
  return (
    <section className="wa-section">
      <div className="wa-wrap wa-split wa-split-top">
        <Reveal>
          <h2>Free, open and honest.</h2>
          <ul className="wa-ticks">
            {rules.map((r) => (
              <li key={r}><span className="wa-tick"><PiCheckBold aria-hidden="true" /></span>{r}</li>
            ))}
          </ul>
        </Reveal>
        {isPhase2() ? (
          <Reveal delay={0.1}>
            <FrostWindow>
              <div className="wa-prize wa-prize-p2">
                <PiGiftBold className="wa-prize-icon" aria-hidden="true" />
                <p className="wa-prize-amount">{W.prizePool}</p>
                <p className="wa-prize-label">prize pool, redeemed with {PHASE2.coinName}</p>
                <ul className="wa-prize-more">
                  <li><strong>Imagicaa</strong> theme park passes</li>
                  <li><strong>Aguafuel</strong> protein water</li>
                  <li><strong>Cash</strong> straight to your UPI</li>
                  <li>A LinkedIn shout-out or recommendation from our founders, and your certificate</li>
                </ul>
                <PresentedBy size="sm" className="wa-prize-sponsor" placement="landing_prizes" />
                <Link className="wa-prize-link" to="/winterarc/rules#fincoins">How {PHASE2.coinName} work</Link>
              </div>
            </FrostWindow>
          </Reveal>
        ) : W.show.prizes && (
          <Reveal delay={0.1}>
            <FrostWindow>
              <div className="wa-prize">
                <PiGiftBold className="wa-prize-icon" aria-hidden="true" />
                <p className="wa-prize-amount">{W.prizePool}</p>
                <p className="wa-prize-label">prize pool</p>
                <ol className="wa-prize-podium" aria-label="Final leaderboard prizes">
                  {W.finalPrizes.map((p) => (
                    <li key={p.place}><span>{p.place}</span><strong>{p.amount}</strong></li>
                  ))}
                </ol>
                <ul className="wa-prize-more">
                  <li><strong>{W.dailyPrizeTotal}</strong> in daily prizes: a winner every day</li>
                  {W.show.referralContest && W.referralContests.map((c) => (
                    <li key={c.key}><strong>{c.prize}</strong> {W.referralAwardName}: top referrer by {c.closes.split(",")[0]}{c.extended ? " (extended)" : ""}</li>
                  ))}
                  {W.show.sponsor && (W.sponsors || []).filter((s) => s.vouchers).map((s) => (
                    <li key={s.name}><strong>{s.vouchers}</strong> {s.voucherName}{s.voucherReward && `: ${s.voucherReward} each`}</li>
                  ))}
                </ul>
                <PresentedBy size="sm" className="wa-prize-sponsor" placement="landing_prizes" />
                <Link className="wa-prize-link" to="/winterarc/rules#prizes">Full prize rules</Link>
              </div>
            </FrostWindow>
          </Reveal>
        )}
      </div>
    </section>
  );
}

function Certificate() {
  return (
    <section className="wa-section" id="certificate">
      <div className="wa-wrap">
        <Reveal className="wa-head">
          <h2>Finish strong. Take home a certificate.</h2>
          <p className="wa-lede">
            Complete at least {W.certificateMinDays} of the {W.totalDays} days and get a FinEd certificate of
            completion with your name on it. Every certificate is verifiable.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <CertificateShowcase />
        </Reveal>
      </div>
    </section>
  );
}

function Join() {
  const join = useJoinWinterArc();
  const { joined } = useWinterArcStatus();
  const { isAuthenticated, isLoading } = useAuth0();
  const perks = ["Your own challenge hub", "Your own invite link for friends", "Free to enter, always"];
  return (
    <section className="wa-section wa-section-join" id="join">
      <div className="wa-wrap wa-split">
        <Reveal>
          <h2>Join WinterArc.</h2>
          <p className="wa-lede">Day 1 is {W.startDate}. Make your free FinEd account, join, and you're in.</p>
          <ul className="wa-ticks">
            {perks.map((p) => (
              <li key={p}><span className="wa-tick"><PiCheckBold aria-hidden="true" /></span>{p}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          {/* The form has its own page (/winterarc/join): sign up -> form -> hub */}
          <div className="wa-form wa-join-cta">
            <h3>{joined ? "You're in" : "Takes a minute"}</h3>
            <p>
              {joined
                ? "Your hub has your streak, your invite link and each day's task."
                : isAuthenticated
                ? "Fill in a few details and you're in."
                : "Make your free FinEd account, fill in a few details, and you're in."}
            </p>
            <button type="button" className="wa-btn wa-btn-primary wa-btn-block" disabled={isLoading} onClick={join}>
              {joined ? "Go to your hub" : "Join WinterArc"} <PiArrowRightBold aria-hidden="true" />
            </button>
            <p className="wa-small wa-center">Entry is always free. No payment is needed to take part or to win.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Faq({ q, children }) {
  return (
    <details className="wa-faq">
      <summary>{q}</summary>
      <div className="wa-faq-body">{children}</div>
    </details>
  );
}

function Faqs() {
  return (
    <section className="wa-section">
      <div className="wa-wrap wa-narrow">
        <Reveal className="wa-head">
          <h2>Questions</h2>
        </Reveal>
        <Faq q="Does it cost anything?">
          No. Entry is free and you can {isPhase2() ? `earn and spend ${PHASE2.coinName}` : "win"} without paying anything.
          {W.show.certificatePrice &&
            ` The only paid extra is the optional completion certificate (${W.certificatePrice}, or ${W.certificatePartnerPrice} for E-Cell RBU, FCC VJTI and FinEd community members), which you can choose once you've done ${W.certificateMinDays} days.`}
        </Faq>
        <Faq q="How long does a day take?">A few minutes: one short read and {isPhase2() ? 8 : W.questionsPerDay} questions.</Faq>
        <Faq q="What if I miss a day?">
          {isPhase2()
            ? `You can still do it later, until the end of ${W.endDate}. Days 16 to 30 earn full ${PHASE2.coinName} for ${PHASE2.fullHours} hours after they open and half after that, up to ${PHASE2.dailyCap} a day. Days 1 to 15 can still be played to learn, but no longer earn coins.`
            : `You can still do it later for full points, until the end of ${W.endDate}. That goes for joining late too.`}
          {!isPhase2() && "Only a day's own prize needs you to finish it on time."}
          {W.show.resets && !isPhase2() && ` Your ${W.startingResets} resets can repair a broken streak.`}
        </Faq>
        <Faq q="Do I need to know about finance already?">No. It starts from the basics and builds up over the month.</Faq>
        {W.show.referrals && (
          <Faq q="How do referrals work?">
            After you join, you get your own link. When a friend joins with it and finishes any one day, you earn{" "}
            {W.referralPoints} {isPhase2() ? `${PHASE2.coinName}, and so does your friend` : "points"}, with no limit on friends, once a quick check is done.
            {W.show.referralContest && !isPhase2() &&
              ` On top of that, the ${W.referralAwardName} gives ${W.referralContestPrize} to whoever brings in the most friends (at least ${W.referralAwardMin}), twice: once for friends who join by 12 Dec (extended from 30 Nov), and again for friends who join from 1 to 30 Dec.`}
          </Faq>
        )}
        {W.show.certificate && (
          <Faq q="Is there a certificate?">
            If you complete at least {W.certificateMinDays} of the {W.totalDays} days, you can get a completion
            certificate. It records that you finished WinterArc; it is not an accredited
            qualification{isPhase2() ? `. You can also get it for ${PHASE2.rewards.find((r) => r.key === "certificate")?.cost} ${PHASE2.coinName}` : ", and getting one does not change your score, rank or prizes"}.
            {W.show.certificatePrice && ` ${isPhase2() ? "Or" : "It's optional and you can"} buy it for ${W.certificatePrice} (${W.certificatePartnerPrice} for E-Cell RBU, FCC VJTI and FinEd community members): ask in the ${PHASE2.storeName}, our team sends you a UPI QR, and it unlocks once we confirm your payment.`}
          </Faq>
        )}
        <Faq q="Is this investment advice?">No. WinterArc teaches how money works. It does not tell you what to buy or sell.</Faq>
      </div>
    </section>
  );
}

/* The social media partner: a band right under the hero, apart from
   the presenting partners (owner 2026-12-14). */
function SocialPartner() {
  const p = W.socialPartner;
  if (!p) return null;
  const href = `${p.url}?utm_source=fined&utm_medium=referral&utm_campaign=winterarc&utm_content=landing_partner_band`;
  return (
    <section className="wa-social-strip" aria-label="Social media partner">
      <span className="wa-social-label">Social media partner</span>
      <a
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        aria-label={`${p.name} (opens in a new tab)`}
        onClick={() => trackEvent("sponsor_click", { sponsor: p.name, placement: "landing_partner_band" })}
      >
        <img src={p.logo} alt={p.name} loading="lazy" decoding="async" />
      </a>
    </section>
  );
}

export default function WinterArcLanding() {
  useEffect(() => {
    document.title = `${W.name}: ${W.tagline} | FinEd`;
    // A link with a #section (e.g. old /winterarc#join links): scroll to it
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="wa">
      <Hero />
      <SocialPartner />
      {isPhase2() ? <LearnEarnRedeem /> : <HowADayWorks />}
      <Calendar />
      <Scoring />
      <PrizesAndRules />
      {W.show.certificate && <Certificate />}
      <Join />
      <Faqs />
    </div>
  );
}
