// WinterArc Day 25 v2 Chapter 3 — "After you press Buy", drawn and animated
// with motion.
//   3.1 "Play day 0 to day 1": a day dial turns; a ₹ coin travels Arjun →
//       clearing → seller while a share certificate travels seller →
//       clearing → Arjun's demat;
//   3.2 a contract note: tap each charge line and it drops in with a coin,
//       the total rolling up;
//   3.3 Once a year / Monthly / Daily: a bar springs to a year's charges for
//       a ₹6,000 buy-and-sell at that pace.
// Saved as state.settle = {played, lines, pace}. Rates real (Dec 2026),
// broker fee and paces made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiCertificateFill, PiPlayFill, PiUserFill, PiVaultFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING, useAfter } from "./waMotion";
import { saver, stepAt } from "./waState";
import { charges, fill, inr } from "./winterarcDays1630Math";

function Flow({ runKey, done }) {
  const reduce = useReducedMotion();
  const P = { arjun: 40, clear: 170, seller: 300 };
  return (
    <svg viewBox="0 0 340 170" className="wk22-chart" role="img" aria-label={done ? "Day 1: money reached the seller and shares reached Arjun" : "Day 0: the trade"}>
      {[
        { x: P.arjun, Icon: PiUserFill, l: "Arjun" },
        { x: P.clear, Icon: PiBankFill, l: "Clearing corp." },
        { x: P.seller, Icon: PiUserFill, l: "Seller" },
      ].map((n) => (
        <g key={n.l}>
          <circle cx={n.x} cy="90" r="24" className="wk10v-stop" />
          <g transform={`translate(${n.x - 12} 78)`} className="wk10v-stop-icon">
            <n.Icon size={24} />
          </g>
          <text x={n.x} y="132" textAnchor="middle" className="wk10v-stop-label">{n.l}</text>
        </g>
      ))}
      <g transform="translate(26 140)" className="wk25-vault">
        <PiVaultFill size={22} />
      </g>
      <text x="62" y="156" className="wk18-tick-t">his demat</text>
      <motion.g initial={false} animate={{ rotate: runKey > 0 ? 360 * runKey : done ? 360 : 0 }} transition={reduce ? NONE : { duration: 2.2 }} style={{ transformOrigin: "170px 30px" }}>
        <circle cx="170" cy="30" r="18" className="wk25-dial" />
        <line x1="170" y1="30" x2="170" y2="16" className="wk19-hand" />
      </motion.g>
      <text x="200" y="34" className="wk25-daytxt">{done ? "Day 1" : "Day 0"}</text>
      {runKey > 0 && !reduce && (
        <>
          <motion.g key={`m${runKey}`} initial={{ x: P.arjun, y: 60 }} animate={{ x: [P.arjun, P.clear, P.seller], y: [60, 52, 60] }} transition={{ duration: 2.2, ease: "easeInOut" }}>
            <circle r="9" className="wa-coin" />
            <text y="3.5" textAnchor="middle" className="wa-coin-t" style={{ fontSize: 9 }}>₹</text>
          </motion.g>
          <motion.g key={`s${runKey}`} initial={{ x: P.seller, y: 118 }} animate={{ x: [P.seller, P.clear, P.arjun], y: [118, 112, 140] }} transition={{ duration: 2.2, ease: "easeInOut" }}>
            <g transform="translate(-10 -10)" className="wk10v-cert">
              <PiCertificateFill size={20} />
            </g>
          </motion.g>
        </>
      )}
    </svg>
  );
}

export default function SettleClock({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.settle || {};
  const save = saver(onState, "settle");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const arrived = useAfter(runKey, 2200);
  const buy = charges(c.amount, c.rates, "buy");
  const sell = charges(c.amount, c.rates, "sell");

  if (at === 0) {
    const done = arrived || (!!s.played && !runKey);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk25-stage">
          <Flow runKey={runKey} done={done} />
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && !arrived}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ played: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
        </motion.button>
        {done && <p className="wf-out" aria-live="polite">{c.texts.played}</p>}
      </div>
    );
  }

  if (at === 1) {
    const rows = [
      { id: "broker", label: "Broker fee*", v: buy.broker },
      { id: "stt", label: "STT, 0.1%", v: buy.stt },
      { id: "exch", label: "Exchange + SEBI fees", v: buy.exch },
      { id: "stamp", label: "Stamp duty, 0.015%", v: buy.stamp },
      { id: "gst", label: "GST, 18% on fees", v: buy.gst },
    ];
    const lines = s.lines || [];
    const total = rows.filter((r) => lines.includes(r.id)).reduce((t, r) => t + r.v, 0);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk25-stage wk13v-col">
          <div className="wk25-note">
            <div className="wk25-note-head">
              <span>100 Kulhad* × ₹60</span>
              <b>{inr(c.amount)}</b>
            </div>
            {rows.map((r) => {
              const on = lines.includes(r.id);
              return (
                <motion.button key={r.id} type="button" className={`wk25-line${on ? " is-on" : ""}`} aria-pressed={on} whileTap={{ scale: 0.98 }} onClick={() => !on && save({ lines: [...lines, r.id] })}>
                  <span>{r.label}</span>
                  <AnimatePresence>
                    {on ? (
                      <motion.b key="v" initial={reduce ? false : { y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
                        ₹{r.v.toFixed(2)}
                      </motion.b>
                    ) : (
                      <small key="t">Tap</small>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
            <div className="wk25-note-head is-total">
              <span>Charges so far</span>
              <b>
                <Num value={total} format={(v) => `₹${v.toFixed(2)}`} />
              </b>
            </div>
          </div>
        </div>
        <p className="wf-out" aria-live="polite">{lines.length === rows.length ? fill(c.texts.total, { t: buy.total.toFixed(1) }) : c.texts.lines}</p>
        <p className="wf-foot">{c.texts.foot}</p>
      </div>
    );
  }

  const pace = c.paces.find((p) => p.id === s.pace) || c.paces[0];
  const yearCost = (buy.total + sell.total) * pace.trades;
  const max = (buy.total + sell.total) * c.paces.at(-1).trades;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk25-stage wk13v-col">
        <div className="wk25-pace">
          {c.paces.map((p) => {
            const v = (buy.total + sell.total) * p.trades;
            return (
              <div key={p.id} className={`wk25-pace-row${p.id === pace.id ? " is-on" : ""}`}>
                <span>{p.label}</span>
                <div className="wk18-meter-track">
                  <motion.i className={p.trades > 100 ? "is-growth is-hot" : "is-pe"} initial={false} animate={{ width: `${Math.max(1.5, (v / max) * 100)}%` }} transition={reduce ? NONE : SOFT} />
                </div>
                <b>{inr(Math.round(v))}</b>
              </div>
            );
          })}
        </div>
      </div>
      <Seg label="How often" value={pace.id} onPick={(v) => save({ pace: v })} options={c.paces.map((p) => ({ id: p.id, label: p.label }))} />
      <AnimatePresence mode="wait">
        <motion.p key={pace.id} className={`wf-out${pace.trades > 100 ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {fill(c.texts.pace, { p: pace.label, c: Math.round(yearCost).toLocaleString("en-IN") })}
        </motion.p>
      </AnimatePresence>
      <p className="wf-foot">{c.texts.paceFoot}</p>
    </div>
  );
}
