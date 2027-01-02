// Round 3: the student runs the insurance counter for three years. Year 1 sets
// the price, year 2 decides whether to share the risk, year 3 deals with an
// illness nobody mentioned. Saved after every move; a year that is interrupted
// plays again with the same luck. Sums live in counterMath.js.
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiCheckCircleFill, PiEyeFill, PiHourglassMediumFill, PiLinkBold, PiScalesFill, PiStorefrontFill, PiTagFill, PiTrendUpBold, PiXCircleFill } from "react-icons/pi";
import { inr } from "../../../components/scrolly/figures/collegeW06Math";
import { Arjun } from "../../../components/scrolly/figures/cc6Art";
import { Board } from "./Mela";
import { Flags, Gullak, Puppet, Rope, Stand } from "./Props";
import { Shell, Talk } from "./Shell";
import { GameTitle } from "./Stage";
import { SEASONS } from "./story";
import { sound } from "./sound";
import CrowdWheel from "./CrowdWheel";
import { stopAt, stopBetween } from "./crowdSpots";
import { CLAIMS } from "./wheelMath";
import { PAY, PLANS, PRICES, RULES, SHARED, big, canPay, joined, normalStays, potOf, priceRow, ruleOf, runYear1, runYear2, runYear3, spread } from "./counterMath";

const TURN_MS = 1700;
const NEXT_MS = 1100;
const one = (v) => String(Math.round(v * 10) / 10);
const n0 = (v) => v.toLocaleString("en-IN");
const money = (v) => (v < 0 ? `${big(v)} short` : `${big(v)} left`);

function StallArt() {
  return (
    <svg viewBox="0 0 220 220" className="km-prop" aria-hidden="true">
      <path d="M22 96 H198 V206 H22 Z" fill="#5b2410" /><path d="M34 128 H186 V206 H34 Z" fill="#7a3412" /><path d="M28 50 V206 M192 50 V206" stroke="#3b1408" strokeWidth="9" />
      <g transform="translate(110 212) scale(.72)"><Arjun mood="happy" /></g><path d="M34 146 H186 V206 H34 Z" fill="#8f4a1c" /><path d="M14 140 H206 V154 H14 Z" fill="#ffb600" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${12 + i * 28} 24 h28 v34 a14 14 0 0 1 -28 0 Z`} fill={i % 2 ? "#fff1d0" : "#e11d62"} />)}
      <path d="M70 168 h80 v24 h-80 Z" fill="#fff8e7" /><text x="110" y="185" textAnchor="middle" className="km-scene-b is-sm">COVER</text>
    </svg>
  );
}
function PotArt() {
  return (
    <svg viewBox="0 0 220 220" className="km-prop" aria-hidden="true">
      <path d="M110 84 Q186 88 188 148 Q186 196 140 206 H80 Q34 196 32 148 Q34 88 110 84 Z" fill="#c2571f" /><path d="M78 84 Q82 62 110 62 Q138 62 142 84 Z" fill="#a84515" /><rect x="92" y="70" width="36" height="6" rx="3" fill="#2a0a1c" />
      {[60, 85, 110, 135, 160].map((x, i) => <path key={x} d={`M${x} ${130 + (i % 2) * 8} l9 11 -9 11 -9 -11 Z`} fill="#fff3cf" />)}
      <path d="M40 26 h44 v22 h-44 Z" fill="#14b8a6" stroke="#fff" strokeWidth="3" /><path d="M86 38 Q104 40 108 58" stroke="#067a57" strokeWidth="5" fill="none" /><path d="M134 38 h46" stroke="#b91c1c" strokeWidth="5" /><path d="M176 18 h12 v14 h14 v12 h-14 v14 h-12 v-14 h-14 v-12 h14 Z" fill="#ef4444" /><path d="M118 58 Q120 40 136 38" stroke="#b91c1c" strokeWidth="5" fill="none" />
    </svg>
  );
}

/** 100 possible years, the ones that fell short marked. */
function Hundred({ bad, children }) {
  const reduce = useReducedMotion();
  return (
    <div className="km-years">
      <div role="img" aria-label={`The money fell short in ${bad} of 100 years`}>{spread(bad).map((b, i) => <motion.i key={i} className={b ? "is-red" : ""} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? { duration: 0 } : { delay: 0.1 + i * 0.006 }} />)}</div>
      <p><strong>The money falls short in {bad} years out of 100.</strong> {children}</p>
    </div>
  );
}

/* ---------- year 1 ---------- */
function PriceDesk({ start, arjunIn, onOpen }) {
  const [price, setPrice] = useState(start || 7500);
  const row = priceRow(price);
  const inn = joined(price, arjunIn);
  const gone = inn.filter((x) => !x).length;
  return (
    <div className="km-desk">
      <div className="km-desk-wheel"><CrowdWheel marks={inn.map((x, i) => ({ look: x ? "in" : "off", you: i === 0 && x }))} label={`${row.join} of 100 people join`} /></div>
      <Board className="km-desk-card">
        <h2>Set your price</h2>
        <p>100 people ask about basic health cover. Tap a price and watch who stays.</p>
        <div className="km-tags" role="group" aria-label="Price for one person, for one year">{PRICES.map((p) => <button key={p.price} type="button" data-price={p.price} aria-pressed={p.price === price} className={p.price === price ? "is-on" : ""} onClick={() => setPrice(p.price)}><PiTagFill aria-hidden="true" />{inr(p.price)}*</button>)}</div>
        <dl className="km-facts"><div><dt>People who join*</dt><dd>{row.join}</dd></div><div><dt>Money in the pot</dt><dd>{big(row.pot)}</dd></div><div><dt>Hospital stays in a normal year</dt><dd>about {one(row.normal)}</dd></div><div><dt>Stays the pot can pay for</dt><dd>{row.canPay}</dd></div></dl>
        <p className="km-small">{gone} walk away. {arjunIn ? "Arjun, ringed in gold, joins because you gave him health cover in round 1." : "Arjun walks past too. You never bought him health cover in round 1."}</p>
        <button type="button" className="km-btn" onClick={() => onOpen(price)}>Open the year</button>
      </Board>
    </div>
  );
}

/* ---------- any year on the crowd wheel ---------- */
// `stops` (year 1 only) lists who falls ill in each season: the wheel stops at
// each of them and the leaf drops. Later years show too many people for that,
// so the wheel makes one full turn a season and has no leaf.
function Year({ stops, title, icon, marks, labelOf, start, left, format, turnsPerPull, notes, side, onEnd, onTurn, say }) {
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0); // turns finished
  const [busy, setBusy] = useState(false);
  const [angle, setAngle] = useState(0);
  const [ms, setMs] = useState(TURN_MS);
  const [found, setFound] = useState(0); // people reached so far in this turn
  const [on, setOn] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pull = () => {
    setBusy(true);
    const go = (t, last, k = 0) => {
      const ill = stops?.[t] || [];
      const time = k ? NEXT_MS : TURN_MS;
      say("turn");
      setOn(null);
      setMs(time);
      setAngle((a) => (!stops ? a + 360 : ill.length ? stopAt(a, ill[k], k ? 120 : 360) : stopBetween(a)));
      timer.current = setTimeout(() => {
        if (ill.length) setOn(ill[k]);
        if (k + 1 < ill.length) {
          setFound(k + 1);
          say("bad");
          timer.current = setTimeout(() => go(t, last, k + 1), reduce ? 120 : 1000);
          return;
        }
        setFound(0);
        setAt(t + 1);
        onTurn(t + 1);
        say(notes[t].bad ? "bad" : "quiet");
        if (t + 1 < last) timer.current = setTimeout(() => go(t + 1, last), reduce ? 120 : 1100);
        else { setBusy(false); if (last === 4) timer.current = setTimeout(onEnd, reduce ? 150 : 1700); }
      }, reduce ? 60 : time + 60);
    };
    go(at, Math.min(4, at + turnsPerPull));
  };
  return (
    <div className="km-play is-year" data-at={at}>
      <div className="km-disc"><Stand /><CrowdWheel marks={marks(at, found)} icon={icon} angle={angle} ms={ms} leaf={!!stops} on={on} label={labelOf(at, found)} /></div>
      <div className={`km-pull${busy ? " is-down" : ""}`}><Rope label={turnsPerPull === 1 ? "Pull for the season" : "Pull for the whole year"} disabled={busy || at > 3} onPull={pull} /></div>
      <div className="km-post is-notes"><h2>{title}</h2>{side(at, found)}
        {at > 0 && !(stops && busy) && <motion.p key={at} className="km-toast is-low" role="status" initial={reduce ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><strong>{SEASONS[at - 1].name}.</strong> {notes[at - 1].text}</motion.p>}</div>
      <Gullak label="In the pot" redLabel="Short by" value={left(at, found)} format={format} level={left(at, found) / start} />
    </div>
  );
}

const sumTo = (turns, at, f) => turns.slice(0, at).reduce((s, t) => s + f(t), 0);

function Year1({ seed, price, arjunIn, onEnd, onTurn, say }) {
  const run = useMemo(() => runYear1(seed, price, arjunIn), [seed, price, arjunIn]);
  const row = priceRow(price);
  const illBy = (at, k) => [...run.turns.slice(0, at).flat(), ...(run.turns[at] || []).slice(0, k)];
  const who = (t) => (t.length === 1 ? (t[0] === 0 ? "Arjun goes" : "1 person goes") : `${t.length} people${t.includes(0) ? ", one of them Arjun," : ""} go`);
  return <Year stops={run.turns} title={`Year 1. ${row.join} people at ${inr(price)}*`} icon="person" turnsPerPull={1} start={row.pot} left={(at, k) => row.pot - illBy(at, k).length * PAY} format={big} say={say} onEnd={onEnd} onTurn={onTurn}
    marks={(at, k) => { const hit = new Set(illBy(at, k)); return run.inn.map((x, i) => ({ look: !x ? "off" : hit.has(i) ? "hit" : "in", you: i === 0 && x })); }}
    labelOf={(at, k) => `${row.join} people on the wheel. ${illBy(at, k).length} hospital stays so far.`}
    notes={run.turns.map((t) => ({ bad: t.length > 0, text: t.length ? <>{who(t)} to hospital. <b className="is-red">{big(t.length * PAY)} paid</b></> : "Nobody goes to hospital." }))}
    side={(at, k) => <>{at === 0 && <p>Everyone has the same 1 in 100 chance each season. The leaf drops to each person who falls ill.</p>}<p>Hospital stays so far: <strong>{illBy(at, k).length}</strong></p><p>The pot can pay for <strong>{row.canPay}</strong></p></>} />;
}

function End1({ seed, price, arjunIn, guess, seen, onGuess, onNext, onPrice }) {
  const run = runYear1(seed, price, arjunIn);
  const row = priceRow(price);
  const shown = seen || guess != null;
  return (
    <div className="km-veil is-end"><Board className="km-ending" tone={run.left < 0 ? "" : "is-teal"}>
      <h2>{run.left < 0 ? "Your pot ran short" : "Your pot made it"}</h2>
      <p>{run.stays} hospital {run.stays === 1 ? "stay" : "stays"} this year. The pot ends with <strong>{money(run.left)}</strong>. But was that your price, or your luck?</p>
      {!shown && <><p className="km-ask">Keep this price for 100 different years. How often will the money fall short?</p><div className="km-choices">{[5, row.short, 80].map((v) => <button key={v} type="button" className="km-btn is-light" data-guess={v} onClick={() => onGuess(v)}>{v} years</button>)}</div></>}
      {shown && <><Hundred bad={row.short}>{guess == null ? "You have already guessed once." : guess === row.short ? "You got it." : `You said ${guess}.`}</Hundred>
        <div className="km-scroll"><table className="km-table"><thead><tr><th>Price*</th><th>People who join*</th><th>Years short, of 100</th></tr></thead><tbody>{PRICES.map((p) => <tr key={p.price} className={p.price === price ? "is-on" : ""}><td>{inr(p.price)}</td><td>{p.join}</td><td>{p.short}</td></tr>)}</tbody></table></div>
        <p>A higher price brings in more from each person, but fewer people stay. With so few people, one extra hospital stay can empty the pot at any of these prices.</p>
        <div className="km-two"><button type="button" className="km-btn is-light" onClick={onPrice}>Replay this year at another price</button><button type="button" className="km-btn" onClick={onNext}>Next</button></div></>}
    </Board></div>
  );
}

/* ---------- three files from the next counter ---------- */
function Files({ sheet, setSheet, locked, onStamp, onNext, say }) {
  const reduce = useReducedMotion();
  const at = CLAIMS.findIndex((c) => !locked.includes(c.id));
  const [show, setShow] = useState(at < 0 ? CLAIMS.length - 1 : at);
  const c = CLAIMS[show];
  const stamped = locked.includes(c.id);
  const amount = sheet[`c${c.id}`];
  const ready = amount !== undefined && amount !== "" && String(sheet[`w${c.id}`] || "").trim().length >= 15;
  const right = Number(amount) === c.answer;
  return (
    <div className="km-veil is-end"><Board className="km-ending km-files">
      <h2>File {show + 1} of 3</h2>
      <p>The next counter needs help with three claims. Use its rules, not yours. Once you stamp a file, you can't change it.</p>
      <div className="km-rules"><strong>Nirmal Health*</strong><span>Cover ₹3,00,000 a year</span><span>Room up to ₹4,000 a day</span><span>Patient pays 10%</span><span>Throwaway items not paid</span><span>First 30 days: no illness claims, accidents covered</span><span>First 24 months: no hernia claims</span></div>
      <motion.div key={c.id} className="km-file" initial={reduce ? false : { x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 18 }}>
        <h3>{c.title}</h3><p>{c.detail}</p>
        <label><span>The counter pays</span><span className="km-in-money">₹<input type="text" inputMode="numeric" disabled={stamped} value={amount === undefined || amount === "" ? "" : Number(amount).toLocaleString("en-IN")} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 8); setSheet({ [`c${c.id}`]: d === "" ? "" : Number(d) }); }} /></span></label>
        <label><span>Why? One sentence.</span><textarea rows="2" disabled={stamped} value={sheet[`w${c.id}`] || ""} onChange={(e) => setSheet({ [`w${c.id}`]: e.target.value })} /></label>
        {stamped && <motion.b className={`km-stamp${right ? "" : " is-no"}`} initial={reduce ? false : { scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{right ? "Right" : "Check"}</motion.b>}
      </motion.div>
      {stamped && <p className="km-why" role="status"><strong>{right ? "Right." : `It should be ${inr(c.answer)}.`}</strong> {c.why}</p>}
      {!stamped && <button type="button" className="km-btn" disabled={!ready} onClick={() => { say("stamp"); onStamp(c.id); }}>Stamp the file</button>}
      {stamped && <button type="button" className="km-btn" onClick={() => (show < 2 ? setShow(show + 1) : onNext())}>{show < 2 ? "Next file" : "Go to year 2"}</button>}
      {!stamped && !ready && <p className="km-small">Write the amount and a short reason first. Use 0 if nothing is paid.</p>}
    </Board></div>
  );
}

/* ---------- a choice between cards ---------- */
function Choose({ head, text, cards, go, onGo, note }) {
  const [pick, setPick] = useState(null);
  return (
    <div className="km-veil is-end"><Board className="km-ending">
      <h2>{head}</h2><p>{text}</p>
      <div className={`km-cards is-${cards.length}`}>{cards.map(({ id, icon: Icon, name, line }) => <button key={id} type="button" data-pick={id} aria-pressed={pick === id} className={pick === id ? "is-on" : ""} onClick={() => setPick(id)}><Icon aria-hidden="true" /><strong>{name}</strong><span>{line}</span></button>)}</div>
      {note && <p className="km-small">{note}</p>}
      <button type="button" className="km-btn" disabled={!pick} onClick={() => onGo(pick)}>{go}</button>
    </Board></div>
  );
}

/* ---------- year 2 ---------- */
function Year2({ seed, plan, onEnd, onTurn, say }) {
  const run = useMemo(() => runYear2(seed, plan), [seed, plan]);
  const share = plan === "share";
  const myPot = priceRow(plan === "raise" ? 9000 : 7500).pot;
  const start = share ? potOf(SHARED) : myPot;
  const stays = (at) => sumTo(run.turns, at, (t) => (share ? t.reduce((a, b) => a + b, 0) : t[0]));
  const shortNow = (c, at) => (c ? priceRow(7500).pot : myPot) - sumTo(run.turns, at, (t) => t[c]) * PAY < 0;
  return <Year title={share ? "Year 2. 100 counters, one pot" : "Year 2. Your counter, alone"} icon="stall" turnsPerPull={4} start={start} left={(at) => start - stays(at) * PAY} format={big} say={say} onEnd={onEnd} onTurn={onTurn}
    marks={(at) => Array.from({ length: 100 }, (_, c) => ({ you: c === 0, look: share ? "pool" : shortNow(c, at) ? "short" : "in" }))}
    labelOf={(at) => share ? `100 counters share one pot. ${stays(at)} hospital stays so far.` : `100 separate counters. ${Array.from({ length: 100 }, (_, c) => shortNow(c, at)).filter(Boolean).length} have run short.`}
    notes={run.turns.map((t) => { const k = share ? t.reduce((a, b) => a + b, 0) : t[0]; return { bad: !share && k > 0, text: share ? <>{k} hospital stays across all 100 counters. <b className="is-red">{big(k * PAY)} paid</b></> : k ? <>{k} at your counter. <b className="is-red">{big(k * PAY)} paid</b></> : "Nobody at your counter." }; })}
    side={(at) => <><p>One picture is one counter. One turn is one season. Yours has the gold ring.</p><p>{share ? "Hospital stays, all counters" : "Hospital stays at yours"}: <strong>{stays(at)}</strong></p>{share ? <p>The pot can pay for <strong>{canPay(SHARED)}</strong></p> : <p>Counters that ran short: <strong>{Array.from({ length: 100 }, (_, c) => shortNow(c, at)).filter(Boolean).length}</strong></p>}</>} />;
}
function End2({ seed, plan, onNext }) {
  const run = runYear2(seed, plan);
  const share = plan === "share";
  const alone = runYear2(seed, "keep");
  const p = PLANS.find((x) => x.id === plan);
  const left = share ? alone.together : run.mine;
  const shortAlone = alone.left.filter((v) => v < 0).length;
  return (
    <div className="km-veil is-end"><Board className="km-ending" tone={left < 0 ? "" : "is-teal"}>
      <h2>{share ? (left < 0 ? "Even the shared pot ran short" : "The shared pot made it") : left < 0 ? "Your counter ran short" : "Your counter made it"}</h2>
      <p>{share ? <>{n0(alone.stays)} hospital stays across 100 counters. The pot ends with <strong>{money(left)}</strong>. If everyone had stayed alone this year, {shortAlone} counters would have run short.</> : <>Your pot ends with <strong>{money(left)}</strong>. {run.others} of the other 99 counters ran short. If all 100 had shared one pot at ₹7,500*, it would have ended the year with <strong>{money(alone.together)}</strong>.</>}</p>
      <Hundred bad={p.short}>That is your choice, repeated.</Hundred>
      <div className="km-scroll"><table className="km-table"><thead><tr><th>Choice</th><th>People in the pot</th><th>Years short, of 100</th></tr></thead><tbody>{PLANS.map((x) => <tr key={x.id} className={x.id === plan ? "is-on" : ""}><td>{x.name}</td><td>{n0(x.people)}</td><td>{x.short}</td></tr>)}</tbody></table></div>
      <p>With {n0(7500)} people, about {normalStays(SHARED)} hospital stays are normal and the pot can pay for {canPay(SHARED)}. One counter's bad year is covered by another's quiet one.</p>
      <button type="button" className="km-btn" onClick={onNext}>Go to year 3</button>
    </Board></div>
  );
}

/* ---------- year 3 ---------- */
/** 100 places for 10,000 people. The first five are the people with an old illness. */
const places = (rule, seen) => {
  const x = ruleOf(rule);
  const ill = x.ill / 100;
  const usual = Math.round(x.usual / 100);
  return Array.from({ length: 100 }, (_, i) => (i < 5 ? { look: i < ill ? (seen ? "ill" : "in") : "off" } : { look: i - 5 < usual ? "in" : "off" }));
};
function Found({ seed, onNext }) {
  const reduce = useReducedMotion();
  const [seen, setSeen] = useState(false);
  const run = useMemo(() => runYear3(seed, "same", 11), [seed]);
  const half = run.turns.slice(0, 2);
  const stays = half.reduce((s, t) => s + t.paid, 0);
  const ill = half.reduce((s, t) => s + t.ill, 0);
  const normal = Math.round(ruleOf("same").people * 0.02);
  return (
    <div className="km-desk">
      <div className="km-desk-wheel"><CrowdWheel icon="group" marks={places("same", seen)} label={seen ? "Five groups of 100 people have an old illness they did not mention" : "About 7,600 people have joined, shown as groups of 100"} /></div>
      <Board className="km-desk-card">
        <h2>{seen ? "Nobody had mentioned it" : "Year 3: something is off"}</h2>
        {!seen && <><p>All the counters now share one pot. 10,000 people asked and {n0(ruleOf("same").people)} joined at ₹7,500*. One picture is now about 100 people. Six months in, there are more hospital stays than you planned for.</p>
          <div className="km-bars"><div><span>Normal by now</span><i><b style={{ width: `${(normal / Math.max(stays, normal)) * 100}%` }} /></i><strong>{normal}</strong></div><div className="is-red"><span>So far</span><i><motion.b initial={reduce ? false : { width: 0 }} animate={{ width: `${(stays / Math.max(stays, normal)) * 100}%` }} transition={{ duration: reduce ? 0 : 1 }} /></i><strong>{stays}</strong></div></div>
          <button type="button" className="km-btn" onClick={() => setSeen(true)}>Check the records</button></>}
        {seen && <><p>500* people, the gold groups, had an old illness and didn't say so. They are about 1 in 15 of your customers. They had {ill} of the {stays} hospital stays.</p><p>Some were afraid of being turned away. Some didn't know it mattered. Everyone else's money is paying for the difference.</p>
          <button type="button" className="km-btn" onClick={onNext}>Make a rule for next year</button></>}
      </Board>
    </div>
  );
}
const RULE_CARDS = [
  { id: "same", icon: PiScalesFill, name: "Change nothing", line: "Everyone still pays ₹7,500*. All hospital stays are paid." },
  { id: "raise", icon: PiTrendUpBold, name: "Charge everyone ₹9,500*", line: "Same cover for all. More people will walk away." },
  { id: "ask", icon: PiEyeFill, name: "Ask health questions", line: "People with an old illness pay ₹26,500*. Everyone else pays ₹7,500*." },
  { id: "wait", icon: PiHourglassMediumFill, name: "Make old illnesses wait", line: "One price, ₹7,500*. Stays for an old illness aren't paid yet. Other stays are." },
];
function Year3({ seed, rule, onEnd, onTurn, say }) {
  const run = useMemo(() => runYear3(seed, rule), [seed, rule]);
  const x = ruleOf(rule);
  const paid = (at) => sumTo(run.turns, at, (t) => t.paid);
  const unpaid = (at) => sumTo(run.turns, at, (t) => t.unpaid);
  return <Year title={`Year 3. ${x.name}`} icon="group" turnsPerPull={4} start={x.pot} left={(at) => x.pot - paid(at) * PAY} format={big} say={say} onEnd={onEnd} onTurn={onTurn}
    marks={() => places(rule, true)} labelOf={(at) => `${n0(x.people)} of 10,000 people have cover. ${paid(at)} hospital stays paid so far.`}
    notes={run.turns.map((t) => ({ bad: false, text: <>{t.paid} hospital stays. <b className="is-red">{big(t.paid * PAY)} paid</b></> }))}
    side={(at) => <><p>People with cover: <strong>{n0(x.people)}</strong> of 10,000</p><p>Hospital stays paid: <strong>{paid(at)}</strong></p><p>The pot can pay for <strong>{x.canPay}</strong></p>{x.waits && <p>Old illness, not paid: <strong>{unpaid(at)}</strong></p>}</>} />;
}
export function RuleTable({ rule, page }) {
  return (
    <div className={page ? "cc-table-wrap" : "km-scroll"}><table className={page ? "cc-table is-full" : "km-table is-rules"}><thead><tr><th>Rule</th><th>People with cover, of 10,000*</th><th>Years short, of 100</th><th>Bills families face alone, in a year*</th></tr></thead>
      <tbody>{RULES.map((x) => <tr key={x.id} className={x.id === rule ? "is-on" : ""}><td>{x.name}{x.id === rule && (page ? " (yours)" : <em>Yours</em>)}</td><td>{n0(x.people)}</td><td>{x.short}</td><td>about {x.families}</td></tr>)}</tbody></table></div>
  );
}
function End3({ seed, rule, onDone }) {
  const x = ruleOf(rule);
  const run = runYear3(seed, rule);
  return (
    <div className="km-veil is-end"><Board className="km-ending" tone={run.left < 0 ? "" : "is-teal"}>
      <h2>Every rule costs somebody</h2>
      <p>You chose: <strong>{x.name}</strong>. {run.stays} hospital stays were paid, and the pot ends with <strong>{money(run.left)}</strong>.</p>
      <h3>The same year under each rule</h3>
      <ul className="km-same">{RULES.map((y) => { const r = runYear3(seed, y.id); const ok = r.left >= 0; return <li key={y.id} className={ok ? "" : "is-red"}>{ok ? <PiCheckCircleFill aria-hidden="true" /> : <PiXCircleFill aria-hidden="true" />}<span>{y.name}</span><strong>{money(r.left)}</strong></li>; })}</ul>
      <h3>And over many years</h3>
      <RuleTable rule={rule} />
      <p>Bills families face alone include people who never bought cover. No rule is best on all three. Which one you'd choose depends on who you want to protect.</p>
      <p className="km-small">This is an example. How many people join, and how ill they are, are marked * and would change these results. Real insurers also keep savings for bad years.</p>
      <button type="button" className="km-btn" onClick={onDone}>Go to the questions</button>
    </Board></div>
  );
}

const SLIDES = [
  { head: "Turn the stall around", text: "For six years you bought cover for Arjun. Now stand behind the counter and sell it. People pay you, and you pay their hospital bills.", art: <StallArt /> },
  { head: "Where the money goes", text: "Everyone's money goes into one pot. Each hospital stay takes ₹1,60,000* out of it. Running the counter costs ₹500* a person each year. The odds haven't changed: 1 in 100, four times a year.", art: <PotArt />, small: "You run it for three years, with one big decision in each. Every year starts with a fresh pot. Your results don't affect your marks." },
];

export default function CounterStage({ data, sheet, setSheet, arjunIn, mute, onMute, onSave, onClose, onDone }) {
  const s = (name) => sound(name, mute);
  const tap = () => s("tap");
  const [started, setStarted] = useState(false);
  const { at, seed, price, guess, plan, rule, files = [] } = data;
  const [turn, setTurn] = useState(0);
  const go = (next, more = {}) => { tap(); setTurn(0); onSave({ at: next, ...more }); };
  const yearNo = { price: 1, y1: 1, e1: 1, plan: 2, y2: 2, e2: 2, found: 3, rule: 3, y3: 3 }[at];
  let view;
  if (!at && !started)
    view = <div key="t" className="km-front"><div className="km-pair"><Puppet /><Board className="km-front-board"><GameTitle /><p>Round 3: you run the counter</p><button type="button" className="km-btn is-big" onClick={() => { tap(); setStarted(true); }}>Play round 3</button></Board><Puppet flip color="#0f766e" /></div></div>;
  else if (!at) view = <Talk key="talk" slides={SLIDES} last="Open my counter" onTap={tap} onDone={() => onSave({ seed: Math.floor(Math.random() * 2 ** 31), at: "price" })} />;
  else if (at === "price") view = <PriceDesk key="price" start={price} arjunIn={arjunIn} onOpen={(p) => { s("coins"); setTurn(0); onSave({ price: p, at: "y1", guess: null }); }} />;
  else if (at === "y1") view = <Year1 key="y1" onTurn={setTurn} seed={seed} price={price} arjunIn={arjunIn} say={s} onEnd={() => onSave({ at: "e1" })} />;
  else if (at === "e1") view = <End1 key="e1" seed={seed} price={price} arjunIn={arjunIn} guess={guess} seen={data.seen} onGuess={(v) => { s("coins"); onSave({ guess: v, seen: true }); }} onPrice={() => go("price")} onNext={() => go("files")} />;
  else if (at === "files") view = <Files key="f" sheet={sheet} setSheet={setSheet} locked={files} say={s} onStamp={(id) => onSave({ files: [...files, id] })} onNext={() => go("plan")} />;
  else if (at === "plan")
    view = <Choose key="plan" head="Year 2: an offer from the next stall" text="There are 99 other counters at the fair, each with about 75 people. The next stall asks: should all of us put our money in one pot? What will you do?" go="Open the year" onGo={(id) => go("y2", { plan: id })}
      cards={[{ id: "keep", icon: PiStorefrontFill, name: "Stay alone at ₹7,500*", line: "75 people, your own pot." }, { id: "raise", icon: PiTrendUpBold, name: "Stay alone, charge ₹9,000*", line: "52 people, more money from each." }, { id: "share", icon: PiLinkBold, name: "Share one pot", line: "7,500 people at ₹7,500*. You also pay for the other counters' bad luck." }]} />;
  else if (at === "y2") view = <Year2 key="y2" onTurn={setTurn} seed={seed} plan={plan} say={s} onEnd={() => onSave({ at: "e2" })} />;
  else if (at === "e2") view = <End2 key="e2" seed={seed} plan={plan} onNext={() => go("found")} />;
  else if (at === "found") view = <Found key="found" seed={seed} onNext={() => go("rule")} />;
  else if (at === "rule") view = <Choose key="rule" head="What is your rule?" text="You don't know who has an old illness until a claim comes in, unless you ask. Pick one rule for everyone who joins next year." go="Open the year" cards={RULE_CARDS} onGo={(id) => go("y3", { rule: id })} />;
  else if (at === "y3") view = <Year3 key="y3" onTurn={setTurn} seed={seed} rule={rule} say={s} onEnd={() => { s("end"); onSave({ at: "end" }); }} />;
  else view = <End3 key="end" seed={seed} rule={rule} onDone={onDone} />;
  const playing = at === "y1" || at === "y2" || at === "y3";
  return (
    <Shell label="Kismat ka Pahiya, round 3" season={3} mute={mute} onMute={onMute} onClose={onClose} top={yearNo && <><p>Year {yearNo} <span>Your counter</span></p>{playing && <Flags at={turn} />}</>}>
      {view}
    </Shell>
  );
}
