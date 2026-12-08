// WinterArc Day 9 v2 Chapter 3 — "The reel's tip, or a basket?".
//   3.1 pick companies (or a preset: the reel's tip, Arjun's EV idea, one
//       from five industries, all ten) for Arjun's ₹60,000;
//   3.2 "Run the year": four headlines drop in one by one, the picked
//       companies they hit shake red or glow green, and the basket's ₹ value
//       rolls to its result;
//   3.3 the same year for the four presets, ₹60,000 each, as bars growing
//       left (loss) or right (gain) from ₹60,000; the reader's basket marked;
//   3.4 the trap: three EV makers share one cause; swap two of them for other
//       industries (−22.3% → +6.3%).
// Drawn and animated with motion (2026-12-08): icons per company, coins
// drop into a drawn basket, headlines flip in, hit companies shake or pulse,
// bars grow, and the swap re-deals the three cards.
// Saved as state.news = {picked, ran, swapped}. Companies and year made up.
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  PiArrowCounterClockwiseBold, PiBatteryChargingFill, PiBicycleFill, PiBooksFill, PiCoffeeFill, PiCraneFill, PiCreditCardFill,
  PiDeviceMobileFill, PiLightningFill, PiMopedFill, PiNewspaperFill, PiPlantFill, PiPlayFill, PiShoppingCartFill, PiSquaresFourFill, PiStackFill, PiSunFill,
} from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { basketSummary, fill, inr, pct } from "./winterarcDays815Math";

const ICONS = { chai: PiCoffeeFill, volt: PiMopedFill, spark: PiBatteryChargingFill, shuttle: PiBicycleFill, pixel: PiCreditCardFill, green: PiShoppingCartFill, byte: PiBooksFill, sun: PiSunFill, kisan: PiPlantFill, steel: PiCraneFill };
const PRESET_ICONS = { reel: PiDeviceMobileFill, ev: PiLightningFill, five: PiSquaresFourFill, all: PiStackFill };

function Co({ k, on, hit, result, onClick, disabled }) {
  const reduce = useReducedMotion();
  const Icon = ICONS[k.id];
  const motionFor = reduce ? {} : hit === "bad" ? { x: [0, -6, 6, -4, 4, 0] } : hit === "good" ? { scale: [1, 1.06, 1] } : {};
  return (
    <motion.button
      type="button"
      className={`wk9-co wk9v-co${on ? " is-on" : ""}${hit ? ` is-${hit}` : ""}`}
      style={{ "--tint": k.tint }}
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      animate={motionFor}
      transition={{ duration: 0.5 }}
    >
      <motion.span className="wk9-co-icon" aria-hidden="true" animate={on && !reduce ? { rotate: [0, -12, 10, 0] } : { rotate: 0 }} transition={{ duration: 0.4 }}>
        <Icon />
      </motion.span>
      <span className="wk9-co-name">
        <strong>{k.name}</strong>
        <small>{k.industry}</small>
      </span>
      <AnimatePresence>
        {result != null && (
          <motion.span className={`wk9-co-r${result < 0 ? " is-neg" : ""}`} initial={reduce ? false : { opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={reduce ? NONE : SPRING}>
            {pct(result, 0)}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/** The basket: a coin in each picked company's colour drops in. */
function Basket({ ids, byId, label }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk9-basket wk9v-basket" aria-live="polite">
      <svg viewBox="0 0 120 54" aria-hidden="true">
        <AnimatePresence>
          {ids.map((id, i) => (
            <motion.circle key={id} r="6.5" fill={byId[id].tint} stroke="#fff" strokeWidth="1.5" initial={reduce ? false : { cx: 20 + (i % 5) * 20, cy: -12, opacity: 0 }} animate={{ cx: 20 + (i % 5) * 20, cy: 26 - Math.floor(i / 5) * 9, opacity: 1 }} exit={{ cy: -12, opacity: 0 }} transition={reduce ? NONE : { type: "spring", stiffness: 200, damping: 14 }} />
          ))}
        </AnimatePresence>
        <path d="M4 26 L116 26 L106 52 L14 52 Z" className="wk9v-basket-body" />
        <path d="M10 34 H110 M12 42 H108" className="wk9v-basket-weave" />
      </svg>
      <strong>{label}</strong>
    </div>
  );
}

export default function Newsroom({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.news || {};
  const save = saver(onState, "news");
  const ids = s.picked || [];
  const byId = useMemo(() => Object.fromEntries(c.companies.map((k) => [k.id, k])), [c.companies]);
  const sum = basketSummary(ids, c.companies);
  const [runKey, setRunKey] = useState(0);
  const p = useTicker(c.news.length, c.msPerHeadline, runKey, s.ran);
  const landed = c.news.slice(0, p);
  const hitOf = (id) => landed.find((n) => n.ids.includes(id));
  const partial = basketSummary(ids.filter((id) => hitOf(id)), c.companies);
  // the basket's value so far: companies already hit at their result, the rest flat
  const sofar = sum.n ? c.amount * (1 + (partial.r * partial.n) / sum.n / 100) : c.amount;
  const reduce = useReducedMotion();

  useEffect(() => {
    if (runKey && p >= c.news.length && !s.ran) save({ ran: true });
  }, [p, runKey, c.news.length, s.ran, save]);

  const isPreset = (pr) => ids.length === pr.ids.length && pr.ids.every((x) => ids.includes(x));
  const toggle = (id) => save({ picked: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id], ran: false });

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk9-presets" role="group" aria-label="Presets">
          {c.presets.map((pr) => (
            <motion.button key={pr.id} type="button" className={`wf-seg-btn wk9v-preset${isPreset(pr) ? " is-on" : ""}`} whileTap={{ scale: 0.95 }} onClick={() => save({ picked: [...pr.ids], ran: false })}>
              {PRESET_ICONS[pr.id] && (() => {
                const I = PRESET_ICONS[pr.id];
                return <I aria-hidden="true" />;
              })()}{" "}
              {pr.label}
            </motion.button>
          ))}
        </div>
        <div className="wk9-co-grid" role="group" aria-label="Companies">
          {c.companies.map((k) => (
            <Co key={k.id} k={k} on={ids.includes(k.id)} onClick={() => toggle(k.id)} />
          ))}
        </div>
        <Basket ids={ids} byId={byId} label={sum.n ? fill(c.texts.count, { n: sum.n, m: sum.m }) : c.texts.empty} />
        <p className="wf-foot">{c.texts.foot}</p>
      </div>
    );
  }

  if (at === 1) {
    const done = p >= c.news.length;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk9-ticker" aria-live="polite">
          <AnimatePresence initial={false}>
            {landed.map((n) => (
              <motion.div key={n.text} className={`wk9-headline wk9v-headline is-${n.tone}`} initial={reduce ? false : { opacity: 0, y: -26, rotateX: 70 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={reduce ? NONE : SPRING}>
                <small>{n.tone === "calm" ? "Also" : "Breaking"}</small>
                {n.text}
              </motion.div>
            ))}
          </AnimatePresence>
          {!landed.length && (
            <div className="wk9-headline is-wait">
              <PiNewspaperFill aria-hidden="true" /> The year hasn't happened yet.
            </div>
          )}
        </div>
        {sum.n ? (
          <div className="wk9-co-grid is-small">
            {ids.map((id) => {
              const k = byId[id];
              const h = hitOf(id);
              return <Co key={id} k={k} on hit={h ? (k.r < 0 ? "bad" : "good") : null} result={h ? k.r : null} disabled />;
            })}
          </div>
        ) : null}
        <div className={`wk9-meter${done && sum.r < 0 ? " is-neg" : done ? " is-pos" : ""}`}>
          <small>Arjun's ₹60,000</small>
          <strong>
            <Num value={sofar} format={(v) => inr(v)} />
          </strong>
        </div>
        <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!sum.n || (runKey && !done)} onClick={() => setRunKey((k) => k + 1)}>
          {runKey || s.ran ? <PiArrowCounterClockwiseBold aria-hidden="true" /> : <PiPlayFill aria-hidden="true" />} {runKey || s.ran ? c.texts.rerun : c.texts.run}
        </motion.button>
        {!sum.n && <p className="wf-out">{c.texts.pick_first}</p>}
        {done && sum.n > 0 && (
          <p className={`wf-out${sum.r < 0 ? " is-warn" : ""}`}>{fill(c.texts.result, { v: inr(c.amount * (1 + sum.r / 100)), r: pct(sum.r) })}</p>
        )}
      </div>
    );
  }

  if (at === 2) {
    const rows = c.presets.map((pr) => ({ ...pr, r: basketSummary(pr.ids, c.companies).r }));
    const mine = rows.find(isPreset);
    if (sum.n && !mine) rows.push({ id: "mine", label: "Your basket", r: sum.r, mine: true });
    const span = 65;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[2]}</p>
        <div className="wk9-bars" role="img" aria-label={rows.map((r) => `${r.label}: ${inr(c.amount * (1 + r.r / 100))}`).join("; ")}>
          <div className="wk9-bars-mid" aria-hidden="true">
            <span>{inr(c.amount)}</span>
          </div>
          {rows.map((r, i) => {
            const w = `${(Math.abs(r.r) / span) * 50}%`;
            const yours = r.mine || (mine && mine.id === r.id);
            return (
              <div key={r.id} className={`wk9-bar-row${yours ? " is-mine" : ""}`} style={{ "--i": i }}>
                <span className="wk9-bar-label">
                  {r.label}
                  {yours && <em>{c.texts.yours}</em>}
                </span>
                <span className="wk9-bar-track">
                  <motion.i className={r.r < 0 ? "is-neg" : "is-pos"} style={{ width: w, [r.r < 0 ? "right" : "left"]: "50%", transformOrigin: r.r < 0 ? "right" : "left", animation: "none" }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={reduce ? NONE : { ...SOFT, delay: 0.25 + i * 0.15 }} />
                </span>
                <strong className={r.r < 0 ? "is-neg" : "is-pos"}>
                  <Num value={c.amount * (1 + r.r / 100)} format={(v) => inr(v)} />
                </strong>
              </div>
            );
          })}
        </div>
        <p className="wf-foot">{c.texts.foot}</p>
      </div>
    );
  }

  const ev = basketSummary(c.evIds, c.companies).r;
  const mix = basketSummary(c.swap, c.companies).r;
  const shown = s.swapped ? c.swap : c.evIds;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[3]}</p>
      <div className={`wk9-trap${s.swapped ? " is-swapped" : ""}`}>
        <AnimatePresence mode="wait">
          <motion.div key={String(!!s.swapped)} className="wk9-trap-cause" initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {!s.swapped && <PiLightningFill aria-hidden="true" />} {s.swapped ? c.texts.three_causes : c.texts.one_cause}
          </motion.div>
        </AnimatePresence>
        <div className="wk9-co-grid is-three">
          <AnimatePresence mode="popLayout">
            {shown.map((id) => (
              <motion.div key={id} layout initial={reduce ? false : { opacity: 0, scale: 0.6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6, rotate: 8 }} transition={reduce ? NONE : SPRING}>
                <Co k={byId[id]} on hit={byId[id].r < 0 ? "bad" : "good"} result={byId[id].r} disabled />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className={`wk9-meter${(s.swapped ? mix : ev) < 0 ? " is-neg" : " is-pos"}`}>
          <small>Basket</small>
          <strong>
            <Num value={c.amount * (1 + (s.swapped ? mix : ev) / 100)} format={(v) => inr(v)} /> ({pct(s.swapped ? mix : ev)})
          </strong>
        </div>
      </div>
      <motion.button type="button" className="wf-act wf-act--ghost" whileTap={{ scale: 0.97 }} onClick={() => save({ swapped: !s.swapped })}>
        {s.swapped ? c.texts.back_btn : c.texts.swap_btn}
      </motion.button>
      {s.swapped && <p className="wf-out" aria-live="polite">{fill(c.texts.swapped, { ev: pct(ev), mix: pct(mix) })}</p>}
    </div>
  );
}
