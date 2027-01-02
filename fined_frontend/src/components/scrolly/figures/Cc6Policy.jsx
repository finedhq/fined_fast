// Module B, Chapter 1: a specimen policy sheet, laid out like the Customer
// Information Sheet insurers send. Arjun asks, the reader taps the line that
// answers, and the meaning opens under that line with a worked example.
// Saved as state.policy = { open, found: {step:[ids]}, miss, last }.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCheckCircleFill, PiXCircleFill } from "react-icons/pi";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Arjun } from "./cc6Art";

// Rows of the sheet. Lines with an id can be tapped; `split` and `wait` draw
// the example that opens under the line.
const ROWS = [
  { n: 1, title: "Sum insured", lines: [{ id: "cover", k: "Sum insured", v: "₹3,00,000 in one policy year", c: "2.1", plain: "This is the most the insurer pays in one year. If a bill is bigger, Arjun pays the rest.", split: ["A ₹3,60,000 bill", 300000, 60000] }] },
  { n: 2, title: "Coverage", lines: [{ v: "Hospital stays of 24 hours or more", c: "3.1" }] },
  { n: 3, title: "Exclusions", lines: [{ id: "items", k: "Exclusions", v: "Gloves, masks and other throwaway items", c: "3.6", plain: "These lines are on most hospital bills. The policy pays none of them, so Arjun does.", split: ["₹15,000 of gloves and masks", 0, 15000] }] },
  { n: 4, title: "Waiting period", lines: [
    { id: "d30", k: "First 30 days", v: "30 days: no illness claims. Accidents are paid.", c: "4.2", plain: "Say he falls ill on day 7. Dengue isn't paid. A broken arm from a fall on day 7 is paid.", wait: ["Day 7", 7 / 45, 30 / 45, "30 days", [["Dengue", false], ["A fall", true]]] },
    { id: "m24", k: "24 months", v: "24 months: listed conditions, such as hernia", c: "4.3", plain: "Planned surgeries on the list have to wait two years. After that they are covered.", wait: ["Month 20", 20 / 36, 24 / 36, "24 months", [["Hernia surgery", false]]] },
    { id: "old", k: "36 months", v: "36 months: past illness, if declared in the form", c: "4.4", plain: "Two conditions: he waits 36 months, and he writes it on the form. If he hides it, he may never be covered for it.", wait: ["Month 40", 40 / 48, 36 / 48, "36 months", [["Written on the form", true], ["Left out", false]]] }] },
  { n: 5, title: "Limits", lines: [
    { id: "room", k: "Room rent", v: "Room rent: up to ₹4,000 a day", c: "5.1", plain: "He can take any room. But if he takes a ₹5,000 room, he pays ₹1,000 himself, every day he stays.", split: ["A ₹5,000 room, each day", 4000, 1000] },
    { id: "share", k: "Co-payment", v: "Co-payment: 10% of each approved claim", c: "5.2", plain: "He pays one-tenth of every approved claim. The insurer pays the other nine-tenths.", split: ["A ₹1,00,000 approved claim", 90000, 10000] }] },
  { n: 6, title: "Complaints", lines: [{ v: "Write to us first, then to the Insurance Ombudsman", c: "6.1" }] },
];
const LINES = ROWS.flatMap((r) => r.lines.filter((l) => l.id));
const ASK = [null, { q: "How much will you pay at most?", want: ["cover"] }, { q: "I get dengue next week. Am I covered?", want: ["d30"] }, { q: "What about my old asthma?", want: ["old"] }, { q: "What will I pay even when you say yes?", want: ["room", "share", "items"] }];
const rs = (v) => `₹${v.toLocaleString("en-IN")}`;

function Split({ data: [label, insurer, him] }) {
  const reduce = useReducedMotion();
  const t = (delay) => (reduce ? NONE : { ...SOFT, delay });
  return (
    <div className="cc6-split"><small>{label}</small>
      <div>{insurer > 0 && <motion.span className="is-ins" style={{ flexGrow: Math.max(insurer, (insurer + him) * 0.3) }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={t(0.15)}>Insurer {rs(insurer)}</motion.span>}<motion.span className="is-him" style={{ flexGrow: Math.max(him, (insurer + him) * 0.36) }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={t(0.5)}>Arjun {rs(him)}</motion.span></div>
    </div>
  );
}

function Wait({ data: [now, at, end, label, cases] }) {
  const reduce = useReducedMotion();
  return (
    <div className="cc6-waitbar">
      <div className="cc6-waitline"><i style={{ width: `${end * 100}%` }}>{label} wait</i><i>covered</i><motion.b initial={reduce ? false : { left: "0%" }} animate={{ left: `${at * 100}%` }} transition={reduce ? NONE : { ...SOFT, delay: 0.2 }}>{now}</motion.b></div>
      <p>{cases.map(([c, ok]) => <span key={c} className={ok ? "is-ok" : "is-no"}>{ok ? <PiCheckCircleFill aria-hidden="true" /> : <PiXCircleFill aria-hidden="true" />} {c}: {ok ? "paid" : "not paid"}</span>)}</p>
    </div>
  );
}

export default function Cc6Policy({ step, state = {}, onState }) {
  const at = stepAt(step, 4);
  const s = state.policy || {};
  const save = saver(onState, "policy");
  const reduce = useReducedMotion();
  const ask = ASK[at];
  const found = s.found?.[at] || [];
  const miss = s.miss?.at === at ? s.miss : null;
  const shown = ask ? (found.includes(s.last) ? s.last : found.at(-1)) : s.open;
  const tap = (id) => {
    if (!ask) return save({ open: s.open === id ? null : id });
    if (!ask.want.includes(id)) return save({ miss: { at, id, n: (s.miss?.n || 0) + 1 } });
    return save({ miss: null, last: id, found: { ...(s.found || {}), [at]: [...new Set([...found, id])] } });
  };
  const all = ask && ask.want.every((w) => found.includes(w));
  const left = ask ? ask.want.length - found.length : 0;
  const reply = !ask ? "Tap an underlined line to see what it means." : all ? (ask.want.length > 1 ? "All three. These made the cuts in the claim machine." : "That's the line.") : miss ? `"${LINES.find((l) => l.id === miss.id).k}" doesn't answer this one. Try another line.` : found.length ? `Yes. ${left} more to find.` : "Tap the line that answers him.";
  return (
    <div className="wf-figure">
      <div className="cc6-asker">
        <svg viewBox="-34 -228 68 84" aria-hidden="true"><Arjun mood={all ? "happy" : "ok"} /></svg>
        <div><AnimatePresence mode="wait" initial={false}><motion.p key={at} initial={reduce ? false : { scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>{ask ? ask.q : "What am I buying?"}</motion.p></AnimatePresence><small className={all ? "is-ok" : miss ? "is-no" : ""} aria-live="polite">{reply}</small></div>
      </div>
      <motion.div className="cc6-cis" initial={reduce ? false : { y: 24, rotate: -1, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
        <header><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#0f766e" /><path d="M20 8 C30 16 30 26 20 32 C10 26 10 16 20 8 Z" fill="#fff" /><path d="M20 14 V29" stroke="#0f766e" strokeWidth="2.5" /></svg><div><b>Nirmal Health Insurance Ltd.*</b><small>12 Sample Road, Pune · Reg. no. 000* · Helpline 1800 000 000*</small></div><em>Specimen</em></header>
        <h4>Customer Information Sheet</h4>
        <p className="cc6-cis-intro"><span>Product: <b>Nirmal Health*, individual</b></span><span>Policy no: <b>NH/SPECIMEN/0001</b></span></p>
        <div className="cc6-cis-head" aria-hidden="true"><span>No.</span><span>Title</span><span>Description</span><span>Clause</span></div>
        {ROWS.map((r) => (
          <div key={r.n} className={`cc6-cis-row${r.lines.some((l) => l.id) ? "" : " is-plain"}`}>
            <span>{r.n}</span><b>{r.title}</b>
            <div>
              {r.lines.map((l) => {
                if (!l.id) return <p key={l.c} className="cc6-cis-line"><span>{l.v}</span><i>{l.c}</i></p>;
                const on = found.includes(l.id) || (!ask && s.open === l.id);
                const bad = miss?.id === l.id;
                return (
                  <div key={l.id}>
                    <motion.button key={bad ? miss.n : 0} type="button" data-line={l.id} className={`cc6-cis-line${on ? " is-on" : ""}${bad ? " is-bad" : ""}`} aria-expanded={shown === l.id} onClick={() => tap(l.id)} initial={false} animate={bad && !reduce ? { x: [0, -7, 7, -4, 0] } : { x: 0 }} transition={reduce ? NONE : { duration: 0.35 }}>
                      <motion.em initial={false} animate={{ scaleX: on ? 1 : 0 }} transition={reduce ? NONE : { duration: 0.35 }} /><span>{l.v}</span><i>{l.c}</i>
                    </motion.button>
                    <AnimatePresence initial={false}>{shown === l.id && (
                      <motion.div className="cc6-means" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={reduce ? NONE : { duration: 0.28 }}>
                        <div><p>{l.plain}</p>{l.split ? <Split data={l.split} /> : <Wait data={l.wait} />}</div>
                      </motion.div>
                    )}</AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <footer><span>Place: ________ Date: ________</span><span>Signature of policyholder: ____________</span></footer>
      </motion.div>
    </div>
  );
}
