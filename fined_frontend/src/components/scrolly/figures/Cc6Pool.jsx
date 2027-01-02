// Module A, Chapter 1: a hostel of 100 windows. A bill lands on three of them;
// the reader guesses the share, joins or goes alone, and plays five years.
// Saved as state.pool = { guess, choice, run }.
import { motion, useReducedMotion } from "motion/react";
import { PiFirstAidKitFill, PiPlayFill } from "react-icons/pi";
import { POOL, inr, poolShare, poolYear } from "./collegeW06Math";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Out, Pick, Press } from "./cc6Kit";

// Spread out, so the three price tags don't touch.
const GUESS_YEAR = [25, 72, 97];
const X = (k) => 22 + (k % 20) * 13.4;
const Y = (k) => 46 + Math.floor(k / 20) * 21;

const tag = (v) => `\u20b9${v.toLocaleString("en-IN")}`;
function Hostel({ sick = [], calm = false, roof = false, coins = false, tags = false, hurt = false }) {
  const reduce = useReducedMotion();
  const ill = new Set(sick);
  return (
    <svg viewBox="0 0 310 166" className="cc6-svg" role="img" aria-label={`Hostel with 100 windows, ${sick.length} with a hospital bill${ill.has(POOL.me) ? ", one of them Arjun's" : ""}`}>
      <motion.rect width="310" height="166" rx="12" initial={false} animate={{ fill: hurt ? "#fecaca" : "#dfe8ff" }} transition={reduce ? NONE : { duration: 0.3 }} />
      <circle cx="272" cy="24" r="11" fill="#ffd76a" /><path d="M8 38 L155 10 L302 38 Z" fill={hurt ? "#991b1b" : "#4100bc"} />
      <rect x="12" y="38" width="286" height="118" fill={hurt ? "#fff1f1" : "#fff8ec"} /><rect y="154" width="310" height="12" fill="#a9c6a0" />
      {[0, 1, 2, 3].map((r) => <rect key={r} x="12" y={63 + r * 21} width="286" height="3" fill={hurt ? "#fca5a5" : "#e7d9f9"} />)}
      {Array.from({ length: POOL.size }, (_, k) => {
        const hit = ill.has(k);
        const me = k === POOL.me;
        const fill = hit ? "#ef4444" : calm ? "#4a7dff" : "#ffd76a";
        return <motion.rect key={k} x={X(k)} y={Y(k)} width="9" height="13" rx="1.5" stroke={me ? "#171321" : "none"} strokeWidth="2.4" initial={false} animate={{ fill, scale: hit && !reduce ? [1, 1.9, me ? 1.7 : 1.3] : hit ? 1.3 : 1 }} transition={reduce ? NONE : { duration: 0.5, delay: hit ? 0.1 : 0 }} />;
      })}
      {tags && sick.map((k, i) => {
        const x = Math.min(262, Math.max(48, X(k) + 4));
        return <motion.g key={k} initial={reduce ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.3 + i * 0.25 }}><path d={`M${x - 32} ${Y(k) - 21} h64 v15 h-26 l-6 6 l-6 -6 h-26 Z`} fill="#b91c1c" /><text x={x} y={Y(k) - 10} textAnchor="middle" className="cc6-t is-tag">{tag(POOL.bill)}</text></motion.g>;
      })}
      {coins && !reduce && Array.from({ length: POOL.size }, (_, i) => <motion.circle key={i} r="2.6" fill="#f5a623" stroke="#8a5c00" strokeWidth=".6" initial={{ cx: X(i) + 4, cy: Y(i), opacity: 1 }} animate={{ cx: 155, cy: 24, opacity: [1, 1, 0] }} transition={{ duration: 0.9, delay: (i % 20) * 0.03 }} />)}
      {roof && <motion.path d="M20 38 Q155 -36 290 38 Q245 26 200 38 Q155 24 110 38 Q65 26 20 38 Z" fill="#10b981" fillOpacity=".9" initial={reduce ? false : { y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING} />}
      <motion.path d={`M${X(POOL.me) + 4.5} ${Y(POOL.me) - 4} l-5 -7 h10 Z`} fill="#171321" animate={reduce ? undefined : { y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} />
    </svg>
  );
}

// Where one year's ₹7,50,000 goes, and the worst year with and without cover.
function OneYear() {
  const reduce = useReducedMotion();
  const y = poolYear(POOL);
  const H = 104;
  const bills = (y.bills / y.in) * H;
  return (
    <div className="wf-figure">
      <p className="wf-note">One year in the pool.</p>
      <svg viewBox="0 0 310 178" className="cc6-svg" role="img" aria-label="7,50,000 rupees go in. 6,00,000 pay three bills and 1,50,000 run the insurer. The worst year falls from 2,00,000 rupees to 7,500.">
        <rect width="310" height="178" rx="12" fill="#f3efff" />
        <defs><clipPath id="cc6-pot"><path d="M20 46 H104 V140 Q104 152 92 152 H32 Q20 152 20 140 Z" /></clipPath></defs>
        <text x="62" y="18" textAnchor="middle" className="cc6-t">100 people put in</text><text x="62" y="35" textAnchor="middle" className="cc6-t is-big">{inr(y.in)}</text>
        <g clipPath="url(#cc6-pot)"><rect x="20" y="46" width="84" height="106" fill="#fff" />
          <motion.rect x="20" width="84" fill="#ef4444" initial={reduce ? false : { y: 152, height: 0 }} animate={{ y: 152 - bills, height: bills }} transition={reduce ? NONE : SOFT} />
          <motion.rect x="20" width="84" fill="#f5a623" initial={reduce ? false : { y: 48, height: 0 }} animate={{ y: 152 - H, height: H - bills }} transition={reduce ? NONE : { ...SOFT, delay: 0.5 }} /></g>
        <path d="M20 46 H104 V140 Q104 152 92 152 H32 Q20 152 20 140 Z" fill="none" stroke="#2d007f" strokeWidth="3.5" />
        <text x="62" y="62" textAnchor="middle" className="cc6-t is-dark">{inr(y.rest)}</text><text x="62" y="110" textAnchor="middle" className="cc6-t is-white">{inr(y.bills)}</text>
        <text x="112" y="62" className="cc6-t">insurer's costs</text><text x="112" y="110" className="cc6-t">three bills</text>
        <path d="M212 30 V160" stroke="#cdbff0" strokeWidth="2" strokeDasharray="4 5" />
        <text x="261" y="20" textAnchor="middle" className="cc6-t">His worst year</text>
        <motion.g initial={reduce ? false : { y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.7 }}><circle cx="261" cy="68" r="38" fill="#b91c1c" /><text x="261" y="64" textAnchor="middle" className="cc6-t is-white">alone</text><text x="261" y="80" textAnchor="middle" className="cc6-t is-white">{inr(POOL.bill)}</text></motion.g>
        <motion.g initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 1.1 }}><circle cx="261" cy="124" r="7" fill="#10b981" /></motion.g>
        <text x="261" y="147" textAnchor="middle" className="cc6-t">in the pool</text><text x="261" y="165" textAnchor="middle" className="cc6-t is-good">{inr(POOL.price)}</text>
      </svg>
      <Out>₹7,500 minus his equal split of ₹6,000 is ₹1,500. That is what he pays for a small worst year.</Out>
    </div>
  );
}

export default function Cc6Pool({ step, state = {}, onState }) {
  const at = stepAt(step, 4);
  const s = state.pool || {};
  const save = saver(onState, "pool");
  const reduce = useReducedMotion();
  const n = POOL.years.length;
  const year = useTicker(n, 1100, at === 2 ? s.run : 0, !!s.run);
  const share = poolShare(POOL);
  const join = s.choice === "join";
  const paid = join ? POOL.price * year : year >= 4 ? POOL.bill : 0;

  if (at === 3) return <OneYear />;
  const hurt = at === 2 && !!s.run && !join && year >= 4;
  const over = at === 2 && !!s.run && year >= n;

  return (
    <motion.div className={`wf-figure cc6-shaky${hurt ? " is-hurt" : ""}`} initial={false} animate={{ x: hurt && !reduce ? [0, -13, 13, -11, 11, -7, 7, -3, 0] : 0 }} transition={reduce ? NONE : { duration: 0.75 }}>
      <p className="wf-note">{["Arjun's window has the arrow above it.", "Three red windows, one \u20b92,00,000 bill each.", "A choice for the whole five years.", "", "Year 5: 97 blue windows, 3 red ones."][at]}</p>
      <Hostel sick={at === 1 ? GUESS_YEAR : at === 2 && s.run && year ? POOL.years[year - 1] : at === 4 ? POOL.years[4] : []} calm={at === 4} roof={at === 4 || (at === 2 && join)} coins={at === 1 && !!s.guess} tags={at === 1} hurt={hurt} />
      {at === 0 && (
        <motion.div className="cc6-slip" initial={reduce ? false : { y: -40, rotate: -6, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
          <PiFirstAidKitFill aria-hidden="true" /><span>One hospital stay</span><strong>₹2,00,000</strong><small>4 times his ₹50,000 savings</small>
        </motion.div>
      )}
      {at === 1 && (
        <>
          <Pick label="Each person's share" value={s.guess} onPick={(guess) => save({ guess })} options={POOL.guesses.map((g) => ({ id: g, label: inr(g) }))} />
          <Out>{!s.guess ? "Pick what each of the 100 would pay." : s.guess === share ? "Yes. ₹6,00,000 shared by 100 people is ₹6,000 each." : `${s.guess < share ? "A bit more than that." : "Much less than that."} 3 bills make ₹6,00,000. Shared by 100 people, that is ₹6,000 each.`}</Out>
        </>
      )}
      {at === 2 && (
        <>
          <Pick label="Join or go alone" value={s.choice} onPick={(choice) => save({ choice, run: 0 })} options={[{ id: "join", label: "Join, ₹7,500 a year" }, { id: "alone", label: "Go alone, ₹0" }]} />
          {s.choice && <Press ghost={!!s.run} onClick={() => save({ run: (s.run || 0) + 1 })}><PiPlayFill aria-hidden="true" /> {s.run ? "Play again" : "Play five years"}</Press>}
          {s.run > 0 && <motion.div key={hurt ? "hurt" : over ? "over" : "go"} className={`cc6-paid${hurt ? " is-red" : over ? " is-green" : ""}`} initial={reduce ? false : { scale: hurt || over ? 1.35 : 1 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}><small>Year {Math.min(Math.max(year, 1), n)} of {n}. Arjun has paid</small><strong><Num value={paid} format={inr} /></strong></motion.div>}
          <Out warn={hurt}>{!s.run ? (s.choice ? "Ready. Press play." : "Choose for Arjun first.") : year < 4 ? "So far, nothing has happened to him." : join ? (over ? "Year 4 was his turn, and the pool paid the ₹2,00,000 bill. He paid ₹7,500 five times." : "Year 4 is his turn. The pool pays the ₹2,00,000 bill.") : "Year 4 was his turn. The ₹2,00,000 bill is all his, and he has ₹50,000."}</Out>
        </>
      )}
      {at === 4 && <Out>97 were covered and didn't need it. 3 had their bills paid.</Out>}
    </motion.div>
  );
}
