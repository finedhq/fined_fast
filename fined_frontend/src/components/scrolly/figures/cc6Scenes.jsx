// Week 6 scenes that play by themselves when their step opens: two life plans,
// the 30-day return, the nominee, the two ways to claim. A tap takes over.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiLockKeyFill } from "react-icons/pi";
import { Arjun, Mother, Umbrella } from "./cc6Art";
import { useLoop } from "./cc6Auto";
import { Out, Pick, Replay } from "./cc6Kit";
import { NONE, SOFT, SPRING } from "./waMotion";

const Person = ({ x, y, k = 0.42, children }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>;
const Note = ({ x, y, label = "₹10,000" }) => <g transform={`translate(${x} ${y})`}><rect x="-34" y="-13" width="68" height="26" rx="5" fill="#7bc8a4" stroke="#1f6b4c" strokeWidth="2" /><text y="5" textAnchor="middle" className="cc6-t is-dark">{label}</text></g>;
const Jar = ({ x, y, fill, label }) => <g transform={`translate(${x} ${y})`}><rect x="-22" y="-54" width="44" height="54" rx="9" fill="#fff" opacity=".8" /><motion.rect x="-22" width="44" rx="6" fill="#f5a623" initial={false} animate={{ y: -54 * fill, height: 54 * fill }} transition={SOFT} /><rect x="-22" y="-54" width="44" height="54" rx="9" fill="none" stroke="#2b2338" strokeWidth="3" /><rect x="-18" y="-63" width="36" height="9" rx="3" fill="#2b2338" /><text y="16" textAnchor="middle" className="cc6-t">{label}</text></g>;

const PLAN_TABS = [{ id: 0, label: "Where the money goes" }, { id: 1, label: "If he dies" }, { id: 2, label: "If he lives 20 years" }];
const PLAN_OUT = ["Same ₹10,000. One plan spends it all on cover. The other puts most of it into savings.", "The cover-only plan pays his family ₹1 crore*. The mixed plan pays about ₹1,50,000*.", "The cover-only plan pays nothing back. The mixed plan returns about ₹3,40,000* on the ₹2,00,000 he paid."];

/** Two life plans at the same price: the split, then both endings. */
export function LifePlans({ guessed }) {
  const reduce = useReducedMotion();
  const [i, pick, , again] = useLoop(3, 4200);
  const t = reduce ? NONE : SPRING;
  return (
    <div className="wf-figure">
      {guessed && <Pick label="What to compare" value={i} onPick={pick} options={PLAN_TABS} />}
      <svg viewBox="0 0 310 212" className="cc6-svg is-tall" role="img" aria-label={guessed ? PLAN_OUT[i] : "Two life plans, each costing 10,000 rupees a year"}>
        {[["Cover-only plan", "#dcfce7", 0], ["Mixed plan", "#fff1cf", 1]].map(([name, bg, k]) => (
          <g key={name} transform={`translate(${k * 158} 0)`}>
            <rect width="152" height="212" rx="12" fill={bg} /><text x="76" y="21" textAnchor="middle" className="cc6-t is-big">{name}</text>
            {(!guessed || i === 0) && <motion.g initial={reduce ? false : { y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={t}><Note x={76} y={46} /><text x="76" y="74" textAnchor="middle" className="cc6-t">a year</text></motion.g>}
            {!guessed && <motion.g transform="translate(76 140)"><motion.g animate={reduce ? undefined : { y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2.2, delay: k * 0.4 }}><path d="M-40 -34 H40 V34 H-40 Z" fill="#fff" stroke="#2b2338" strokeWidth="3" /><path d="M-40 -34 L0 4 L40 -34" fill="none" stroke="#2b2338" strokeWidth="3" strokeLinejoin="round" /><circle r="9" cy="2" fill="#ef4444" /></motion.g></motion.g>}
            {guessed && i === 0 && (k === 0 ? (
              <motion.g initial={reduce ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 }}><path d="M76 82 V98" stroke="#1f6b4c" strokeWidth="5" strokeLinecap="round" /><g transform="translate(76 142)"><Umbrella size={0.8} /></g><text x="76" y="206" textAnchor="middle" className="cc6-t is-good">all of it buys cover</text></motion.g>
            ) : (
              <motion.g initial={reduce ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 }}><path d="M66 82 L46 104 M86 82 L106 96" stroke="#8a5c00" strokeWidth="4" strokeLinecap="round" /><g transform="translate(38 132)"><Umbrella size={0.38} color="#f5a623" /></g><text x="38" y="172" textAnchor="middle" className="cc6-t">a little</text><text x="38" y="187" textAnchor="middle" className="cc6-t">cover</text><Jar x={106} y={166} fill={0.75} label="mostly savings" /></motion.g>
            ))}
            {guessed && i === 1 && <g><Person x={42} y={176} k={0.5}><Mother /></Person><motion.g initial={reduce ? false : { y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.3 }}>{k === 0 ? [0, 1, 2, 3, 4, 5].map((n) => <rect key={n} x={80 + (n % 2) * 4} y={154 - n * 14} width="52" height="13" rx="3" fill="#7bc8a4" stroke="#1f6b4c" strokeWidth="1.8" />) : <rect x="82" y="160" width="52" height="10" rx="3" fill="#7bc8a4" stroke="#1f6b4c" strokeWidth="1.8" />}</motion.g><text x="76" y="44" textAnchor="middle" className="cc6-t">his family gets</text><text x="76" y="64" textAnchor="middle" className="cc6-t is-sum">{k === 0 ? "₹1,00,00,000*" : "₹1,50,000*"}</text><text x="76" y="200" textAnchor="middle" className="cc6-t">{k === 0 ? "about 66 times more" : ""}</text></g>}
            {guessed && i === 2 && <g><Person x={42} y={176} k={0.48}><Arjun mood={k ? "happy" : "ok"} /></Person><motion.g initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.3 }}>{k === 0 ? <><circle cx="106" cy="134" r="24" fill="none" stroke="#8f86a3" strokeWidth="3" strokeDasharray="6 6" /><text x="106" y="139" textAnchor="middle" className="cc6-t is-big">₹0</text></> : <Jar x={106} y={166} fill={1} label="" />}</motion.g><text x="76" y="44" textAnchor="middle" className="cc6-t">he gets back</text><text x="76" y="64" textAnchor="middle" className="cc6-t is-sum">{k === 0 ? "nothing" : "about ₹3,40,000*"}</text><text x="76" y="200" textAnchor="middle" className="cc6-t">{k === 0 ? "the cover did its job" : "he had paid ₹2,00,000"}</text></g>}
          </g>
        ))}
      </svg>
      {guessed && <Replay onClick={again} />}
      <Out>{guessed ? PLAN_OUT[i] : "Same price, two different plans. Make your guess to open them."}</Out>
    </div>
  );
}

/** Days 1 to 35 pass on their own; the document can go back until day 30. */
export function FreeLook() {
  const reduce = useReducedMotion();
  const [i, pick, auto, again] = useLoop(36, 170);
  const day = auto ? Math.min(i + 1, 35) : reduce && i === 0 ? 30 : Math.min(i + 1, 35);
  const late = day > 30;
  return (
    <div className="wf-figure">
      <div className="cc6-return">
        <div className="cc6-cal" role="group" aria-label="Days since he got the document">{Array.from({ length: 35 }, (_, d) => <motion.button type="button" key={d} aria-label={`Day ${d + 1}`} aria-pressed={d + 1 === day} className={d + 1 > 30 ? "is-late" : d + 1 <= day ? "is-used" : ""} initial={false} animate={{ scale: d + 1 === day ? 1.28 : 1 }} transition={reduce ? NONE : { duration: 0.12 }} onClick={() => pick(d)}>{d + 1}</motion.button>)}</div>
        <svg viewBox="0 0 110 150" aria-hidden="true">
          <motion.g initial={false} animate={late ? { x: reduce ? 0 : [0, -5, 5, -3, 0], rotate: 0 } : { x: 0, rotate: [0, -3, 0] }} transition={reduce ? NONE : { duration: 0.5 }}>
            <path d="M22 14 h50 l18 18 v76 h-68 Z" fill="#fff" stroke={late ? "#b91c1c" : "#4100bc"} strokeWidth="3.5" strokeLinejoin="round" /><path d="M72 14 v18 h18" fill="none" stroke={late ? "#b91c1c" : "#4100bc"} strokeWidth="3.5" /><path d="M34 48 h44 M34 60 h44 M34 72 h30" stroke="#cdbff0" strokeWidth="5" strokeLinecap="round" />
            {late ? <path d="M34 82 L78 102 M78 82 L34 102" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" /> : <path d="M78 90 a17 17 0 1 0 -3 14 M80 78 v14 h-14" stroke="#10b981" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </motion.g>
          <text x="56" y="134" textAnchor="middle" className={`cc6-t is-big${late ? " is-bad" : " is-good"}`}>{late ? "Too late" : "Can go back"}</text>
        </svg>
      </div>
      <Replay onClick={again} />
      <Out warn={late}>{late ? "The 30 days are over. He can still choose not to renew next year." : "He can return it until day 30. Tap any day to check."}</Out>
    </div>
  );
}

const NOM = [
  { id: "mother", label: "His mother", out: "The insurer knows who to pay. Life policies give close family, like a parent, a stronger right to the money." },
  { id: "friend", label: "A friend", out: "The insurer can pay his friend. But his family may also have a claim to that money, and it could end in a dispute." },
  { id: "blank", label: "Left blank", out: "Now his family must first prove who should be paid. That takes papers and time, in a bad month." },
];

const Office = ({ x = 46, y = 164 }) => <g transform={`translate(${x} ${y})`}><path d="M-36 0 V-78 H36 V0 Z" fill="#4100bc" /><path d="M-42 -78 L0 -102 L42 -78 Z" fill="#2d007f" />{[-22, 0, 22].map((w) => [-62, -40].map((v) => <rect key={`${w}${v}`} x={w - 7} y={v} width="14" height="14" rx="2" fill="#ffd76a" />))}<rect x="-9" y="-20" width="18" height="20" fill="#ffb600" /><text y="16" textAnchor="middle" className="cc6-t">Insurer</text></g>;

/** Where the policy money goes for three answers in the nominee box. */
export function Nominee() {
  const reduce = useReducedMotion();
  const [i, pick, , again] = useLoop(3, 4000);
  const n = NOM[i];
  const move = i === 2 ? { x: [70, 168, 120, 170, 128], y: [96, 70, 96, 78, 88] } : { x: [70, 150, 206], y: [96, 50, 84] };
  return (
    <div className="wf-figure">
      <Pick label="Nominee" value={i} onPick={pick} options={NOM.map((o, k) => ({ id: k, label: o.label }))} />
      <svg viewBox="0 0 310 186" className="cc6-svg" role="img" aria-label={n.out}>
        <rect width="310" height="186" rx="12" fill="#efeaff" /><rect y="164" width="310" height="22" fill="#d9ccf8" /><Office />
        <AnimatePresence mode="wait"><motion.g key={n.id} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={reduce ? NONE : SPRING}>
          {i === 0 && <Person x={250} y={164} k={0.62}><Mother /></Person>}
          {i === 1 && <><Person x={232} y={164} k={0.58}><Arjun shirt="#12b5a0" glasses /></Person><Person x={284} y={164} k={0.46}><Mother /></Person><text x="284" y="52" textAnchor="middle" className="cc6-t is-sum is-bad">?</text></>}
          {i === 2 && <><Person x={272} y={164} k={0.5}><Mother /></Person>{[0, 1, 2, 3].map((k) => <motion.g key={k} initial={reduce ? false : { y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 + k * 0.35 }}><rect x={196 + (k % 2) * 4} y={150 - k * 11} width="42" height="12" rx="2" fill="#fff" stroke="#2b2338" strokeWidth="2" /></motion.g>)}<text x="206" y="104" textAnchor="middle" className="cc6-t">papers needed</text></>}
        </motion.g></AnimatePresence>
        <motion.g key={`e${n.id}`} initial={reduce ? false : { x: 70, y: 96 }} animate={reduce ? { x: move.x.at(-1), y: move.y.at(-1) } : move} transition={reduce ? NONE : { duration: i === 2 ? 3 : 1.5, delay: 0.3 }}><rect x="-22" y="-14" width="44" height="28" rx="4" fill="#ffb600" stroke="#2b2338" strokeWidth="2.5" /><path d="M-22 -12 L0 5 L22 -12" fill="none" stroke="#2b2338" strokeWidth="2.5" /></motion.g>
      </svg>
      <Replay onClick={again} /><Out>{n.out}</Out>
    </div>
  );
}

const Hospital = ({ x = 262, y = 164 }) => <g transform={`translate(${x} ${y})`}><rect x="-38" y="-92" width="76" height="92" rx="3" fill="#fff" stroke="#2b2338" strokeWidth="2.5" /><rect x="-38" y="-92" width="76" height="20" fill="#ef4444" /><path d="M-4 -89 h8 v5 h5 v6 h-5 v5 h-8 v-5 h-5 v-6 h5 Z" fill="#fff" />{[-24, 0, 24].map((w) => <rect key={w} x={w - 7} y="-60" width="14" height="14" rx="2" fill="#a9d4ff" />)}<rect x="-10" y="-30" width="20" height="30" fill="#a9d4ff" stroke="#2b2338" strokeWidth="2" /><text y="16" textAnchor="middle" className="cc6-t">Hospital</text></g>;
const WAYS = [
  { label: "Cashless", x: [60, 155, 236], y: [60, 14, 62], out: "The insurer pays the hospital. Arjun pays only his part." },
  { label: "Pay first: today", x: [176, 206, 232], y: [104, 92, 98], out: "Arjun pays the whole bill himself, from his savings." },
  { label: "Pay first: later", x: [72, 104, 138], y: [88, 76, 98], out: "He sends his papers. The insurer pays him back the approved part." },
];

/** Which way the money moves. */
export function MoneyPath() {
  const reduce = useReducedMotion();
  const [i, pick, , again] = useLoop(3, 3600);
  const w = WAYS[i];
  return (
    <div className="wf-figure">
      <Pick label="Way to claim" value={i} onPick={pick} options={WAYS.map((o, k) => ({ id: k, label: o.label }))} />
      <svg viewBox="0 0 310 186" className="cc6-svg" role="img" aria-label={w.out}>
        <rect width="310" height="186" rx="12" fill="#e6f3ff" /><rect y="164" width="310" height="22" fill="#c3dcf2" /><Office /><Hospital />
        <Person x={156} y={164} k={0.5}><Arjun mood={i === 1 ? "worried" : i === 2 ? "happy" : "hurt"} /></Person>
        {[0, 1, 2, 3, 4].map((k) => <motion.g key={`${i}-${k}`} initial={reduce ? false : { x: w.x[0], y: w.y[0], opacity: 0 }} animate={reduce ? { x: w.x[1], y: w.y[1], opacity: k ? 0 : 1 } : { x: w.x, y: w.y, opacity: [0, 1, 1, 0.9] }} transition={reduce ? NONE : { duration: 1.5, delay: k * 0.2, repeat: 1, repeatDelay: 0.3 }}><circle r="9" fill="#ffb600" stroke="#8a5c00" strokeWidth="2" /><text y="4" textAnchor="middle" className="cc6-t is-coin">₹</text></motion.g>)}
      </svg>
      <Replay onClick={again} /><Out>{w.out}</Out>
    </div>
  );
}

const STAIRS = ["Refused", "Ask why", "Complain", "Ombudsman"];
/** The stairs; on step 2 a month of days passes by itself and opens the gate. */
export function Stairs({ at, wait }) {
  const reduce = useReducedMotion();
  const pos = (i) => ({ x: 42 + i * 74, y: 142 - i * 27 });
  const open = at > 2 || wait >= 30;
  const top = pos(3);
  return (
    <svg viewBox="0 0 310 176" className="cc6-svg" role="img" aria-label={`Arjun on step ${at} of 3: ${STAIRS[at]}`}>
      <rect width="310" height="176" rx="12" fill="#eef6ff" />
      {STAIRS.map((l, i) => {
        const p = pos(i);
        const on = i <= at || (i === 3 && open);
        return <g key={l}><motion.rect x={p.x - 37} width="74" rx="3" initial={false} animate={{ y: p.y, height: 176 - p.y, fill: on ? (i === 0 ? "#b91c1c" : i === 3 ? "#067a57" : "#4100bc") : "#cfd6e6" }} transition={reduce ? NONE : SPRING} /><text x={p.x} y={p.y + 18} textAnchor="middle" className={`cc6-t is-stair${on ? " is-white" : ""}`}>{l}</text></g>;
      })}
      {at === 2 && <motion.g initial={false} animate={{ opacity: open ? 0 : 1, y: open ? -26 : 0 }} transition={reduce ? NONE : SPRING}><PiLockKeyFill x={top.x - 13} y={top.y - 30} width="26" height="26" color="#4b4358" aria-hidden="true" /></motion.g>}
      {at === 2 && <g transform="translate(64 50)"><rect x="-44" y="-34" width="88" height="76" rx="8" fill="#fff" stroke="#2b2338" strokeWidth="2.5" /><path d="M-44 -26 q0 -8 8 -8 h72 q8 0 8 8 v10 h-88 Z" fill="#ef4444" /><text y="-20" textAnchor="middle" className="cc6-t is-white">day</text><text y="28" textAnchor="middle" className="cc6-t is-day">{wait}</text></g>}
      <motion.g initial={false} animate={{ x: pos(at).x, y: pos(at).y }} transition={reduce ? NONE : SPRING}><g transform="scale(.29)"><Arjun mood={at === 0 ? "worried" : at === 3 ? "happy" : "ok"} /></g></motion.g>
    </svg>
  );
}
