/* The FinCoins Store (/fincoins), WinterArc Phase 2 (from 16 Dec, migration 030).
   1 point = 1 FinCoin. This page is the reward side of learning: your card
   and balance, the road from 0 to the top reward, every reward with real art,
   and what earns coins. Redeeming (Drop 2, migration 032) is open from
   wallet.redeem_opens_at: Redeem -> confirm -> (mobile number if missing) ->
   done. The certificate needs wallet.cert_min_days of 30 days done and, once
   redeemed, opens the site's certificate flow straight away. It can also be
   had for ₹199 (migration 038): ask here -> the team sends the UPI QR -> an
   admin marks it paid -> it unlocks here.
   Members only (WinterArcGate). Stock numbers are never shown. */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import {
  PiArrowRightBold, PiBookOpenTextBold, PiCertificateBold, PiCheckBold, PiClockCountdownBold, PiDropBold, PiLinkedinLogoFill,
  PiLockSimpleBold, PiMoneyBold, PiPhoneBold, PiSealCheckBold, PiTicketBold, PiUsersThreeBold, PiWarningCircleBold, PiXBold,
} from "react-icons/pi";
import { fetchAuthors, getFinCoinsFeed, getWinterArcStatus, getWinterArcWallet, redeemFinCoins, requestWinterArcCertificate } from "../../services/api";
import CertificatePreview from "../../components/Certificate/CertificatePreview";
import CertificateModal from "../../components/Certificate/CertificateModal";
import { PhoneModal } from "./PhonePrompt";
import { trackEvent } from "../../utils/analytics";
import WinterArcGate from "./WinterArcGate";
import FinCoin from "./FinCoin";
import { PHASE2, WINTERARC as W } from "./winterarcConfig";
import "./WinterArcLanding.css";
import "./FinCoinsStore.css";

const EASE = [0.16, 1, 0.3, 1];
const CERT_SLUG = "winterarc";
const opensOn = (w) => new Date(w.redeem_opens_at || "2026-12-18T00:00:00+05:30")
  .toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const storeClosed = (w) => !!w.store_closes_at && new Date(w.now || Date.now()) >= new Date(w.store_closes_at);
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

/* The certificate's rule, shown before and after redeeming (owner, 16 Dec) */
function CertRule({ it, wallet }) {
  const need = wallet.cert_min_days || 18;
  const done = wallet.days_done || 0;
  const met = done >= need;
  return (
    <p className={`fs-rule${met ? " is-met" : ""}`}>
      {met ? <PiSealCheckBold aria-hidden="true" /> : <PiCertificateBold aria-hidden="true" />}
      <span>
        {it.redeemed
          ? <>Unlocked. You finished <strong>{done} of 30</strong> days (needs {need}, that's 60%).</>
          : <>Needs <strong>{need} of 30</strong> days done (60%). You've done <strong>{done}</strong>.</>}
      </span>
    </p>
  );
}

/* ₹199, or the club price with ₹199 struck out */
function Price({ req }) {
  if (!(req.full_price > req.price)) return <>₹{req.price}</>;
  return (
    <>
      <s className="fs-was"><span className="fs-sr">Usual price </span>₹{req.full_price}</s>{" "}
      <span className="fs-sr">Your price </span>₹{req.price}
    </>
  );
}

/* The paid way to the certificate, once the 18 days are done. Club members see
   their price before that too. */
function PayOption({ it, wallet, onPay }) {
  const req = wallet.cert_request;
  if (!req?.enabled || it.redeemed) return null;
  if (it.days_left > 0) {
    return req.discount ? <p className="fs-deal"><span className="fs-tag">{req.discount}</span> <Price req={req} /></p> : null;
  }
  if (req.status) {
    return (
      <div className="fs-pay" role="status">
        <p>
          <PiClockCountdownBold aria-hidden="true" />
          <span>
            <strong>{req.status === "contacted" ? "Waiting for your payment." : "Request received."}</strong>{" "}
            {req.status === "contacted"
              ? "The FinEd team has contacted you with the payment QR."
              : `The FinEd team will send you a payment QR within 48 hours${req.phone ? `, on your number ${req.phone}` : ""}.`}{" "}
            Your certificate unlocks here once we confirm your payment of <Price req={req} />{req.discount ? ` (${req.discount})` : ""}.
          </span>
        </p>
      </div>
    );
  }
  return (
    <div className="fs-pay">
      {req.discount && <p className="fs-deal"><span className="fs-tag">{req.discount}</span></p>}
      <button type="button" className="wa-btn wa-btn-ghost fs-redeem" onClick={() => onPay(it)}><span>Get it for <Price req={req} /></span></button>
    </div>
  );
}

function State({ it, wallet, onRedeem, onCert }) {
  const open = wallet.redeem_open;
  const cert = it.key === "certificate";
  // The last store week (28 Dec - 5 Jan) has no Monday restock
  const lastWeek = wallet.store_week === 3;

  // Already mine
  if (it.redeemed) {
    if (cert) {
      return (
        <div className="fs-state is-ready">
          <button type="button" className="wa-btn wa-btn-primary fs-redeem" onClick={onCert}>
            Get your certificate <PiArrowRightBold aria-hidden="true" />
          </button>
        </div>
      );
    }
    return (
      <div className="fs-state is-done">
        <p><PiSealCheckBold aria-hidden="true" />
          {it.per_person === "weekly" ? (lastWeek ? "Taken this week. The store closes on 5 Jan." : "Taken this week. It's back on Monday.") : "Redeemed. We'll contact you within 48 hours."}
        </p>
      </div>
    );
  }
  if (it.to_go > 0) {
    const pct = Math.round((100 * it.progress) / Math.max(it.cost, 1));
    return (
      <div className="fs-state">
        <div className="fs-mini" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
        <p><strong>{fmt(it.to_go)}</strong> more to go</p>
      </div>
    );
  }
  if (cert && it.days_left > 0) {
    return (
      <div className="fs-state is-wait">
        <p><PiLockSimpleBold aria-hidden="true" /> {it.days_left} more {it.days_left === 1 ? "day" : "days"} to unlock it.</p>
      </div>
    );
  }
  if (!open && storeClosed(wallet)) {
    return (
      <div className="fs-state is-wait">
        <p><PiLockSimpleBold aria-hidden="true" /> Redeeming with FinCoins has closed.</p>
      </div>
    );
  }
  if (!open) {
    return (
      <div className="fs-state is-ready">
        <p><PiCheckBold aria-hidden="true" /> You've reached it. Redeeming opens on {opensOn(wallet)}.</p>
      </div>
    );
  }
  if (it.sold_out) {
    return (
      <div className="fs-state is-wait">
        <p><PiClockCountdownBold aria-hidden="true" /> {lastWeek ? "All gone." : "This week's batch is gone. A new one comes on Monday."}</p>
      </div>
    );
  }
  return (
    <div className="fs-state is-ready">
      <button type="button" className="wa-btn wa-btn-primary fs-redeem" onClick={() => onRedeem(it)}>Redeem</button>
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
            courseTitle="WinterArc 2026"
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
  certificate: { title: "Your WinterArc certificate", body: "Use FinCoins or pay by UPI. Shareable, verifiable, with your name on it." },
  shoutout: { title: "A shout-out or recommendation from our founders", body: "Shravan and Anish write about you on LinkedIn: a shout-out post or a recommendation on your profile. Your first reward." },
};

function Catalogue({ wallet, founders, name, onRedeem, onCert, onPay }) {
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
              id={k === "certificate" ? "certificate" : undefined}
              className={`fs-tile fs-tile-${k}${it.to_go === 0 ? " is-ready" : ""}`}
              // no fade-in when a link jumps straight to it: it must never be blank
              initial={reduce || (k === "certificate" && window.location.hash === "#certificate") ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
            >
              <Art k={k} founders={founders} name={name} />
              <div className="fs-tile-body">
                <Tags it={it} />
                <h3>{c.title}</h3>
                <p className="fs-tile-copy">{c.body}</p>
                {k === "certificate" && <CertRule it={it} wallet={wallet} />}
                <State it={it} wallet={wallet} onRedeem={onRedeem} onCert={onCert} />
                {k === "certificate" && <PayOption it={it} wallet={wallet} onPay={onPay} />}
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

function FinePrint({ wallet }) {
  return (
    <section className="fs-fine" aria-label="Store rules">
      <ul>
        <li>Days 16 to 30 earn coins: full for {PHASE2.fullHours} hours after a day opens, half after that, until the end of {PHASE2.earningEnds}.</li>
        <li>Up to {PHASE2.dailyCap} coins a day in total. On-time answers always count first.</li>
        <li>The store stays open until the end of {PHASE2.storeCloses}.</li>
        <li>Each reward once per person. ₹50 cash once a week.</li>
        <li>Limited rewards come in a new batch every Monday.</li>
        <li>You need a mobile number on your WinterArc profile to redeem.</li>
        <li>The FinEd team contacts you within 48 hours. Rewards can take 24 hours to 30 days to reach you.</li>
        <li>The certificate needs {wallet.cert_min_days || W.certificateMinDays} of the 30 days done (60%). It unlocks as soon as you redeem it, or once we confirm your payment ({W.certificatePrice}, or {W.certificatePartnerPrice} for E-Cell RBU, FCC VJTI and FinEd community members).</li>
      </ul>
      <Link to="/winterarc/rules#fincoins">All {PHASE2.coinName} rules</Link>
    </section>
  );
}

/* "Recently redeemed": first name + college only (public endpoint) */
const FEED_WHAT = { shoutout: "a founders' shout-out", aguafuel: "Aguafuel", cash50: "₹50 cash", certificate: "the certificate", imagicaa: "Imagicaa passes" };
function ago(at) {
  const m = Math.max(1, Math.round((Date.now() - new Date(at).getTime()) / 60000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
}
function Feed({ feed }) {
  if (!feed?.length) return null;
  return (
    <section className="fs-feed" aria-label="Recently redeemed">
      <p className="fs-feed-head"><span className="fs-feed-dot" aria-hidden="true" /> Recently redeemed</p>
      <ul>
        {feed.slice(0, 8).map((f, i) => (
          <li key={`${f.at}-${i}`}>
            <FinCoin size={18} simple />
            <span><strong>{f.first_name}</strong>{f.college ? `, ${f.college}` : ""} got {FEED_WHAT[f.item] || "a reward"}</span>
            <time dateTime={f.at}>{ago(f.at)}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Redeem: confirm -> working -> done (or a clear error). */
function RedeemSheet({ it, wallet, onClose, onDone, onCert, onNeedPhone }) {
  const [step, setStep] = useState("confirm"); // confirm | busy | done | error
  const [msg, setMsg] = useState("");
  const closeRef = useRef(null);
  const cert = it.key === "certificate";
  const c = COPY[it.key] || { title: it.name };

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && step !== "busy" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step]);

  const go = async () => {
    setStep("busy");
    try {
      const res = await redeemFinCoins(it.key);
      trackEvent("fincoins_redeem", { item: it.key, cost: it.cost });
      setMsg(res.message || "");
      setStep("done");
      onDone(res.wallet);
    } catch (err) {
      if (err.status === 409 && /mobile number/i.test(err.message || "")) {
        onNeedPhone();
        return;
      }
      setMsg(err.message || "Couldn't redeem. Please try again.");
      setStep("error");
    }
  };

  return createPortal(
    <div className="wa fs-sheet-overlay" onMouseDown={(e) => e.target === e.currentTarget && step !== "busy" && onClose()}>
      <div className="fs-sheet" role="dialog" aria-modal="true" aria-labelledby="fs-sheet-title">
        <button ref={closeRef} type="button" className="fs-sheet-close" onClick={onClose} disabled={step === "busy"} aria-label="Close">
          <PiXBold aria-hidden="true" />
        </button>
        {step === "done" ? (
          <motion.div className="fs-sheet-done" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, ease: EASE }}>
            <span className="fs-sheet-seal" aria-hidden="true"><PiSealCheckBold /></span>
            <h2 id="fs-sheet-title">{cert ? "Certificate unlocked" : "Redeemed!"}</h2>
            <p>{cert ? "Confirm the name to print on it, then download it or add it to LinkedIn." : msg}</p>
            {cert ? (
              <button type="button" className="wa-btn wa-btn-primary" onClick={onCert}>Get your certificate <PiArrowRightBold aria-hidden="true" /></button>
            ) : (
              <Link className="wa-btn wa-btn-primary" to="/winterarc/rewards">See my rewards <PiArrowRightBold aria-hidden="true" /></Link>
            )}
          </motion.div>
        ) : (
          <>
            <p className="fs-sheet-kicker">{PHASE2.coinName} Store</p>
            <h2 id="fs-sheet-title">Spend {fmt(it.cost)} {PHASE2.coinName} on {c.title.replace(/^Your /, "your ")}?</h2>
            <div className="fs-sheet-math" aria-label="Your coins">
              <span>You have</span><strong>{fmt(wallet.balance)}</strong>
              <span>This costs</span><strong>−{fmt(it.cost)}</strong>
              <span>Left after</span><strong>{fmt(wallet.balance - it.cost)}</strong>
            </div>
            <ul className="fs-sheet-notes">
              {cert ? (
                <li>Your certificate unlocks straight away. You confirm the name on it next.</li>
              ) : (
                <>
                  <li><PiPhoneBold aria-hidden="true" /> The FinEd team contacts you on your number within 48 hours.</li>
                  <li className="fs-sheet-small">Rewards can take 24 hours to 30 days to reach you.</li>
                </>
              )}
              <li>Coins can't be returned once spent.</li>
            </ul>
            {step === "error" && <p className="fs-sheet-error" role="alert"><PiWarningCircleBold aria-hidden="true" /> {msg}</p>}
            <div className="fs-sheet-actions">
              <button type="button" className="wa-btn wa-btn-ghost" onClick={onClose} disabled={step === "busy"}>Not now</button>
              <button type="button" className="wa-btn wa-btn-primary" onClick={go} disabled={step === "busy"}>
                {step === "busy" ? "Redeeming…" : `Redeem for ${fmt(it.cost)}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

/* Ask to buy the certificate: confirm -> working -> sent (or a clear error). */
function PaySheet({ req, onClose, onDone, onNeedPhone }) {
  const [step, setStep] = useState("confirm"); // confirm | busy | done | error
  const [msg, setMsg] = useState("");
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && step !== "busy" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step]);

  const go = async () => {
    setStep("busy");
    try {
      const res = await requestWinterArcCertificate();
      trackEvent("certificate_request", { price: req.price });
      setStep("done");
      onDone(res.wallet);
    } catch (err) {
      if (err.status === 409 && /mobile number/i.test(err.message || "")) {
        onNeedPhone();
        return;
      }
      setMsg(err.message || "Couldn't send your request. Please try again.");
      setStep("error");
    }
  };

  return createPortal(
    <div className="wa fs-sheet-overlay" onMouseDown={(e) => e.target === e.currentTarget && step !== "busy" && onClose()}>
      <div className="fs-sheet" role="dialog" aria-modal="true" aria-labelledby="fs-pay-title">
        <button ref={closeRef} type="button" className="fs-sheet-close" onClick={onClose} disabled={step === "busy"} aria-label="Close">
          <PiXBold aria-hidden="true" />
        </button>
        {step === "done" ? (
          <motion.div className="fs-sheet-done" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, ease: EASE }}>
            <span className="fs-sheet-seal" aria-hidden="true"><PiSealCheckBold /></span>
            <h2 id="fs-pay-title">Request received</h2>
            <p>The FinEd team will send you a payment QR within 48 hours. Your certificate unlocks on this page once we confirm your payment.</p>
            <button type="button" className="wa-btn wa-btn-primary" onClick={onClose}>Done</button>
          </motion.div>
        ) : (
          <>
            <p className="fs-sheet-kicker">WinterArc certificate</p>
            <h2 id="fs-pay-title">Get your certificate for <Price req={req} />?</h2>
            {req.discount && <p className="fs-deal"><span className="fs-tag">{req.discount}</span></p>}
            <ul className="fs-sheet-notes">
              <li><PiPhoneBold aria-hidden="true" /> The FinEd team sends a UPI QR to your number within 48 hours.</li>
              <li>Once we confirm your payment, your certificate unlocks here.</li>
              <li>You don&apos;t pay anything now, and your {PHASE2.coinName} stay yours.</li>
              <li className="fs-sheet-small">We never ask for your OTP, UPI PIN or card number.</li>
            </ul>
            {step === "error" && <p className="fs-sheet-error" role="alert"><PiWarningCircleBold aria-hidden="true" /> {msg}</p>}
            <div className="fs-sheet-actions">
              <button type="button" className="wa-btn wa-btn-ghost" onClick={onClose} disabled={step === "busy"}>Not now</button>
              <button type="button" className="wa-btn wa-btn-primary" onClick={go} disabled={step === "busy"}>
                {step === "busy" ? "Sending…" : "Send request"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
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
  const [feed, setFeed] = useState([]);
  const [picked, setPicked] = useState(null);     // the reward being redeemed
  const [paying, setPaying] = useState(false);    // `picked` is being bought with money, not with coins
  const [askPhone, setAskPhone] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const phoneSaved = useRef(false);

  const refreshFeed = useCallback(() => {
    getFinCoinsFeed().then((d) => setFeed(d?.feed || [])).catch(() => {});
  }, []);

  useEffect(() => {
    document.title = `${PHASE2.coinName} Store | FinEd`;
    let live = true;
    getWinterArcWallet().then((d) => live && setWallet(d)).catch(() => live && setFailed(true));
    getFinCoinsFeed().then((d) => live && setFeed(d?.feed || [])).catch(() => {});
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

  // /fincoins#certificate (notification, landing page): the tile only exists once the wallet has loaded
  const ready = !!wallet?.enabled;
  useEffect(() => {
    if (!ready || window.location.hash !== "#certificate") return undefined;
    // twice: images above it can still move the page after the first jump
    const ts = [120, 800].map((ms) => setTimeout(() => document.getElementById("certificate")?.scrollIntoView({ block: "center", behavior: "instant" }), ms));
    return () => ts.forEach(clearTimeout);
  }, [ready]);

  const name = user?.name || user?.given_name || "";

  // Redeem: a missing mobile number is asked for first, then the sheet opens
  const startRedeem = (it, pay = false) => {
    phoneSaved.current = false;
    setPaying(pay);
    if (wallet?.phone_missing) {
      setPicked(it);
      setAskPhone(true);
      return;
    }
    setPicked(it);
  };
  const onPhoneSaved = () => {
    phoneSaved.current = true;
    setWallet((w) => (w ? { ...w, phone_missing: false } : w));
  };
  // Closing the number box without saving drops the redeem; after saving, the sheet opens
  const closePhone = () => {
    setAskPhone(false);
    if (!phoneSaved.current) setPicked(null);
  };
  const onRedeemed = (next) => {
    if (next) setWallet(next);
    refreshFeed();
  };
  const openCert = () => {
    setPicked(null);
    setCertOpen(true);
  };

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

      <Feed feed={feed} />
      <Road wallet={wallet} />
      {wallet.phone_missing && (
        <p className="fs-phone-note"><PiPhoneBold aria-hidden="true" /> Add your mobile number before you redeem, so the FinEd team can reach you.
          <button type="button" className="fs-link" onClick={() => setAskPhone(true)}>Add number</button>
        </p>
      )}
      <Catalogue wallet={wallet} founders={founders} name={name} onRedeem={(it) => startRedeem(it)} onCert={openCert} onPay={(it) => startRedeem(it, true)} />
      <Earn today={today} />
      <FinePrint wallet={wallet} />
      {!wallet.redeem_open && (
        <p className="fs-soon"><PiLockSimpleBold aria-hidden="true" /> {storeClosed(wallet)
          ? `The ${PHASE2.storeName} closed at the end of ${PHASE2.storeCloses}.`
          : `Redeeming opens on ${opensOn(wallet)}. Everything you earn until then is kept.`}</p>
      )}

      {askPhone && (
        <PhoneModal
          onClose={closePhone}
          onSaved={onPhoneSaved}
          copy={paying ? {
            text: "The FinEd team sends your payment QR to this number.",
            why: "Only the FinEd team sees it.",
            done: "Saved. You can send your request now.",
            later: "Not now",
            placement: "certificate_request",
          } : {
            text: "You need it to redeem. The FinEd team calls or messages you on it within 48 hours to send your reward.",
            why: "Only the FinEd team sees it. One number can redeem each reward once.",
            done: "Saved. You can redeem now.",
            later: "Not now",
            placement: "fincoins_store",
          }}
        />
      )}
      {picked && paying && !askPhone && (
        <PaySheet
          req={wallet.cert_request}
          onClose={() => setPicked(null)}
          onDone={(next) => next && setWallet(next)}
          onNeedPhone={() => {
            phoneSaved.current = false;
            setWallet((w) => ({ ...w, phone_missing: true }));
            setAskPhone(true);
          }}
        />
      )}
      {picked && !paying && !askPhone && (
        <RedeemSheet
          it={picked}
          wallet={wallet}
          onClose={() => setPicked(null)}
          onDone={onRedeemed}
          onCert={openCert}
          onNeedPhone={() => {
            phoneSaved.current = false;
            setWallet((w) => ({ ...w, phone_missing: true }));
            setAskPhone(true);
          }}
        />
      )}
      {certOpen && <CertificateModal courseSlug={CERT_SLUG} courseTitle="WinterArc 2026" onClose={() => setCertOpen(false)} />}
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
