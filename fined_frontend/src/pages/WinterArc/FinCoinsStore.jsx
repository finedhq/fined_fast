/* The FinCoins Store (/fincoins), WinterArc Phase 2 (from 16 Dec, migration 030).
   1 point = 1 FinCoin. This page is the reward side of learning: your card
   and balance, the road from 0 to the top reward, every reward with real art,
   and what earns coins. Redeeming switches on with wallet.redeem_open (Drop 2);
   until then a reached reward says "Redeeming opens soon".
   Members only (WinterArcGate). Stock numbers are never shown. */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import {
  PiArrowRightBold, PiBookOpenTextBold, PiCertificateBold, PiCheckBold, PiClockCountdownBold, PiDropBold, PiLinkedinLogoFill,
  PiLockSimpleBold, PiMoneyBold, PiTicketBold, PiUsersThreeBold,
} from "react-icons/pi";
import { fetchAuthors, getWinterArcStatus, getWinterArcWallet } from "../../services/api";
import CertificatePreview from "../../components/Certificate/CertificatePreview";
import WinterArcGate from "./WinterArcGate";
import FinCoin from "./FinCoin";
import { PHASE2, WINTERARC as W } from "./winterarcConfig";
import "./WinterArcLanding.css";
import "./FinCoinsStore.css";

const EASE = [0.16, 1, 0.3, 1];
const fmt = (n) => Number(n || 0).toLocaleString("en-IN");
// Short names for tight spots (the road, the card)
const SHORT = { shoutout: "Founders' shout-out", aguafuel: "Aguafuel", cash50: "₹50 UPI", certificate: "Certificate", imagicaa: "Imagicaa" };
const short = (it) => SHORT[it.key] || it.name;
const FOUNDER_SLUGS = ["shravan-mutha", "anish-pujari"];
const ICONS = {
  shoutout: PiLinkedinLogoFill,
  aguafuel: PiDropBold,
  cash50: PiMoneyBold,
  certificate: PiCertificateBold,
  imagicaa: PiTicketBold,
};

/* A number that counts up to `value` once on screen (writes the text
   directly, so no re-render per frame). */
function CountUp({ value, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (reduce || !inView) { el.textContent = fmt(reduce ? value : 0); if (reduce) return undefined; }
    if (!inView) return undefined;
    const c = animate(0, value, { duration: 1.1, ease: EASE, onUpdate: (v) => { el.textContent = fmt(Math.round(v)); } });
    return () => c.stop();
  }, [value, inView, reduce]);
  return <span ref={ref} className={className}>{fmt(value)}</span>;
}

/* The coin card: a physical-feeling card that tilts towards the pointer. */
function CoinCard({ name, wallet }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 140, damping: 18 });
  const shine = useTransform(mx, [-0.5, 0.5], ["20%", "80%"]);
  const move = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { mx.set(0); my.set(0); };
  const next = wallet.next;
  const pct = next ? Math.round((100 * next.progress) / Math.max(next.cost, 1)) : 100;

  return (
    <div className="fs-card-stage" onPointerMove={move} onPointerLeave={reset}>
      <motion.div
        className="fs-card"
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, "--fs-shine": shine }}
        initial={reduce ? false : { opacity: 0, y: 30, rotateZ: -4 }}
        animate={{ opacity: 1, y: 0, rotateZ: -3 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
      >
        <div className="fs-card-top">
          <span className="fs-card-brand">Fin<b>Ed</b></span>
          <FinCoin size={40} />
        </div>
        <p className="fs-card-label">{PHASE2.coinName}</p>
        <p className="fs-card-balance" aria-label={`${fmt(wallet.balance)} ${PHASE2.coinName}`}>
          <CountUp value={wallet.balance} />
        </p>
        <div className="fs-card-next">
          {next ? (
            <>
              <div className="fs-card-bar" aria-hidden="true">
                <motion.span
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 1.2, ease: EASE, delay: 0.5 }}
                />
              </div>
              <p><strong>{fmt(next.to_go)}</strong> to {short(next)}</p>
            </>
          ) : (
            <p><strong>Every reward is in reach.</strong></p>
          )}
        </div>
        {wallet.bonus > 0 && (
          <p className="fs-card-bonus">Includes your +{fmt(wallet.bonus)} joining bonus</p>
        )}
        {wallet.pending > 0 && (
          <p className="fs-card-pending">+{fmt(wallet.pending)} more arriving tomorrow (daily limit {fmt(wallet.daily_cap || PHASE2.dailyCap)})</p>
        )}
        <p className="fs-card-name">{name || "WinterArc member"}</p>
      </motion.div>
    </div>
  );
}

/* The road from 0 to the top reward, with you on it. */
function Road({ wallet }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const items = wallet.items;
  const top = Math.max(...items.map((i) => i.cost), 1);
  const at = Math.min(wallet.balance, top);
  const pos = (v) => `${(100 * v) / top}%`;

  return (
    <section className="fs-road" aria-labelledby="fs-road-title" ref={ref}>
      <h2 id="fs-road-title">Your road to {items.at(-1) ? short(items.at(-1)) : "the top reward"}</h2>
      <p className="fs-sub">Every reward on the way is yours to take. Nobody else has to lose for you to get there.</p>
      <div className="fs-track" style={{ "--fs-at": pos(at) }}>
        <div className="fs-track-line" aria-hidden="true">
          <motion.span
            initial={reduce ? false : { scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : undefined}
            transition={{ duration: 1.4, ease: EASE }}
          />
        </div>
        <motion.div
          className="fs-you"
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5, delay: 1.2, ease: EASE }}
        >
          <span>You</span><strong>{fmt(wallet.balance)}</strong>
        </motion.div>
        <ol className="fs-stops">
          {items.map((it, i) => {
            const Icon = ICONS[it.key] || PiTicketBold;
            const reached = it.to_go === 0;
            return (
              <motion.li
                key={it.key}
                className={`fs-stop${reached ? " is-reached" : ""}`}
                style={{ "--fs-pos": pos(it.cost) }}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={inView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.5, delay: 0.3 + i * 0.12, ease: EASE }}
              >
                <span className="fs-stop-dot" aria-hidden="true">{reached ? <PiCheckBold /> : <Icon />}</span>
                <span className="fs-stop-cost">{fmt(it.cost)}</span>
                <span className="fs-stop-name">{short(it)}</span>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function State({ it, redeemOpen }) {
  if (it.to_go > 0) {
    const pct = Math.round((100 * it.progress) / Math.max(it.cost, 1));
    return (
      <div className="fs-state">
        <div className="fs-mini" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
        <p><strong>{fmt(it.to_go)}</strong> more to go</p>
      </div>
    );
  }
  return (
    <div className="fs-state is-ready">
      {redeemOpen ? (
        <button type="button" className="wa-btn wa-btn-primary fs-redeem">Redeem</button>
      ) : (
        <p><PiCheckBold aria-hidden="true" /> You've reached it. Redeeming opens soon.</p>
      )}
    </div>
  );
}

function Tags({ it }) {
  return (
    <p className="fs-tags">
      <span className="fs-price"><FinCoin size={20} simple />{fmt(it.cost)}</span>
      {it.limited && <span className="fs-tag">Limited, restocks Monday</span>}
      {it.per_person === "weekly" && <span className="fs-tag">Once a week</span>}
    </p>
  );
}

/* Each reward gets its own art: the real thing where we have it. */
function Art({ k, founders, name }) {
  if (k === "imagicaa") {
    return (
      <div className="fs-art fs-art-imagicaa">
        <img src="/sponsors/rush/imagicaa-park.webp" alt="Imagicaa theme park" loading="lazy" />
      </div>
    );
  }
  if (k === "aguafuel") {
    return (
      <div className="fs-art fs-art-aguafuel">
        <img src="/sponsors/rush/aguafuel-blueberry.webp" alt="Aguafuel protein water, blueberry" loading="lazy" />
        <img src="/sponsors/rush/aguafuel-lychee.webp" alt="Aguafuel protein water, lychee" loading="lazy" />
      </div>
    );
  }
  if (k === "cash50") {
    return (
      <div className="fs-art fs-art-cash" aria-hidden="true">
        <span className="fs-cash-amount">₹50</span>
        <span className="fs-cash-via">straight to your UPI</span>
      </div>
    );
  }
  if (k === "certificate") {
    return (
      <div className="fs-art fs-art-cert">
        <div className="fs-cert-sheet">
          <CertificatePreview
            name={name || "Your name"}
            courseTitle="Personal Finance & Stock Market Basics"
            completedAt="2026-12-30T18:00:00+05:30"
            code="FINED-WNTR-2026"
            sample
          />
        </div>
      </div>
    );
  }
  // founders' LinkedIn shout-out
  return (
    <div className="fs-art fs-art-founders">
      <div className="fs-faces">
        {founders.map((f) => (
          <span key={f.slug} className="fs-face">
            {f.image_url ? <img src={f.image_url} alt={f.name} loading="lazy" /> : <span>{(f.name || "?")[0]}</span>}
          </span>
        ))}
        <span className="fs-face fs-face-in" aria-hidden="true"><PiLinkedinLogoFill /></span>
      </div>
    </div>
  );
}

const COPY = {
  imagicaa: { title: "Imagicaa passes", body: "Our top reward. It takes near-perfect learning plus friends you bring in." },
  aguafuel: { title: "Aguafuel, 2 bottles", body: "Protein water from our presenting partner. Your first big reward." },
  cash50: { title: "₹50 by UPI", body: "Real money for real learning. Once a week, while the week's batch lasts." },
  certificate: { title: "Your WinterArc certificate", body: "Normally ₹199. Shareable, verifiable, with your name on it." },
  shoutout: { title: "A shout-out or recommendation from our founders", body: "Shravan and Anish write about you on LinkedIn: a shout-out post or a recommendation on your profile. Your first reward." },
};

function Catalogue({ wallet, founders, name }) {
  const reduce = useReducedMotion();
  // Fixed bento order: the big prize leads, cheap and quick ones follow
  const order = ["imagicaa", "aguafuel", "cash50", "shoutout", "certificate"];
  const byKey = Object.fromEntries(wallet.items.map((i) => [i.key, i]));
  return (
    <section className="fs-catalogue" aria-labelledby="fs-cat-title">
      <h2 id="fs-cat-title">What your {PHASE2.coinName} buy</h2>
      <div className="fs-bento">
        {order.filter((k) => byKey[k]).map((k, i) => {
          const it = byKey[k];
          const c = COPY[k] || { title: it.name, body: "" };
          return (
            <motion.article
              key={k}
              className={`fs-tile fs-tile-${k}${it.to_go === 0 ? " is-ready" : ""}`}
              initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
            >
              <Art k={k} founders={founders} name={name} />
              <div className="fs-tile-body">
                <Tags it={it} />
                <h3>{c.title}</h3>
                <p className="fs-tile-copy">{c.body}</p>
                <State it={it} redeemOpen={wallet.redeem_open} />
              </div>
            </motion.article>
          );
        })}
      </div>
      <p className="fs-more"><span className="fs-more-dot" aria-hidden="true" />More brands coming soon. New rewards will show up here.</p>
    </section>
  );
}

/* What earns coins, as a receipt. */
function Earn({ today }) {
  const lines = [
    { Icon: PiCheckBold, what: "Right answer, first try", coins: `+${W.tryPoints[0]}` },
    { Icon: PiCheckBold, what: "Right on the second try", coins: `+${W.tryPoints[1]}` },
    { Icon: PiCheckBold, what: "Right on the third try", coins: `+${W.tryPoints[2]}` },
    { Icon: PiBookOpenTextBold, what: "The day's article, once a day", coins: "+3" },
    { Icon: PiUsersThreeBold, what: "A friend joins with your link and finishes a day (they get +10 too)", coins: `+${W.referralPoints}` },
    { Icon: PiClockCountdownBold, what: `Answered more than ${PHASE2.fullHours} hours after the day opened`, coins: "half" },
  ];
  return (
    <section className="fs-earn" aria-labelledby="fs-earn-title">
      <div className="fs-earn-text">
        <h2 id="fs-earn-title">How you earn</h2>
        <p className="fs-sub">One point is one {PHASE2.coinName.slice(0, -1)}. Days 16 to 30 earn coins. Play a day within {PHASE2.fullHours} hours for full coins; missed days still pay half. Up to {PHASE2.dailyCap} coins a day in total.</p>
        <Link className="wa-btn wa-btn-primary" to={today ? `/winterarc/day/${today}` : "/winterarc/challenge"}>
          {today ? `Play Day ${today}` : "Go to WinterArc"} <PiArrowRightBold aria-hidden="true" />
        </Link>
      </div>
      <div className="fs-receipt" role="table" aria-label="What earns FinCoins">
        <p className="fs-receipt-head" aria-hidden="true"><span>FinCoins receipt</span><span>coins</span></p>
        {lines.map(({ Icon, what, coins }) => (
          <div key={what} className="fs-receipt-row" role="row">
            <span role="cell"><Icon aria-hidden="true" /> {what}</span>
            <strong role="cell">{coins}</strong>
          </div>
        ))}
        <p className="fs-receipt-total"><span>Most you can earn in one day</span><strong>{PHASE2.dailyCap}</strong></p>
      </div>
    </section>
  );
}

function FinePrint() {
  return (
    <section className="fs-fine" aria-label="Store rules">
      <ul>
        <li>Days 16 to 30 earn coins: full for {PHASE2.fullHours} hours after a day opens, half after that, until the end of {PHASE2.earningEnds}.</li>
        <li>Up to {PHASE2.dailyCap} coins a day in total. On-time answers always count first.</li>
        <li>The store stays open until the end of {PHASE2.storeCloses}.</li>
        <li>Each reward once per person. ₹50 cash once a week.</li>
        <li>Limited rewards come in a new batch every Monday.</li>
      </ul>
      <Link to="/winterarc/rules#fincoins">All {PHASE2.coinName} rules</Link>
    </section>
  );
}

function Skeleton() {
  return (
    <div className="fs-skeleton" aria-busy="true" aria-label="Loading your FinCoins">
      <span /><span /><span />
    </div>
  );
}

function Store() {
  const { user } = useAuth0();
  const [wallet, setWallet] = useState(null);
  const [failed, setFailed] = useState(false);
  const [founders, setFounders] = useState([{ slug: FOUNDER_SLUGS[0], name: "Shravan Mutha" }, { slug: FOUNDER_SLUGS[1], name: "Anish Pujari" }]);
  const [today, setToday] = useState(null);

  useEffect(() => {
    document.title = `${PHASE2.coinName} Store | FinEd`;
    let live = true;
    getWinterArcWallet().then((d) => live && setWallet(d)).catch(() => live && setFailed(true));
    getWinterArcStatus().then((s) => live && setToday(s?.today || null)).catch(() => {});
    fetchAuthors()
      .then((list) => {
        if (!live || !Array.isArray(list)) return;
        const found = FOUNDER_SLUGS.map((s) => list.find((a) => a.slug === s)).filter(Boolean);
        if (found.length) setFounders(found);
      })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const name = user?.name || user?.given_name || "";

  if (failed) {
    return (
      <div className="fs-wrap fs-msg">
        <h1>We couldn't load your {PHASE2.coinName}</h1>
        <p>Please refresh the page in a minute.</p>
      </div>
    );
  }
  if (!wallet) return <div className="fs-wrap"><Skeleton /></div>;
  if (!wallet.enabled || !wallet.phase2) {
    return (
      <div className="fs-wrap fs-msg">
        <h1>The {PHASE2.coinName} Store opens on 16 Dec</h1>
        <p>From then, every point you earn in {W.name} is a {PHASE2.coinName.slice(0, -1)} you can spend here.</p>
        <Link className="wa-btn wa-btn-primary" to="/winterarc/challenge">Back to {W.name}</Link>
      </div>
    );
  }

  return (
    <div className="fs-wrap">
      <header className="fs-hero">
        <div className="fs-hero-text">
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
            Learning that <span className="wa-hl">pays you back.</span>
          </motion.h1>
          <motion.p className="fs-lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08, ease: EASE }}>
            Every point you earn is a {PHASE2.coinName.slice(0, -1)}. Spend them on cash, passes and more. Nobody needs to finish first.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.16, ease: EASE }}>
            <a className="wa-btn wa-btn-primary" href="#fs-cat-title">
              See the rewards <PiArrowRightBold aria-hidden="true" />
            </a>
          </motion.div>
        </div>
        <CoinCard name={name} wallet={wallet} />
      </header>

      <Road wallet={wallet} />
      <Catalogue wallet={wallet} founders={founders} name={name} />
      <Earn today={today} />
      <FinePrint />
      {!wallet.redeem_open && (
        <p className="fs-soon"><PiLockSimpleBold aria-hidden="true" /> Redeeming opens by 18 Dec. Everything you earn until then is kept.</p>
      )}
    </div>
  );
}

export default function FinCoinsStore() {
  return (
    <div className="wa fs-page">
      <WinterArcGate>
        <Store />
      </WinterArcGate>
    </div>
  );
}
