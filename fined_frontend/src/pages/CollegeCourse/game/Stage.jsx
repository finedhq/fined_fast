// Rounds 1 and 2, full screen: sign, puppet, year card, insurance counter,
// wheel, event card, ending. Round 3 is CounterStage.jsx. Saved after every move, so a refresh comes back to
// the same spin. Rules and sums live in wheelMath.js.
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiDeviceMobileFill, PiFirstAidKitFill, PiHeartFill, PiMotorcycleFill, PiShieldPlusFill, PiUserFill, PiXBold } from "react-icons/pi";
import { Num } from "../../../components/scrolly/figures/waArt";
import { inr } from "../../../components/scrolly/figures/collegeW06Math";
import { Arjun, Mother, Scooter } from "../../../components/scrolly/figures/cc6Art";
import { Board } from "./Mela";
import { Flags, Gullak, Peg, Puppet, Rope, Stand } from "./Props";
import { Shell, Talk } from "./Shell";
import Scene from "./Scenes";
import { SEASONS, STORY } from "./story";
import Wheel from "./Wheel";
import { sound } from "./sound";
import { COLORS, angleFor } from "./wheelSlots";
import { BUDGET, COVERS, EVENTS, ROUNDS, eventById, hundred, interestOn, makeSpins, payChoices, pays, play, priceOf } from "./wheelMath";

const ICON = { basic: PiFirstAidKitFill, full: PiShieldPlusFill, scooter: PiMotorcycleFill, phone: PiDeviceMobileFill, life: PiHeartFill };
const SPIN_MS = 3200;
const coverName = (id) => COVERS.find((c) => c.id === id).name;
const owes = (v) => (v < 0 ? `Owes ${inr(-v)}` : inr(v));

export function GameTitle({ small }) {
  return <div className={`km-title${small ? " is-small" : ""}`}><span>Kismat ka</span><strong>Pahiya</strong><em>The bad luck wheel</em></div>;
}

const SLIDES = {
  1: [
    ["Aaiye, aaiye!", "This is Arjun. He has ₹50,000* saved, and he adds ₹12,000* every three months. Can you keep his money safe for three years?", "arjun"],
    ["First, the insurance counter", "At the start of each year, you may spend up to ₹12,000* on cover. Or buy nothing at all. Once the year starts, you can't change it.", "ticket"],
    ["Then the wheel", "It turns four times a year. Most turns are quiet. If Arjun runs out of money he borrows, and the debt grows 5%* every three months.", "wheel"],
  ],
  2: [
    ["Back again? Life has changed", "Arjun's mother now lives on his income. So he saves only ₹8,000* every three months. He starts with ₹50,000* again.", "mother"],
    ["And I'll be honest with you", "This time the wheel is fixed. One theft or one hospital stay is certain. You won't know which one, or when. These are not normal odds.", "scooter"],
  ],
};

function Prop({ id }) {
  return (
    <svg viewBox="0 0 220 220" className="km-prop" aria-hidden="true">
      {id === "arjun" && <g transform="translate(110 214) scale(.95)"><Arjun mood="happy" arms="up" /></g>}
      {id === "mother" && <><g transform="translate(70 214) scale(.92)"><Arjun /></g><g transform="translate(152 214) scale(.92)"><Mother /></g></>}
      {id === "scooter" && <g transform="translate(22 180) scale(1.15)"><Scooter /></g>}
      {id === "wheel" && <><circle cx="110" cy="116" r="86" fill="#8a1245" /><circle cx="110" cy="116" r="76" fill="#ffe9b8" />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M110 116 L86.5 43.7 A76 76 0 0 1 133.5 43.7 Z" fill={["#4100bc", "#14b8a6", "#5b1fd1", "#38bdf8", "#4100bc", "#fb923c", "#5b1fd1", "#14b8a6", "#4100bc", "#ef4444"][i]} stroke="#ffe9b8" strokeWidth="2.5" transform={`rotate(${i * 36} 110 116)`} />)}<circle cx="110" cy="116" r="17" fill="#ffb600" /><path d="M96 14 H124 L110 46 Z" fill="#ffb600" stroke="#171321" strokeWidth="3" /></>}
      {id === "ticket" && [["#14b8a6", -16, 20], ["#4100bc", 4, 62], ["#fb923c", 18, 112]].map(([c, r, y]) => <g key={c} transform={`translate(110 ${y + 30}) rotate(${r * 0.6})`}><rect x="-84" y="-28" width="168" height="56" rx="8" fill={c} stroke="#fff" strokeWidth="3" /><path d="M36 -28 V28" stroke="#fff" strokeWidth="3" strokeDasharray="5 6" /><path d="M-66 -8 h80 M-66 8 h54" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" /><text x="60" y="8" textAnchor="middle" className="km-tick-t">₹</text></g>)}
    </svg>
  );
}

function Counter({ year, start, onBuy }) {
  const [picked, setPicked] = useState(start);
  const cost = priceOf(picked);
  const toggle = (id) => {
    if (picked.includes(id)) return setPicked(picked.filter((x) => x !== id));
    const swap = { basic: "full", full: "basic" }[id];
    return setPicked([...picked.filter((x) => x !== swap), id]);
  };
  return (
    <div className="km-counter">
      <div className="km-awning" aria-hidden="true">{Array.from({ length: 13 }, (_, i) => <i key={i} />)}</div>
      <div className="km-counter-sign"><h2>Insurance counter</h2><p>Year {year + 1}. Tap the cover you want for Arjun.</p></div>
      <div className="km-tickets">
        {COVERS.map((c) => {
          const Icon = ICON[c.id];
          const on = picked.includes(c.id);
          const swap = { basic: "full", full: "basic" }[c.id];
          const tooMuch = !on && priceOf(picked.filter((x) => x !== swap)) + c.price > BUDGET;
          return (
            <motion.button key={c.id} type="button" data-cover={c.id} className={`km-ticket is-${c.id}${on ? " is-on" : ""}`} aria-pressed={on} disabled={tooMuch} whileTap={{ scale: 0.96 }} animate={{ y: on ? -3 : 0 }} onClick={() => toggle(c.id)}>
              <span className="km-ticket-top"><Icon aria-hidden="true" /></span>
              <span className="km-ticket-main"><strong>{c.name}</strong><small>{tooMuch ? "Too much for this year" : c.pays}</small></span>
              <b>{inr(c.price)}</b>
              {on && <em>Picked</em>}
            </motion.button>
          );
        })}
      </div>
      <div className="km-till"><div><small>Spent</small><strong><Num value={cost} format={inr} /></strong><span>of {inr(BUDGET)}</span><i><b style={{ width: `${(cost / BUDGET) * 100}%` }} /></i></div>
        <button type="button" className="km-btn" onClick={() => onBuy(picked)}>{picked.length ? `Pay ${inr(cost)}` : "Buy nothing"}</button></div>
    </div>
  );
}

function Event({ event, season, covers, mother, save, guess, open, interest, last, onGuess, onNext }) {
  const reduce = useReducedMotion();
  const btn = useRef(null);
  useEffect(() => { if (open) btn.current?.focus({ preventScroll: true }); }, [open]);
  const { bill } = eventById(event);
  const right = pays(event, covers);
  const quiet = event === "none";
  const [head, line] = quiet ? ["A quiet season", SEASONS[season].quiet] : STORY[event];
  const nextText = last === 11 ? "See how it ended" : last % 4 === 3 ? "Close the year" : "Back to the wheel";
  return (
    <div className="km-veil">
      <Board className="km-event" tone={quiet ? "is-teal" : ""} role="dialog" aria-modal="true" aria-label={head}>
        <Scene event={event} season={season} mother={mother} />
        <h2>{head}</h2>
        {!open && <><p>{line}</p><p className="km-bill">The bill: <strong>{inr(bill)}*</strong></p>
          <p className="km-ask">How much will his cover pay?</p>
          <div className="km-choices">{payChoices(event, covers).map((v) => <button key={v} type="button" className="km-btn is-light" data-pay={v} onClick={() => onGuess(v)}>{inr(v)}</button>)}</div></>}
        {open && quiet && <p>{line} He saves {inr(save)}{interest ? `, and his debt grew by ${inr(interest)}` : ""}.</p>}
        {open && !quiet && <>
          <p className={`km-verdict ${guess === right ? "is-ok" : "is-no"}`}>{guess === right ? "You got it." : `Not quite. It pays ${inr(right)}.`}</p>
          <div className="km-hand">
            {covers.length === 0 && <span className="km-none">No cover this year</span>}
            {covers.map((id, i) => {
              const Icon = ICON[id];
              const amount = pays(event, [id]);
              return <span key={id} className={`km-mini is-${id}`}><Icon aria-hidden="true" />{coverName(id)}<motion.i className={amount ? "is-paid" : "is-not"} initial={reduce ? false : { scale: 2.6, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={reduce ? { duration: 0 } : { delay: 0.25 + i * 0.25, type: "spring", stiffness: 260, damping: 16 }}>{amount ? "Pays" : "Not for this"}</motion.i></span>;
            })}
          </div>
          <div className="km-split"><div className="is-ins"><small>Insurance pays</small><strong><Num value={right} format={inr} /></strong></div><div className="is-him"><small>Arjun pays</small><strong><Num value={bill - right} format={inr} /></strong></div></div>
          <p className="km-small">He also saves {inr(save)} this season{interest ? `, and his debt grew by ${inr(interest)}` : ""}.</p>
        </>}
        {open && <button ref={btn} type="button" className="km-btn" onClick={onNext}>{nextText}</button>}
      </Board>
    </div>
  );
}

function Ending({ round, run, years, onDone }) {
  const reduce = useReducedMotion();
  const others = useMemo(() => hundred(years, ROUNDS[round].save), [years, round]);
  const bad = others.filter(Boolean).length;
  const debt = run.money < 0;
  return (
    <div className="km-veil is-end">
      <Board className="km-ending" tone={run.low < 0 ? "" : "is-teal"}>
        <h2>{debt ? "Three years later, in debt" : run.low < 0 ? "He got through, but he had to borrow" : "Three years later, still standing"}</h2>
        <div className="km-ending-top">
          <svg viewBox="0 0 220 200" aria-hidden="true"><rect width="220" height="200" rx="12" fill={run.low < 0 ? "#fecaca" : "#bbf7d0"} /><rect y="176" width="220" height="24" fill="#171321" opacity=".12" />{round === 2 && <g transform="translate(170 188) scale(.72)"><Mother /></g>}<g transform={`translate(${round === 2 ? 92 : 110} 188) scale(.8)`}><Arjun mood={debt ? "worried" : "happy"} arms={run.low >= 0 ? "up" : "down"} /></g></svg>
          <dl><div><dt>{debt ? "He owes" : "He has"}</dt><dd className={debt ? "is-red" : ""}>{inr(Math.abs(run.money))}</dd></div><div><dt>Lowest point</dt><dd className={run.low < 0 ? "is-red" : ""}>{owes(run.low)}</dd></div><div><dt>Spent on cover</dt><dd>{inr(run.premiums)}</dd></div><div><dt>Insurance paid</dt><dd>{inr(run.paid)}</dd></div></dl>
        </div>
        <h3>100 other Arjuns bought the same cover, with normal luck</h3>
        <div className="km-crowd" role="img" aria-label={`About ${bad} of 100 had to borrow`}>{others.map((b, i) => <motion.i key={i} className={b ? "is-red" : ""} initial={reduce ? false : { y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { delay: 0.5 + (i % 25) * 0.02 + Math.floor(i / 25) * 0.1 }}><PiUserFill aria-hidden="true" /></motion.i>)}</div>
        <p><strong>{bad === 0 ? "Fewer than 1 in 100 had to borrow." : `About ${bad} of them had to borrow. ${100 - bad} didn't.`}</strong> {round === 2 ? "Your round was unlucky on purpose." : "You lived one of these lives. Nobody knows which one in advance."}</p>
        <p className="km-small">Life cover can't pay in this game, because Arjun never dies in it. What it's worth depends on who needs his income{round === 2 ? ", such as his mother" : ""}.</p>
        <button type="button" className="km-btn" onClick={onDone}>Go to the questions</button>
      </Board>
    </div>
  );
}

const LAST_NOTE = "Scooter cover for people he might hurt is already bought, because the law requires it. Your savings don't affect your marks.";

export default function Stage({ round, data, mute, onMute, onSave, onClose, onDone }) {
  const reduce = useReducedMotion();
  const { save, certain } = ROUNDS[round];
  const q = data.q || 0;
  const years = data.years || [];
  const spins = useMemo(() => (data.seed == null ? null : makeSpins(data.seed, certain)), [data.seed, certain]);
  const year = Math.floor(q / 4);
  const season = spins && q < 12 ? q % 4 : 3;
  const [started, setStarted] = useState(false);
  const [readyYear, setReadyYear] = useState(-1);
  const [phase, setPhase] = useState("ready"); // ready | spinning | bill | open
  const [angle, setAngle] = useState(0);
  const [guess, setGuess] = useState(null);
  const [toast, setToast] = useState(null);
  const [info, setInfo] = useState(null);
  const timer = useRef(0);
  const s = (name) => sound(name, mute);
  useEffect(() => () => clearTimeout(timer.current), []);

  const covers = years[year] || [];
  const shopping = spins && q < 12 && years[year] === undefined;
  const before = spins ? play(spins, years, save, Math.min(q, 12)).money : 50000;
  const paidNow = q % 4 === 0 && !shopping && q < 12 ? priceOf(covers) : 0;
  const open = phase === "open";
  const event = spins && q < 12 ? spins[q] : null;
  const money = open ? play(spins, years, save, q + 1).money : before - paidNow;
  const ended = spins && q >= 12;

  const spin = () => {
    s("spin");
    setToast(null);
    setInfo(null);
    setAngle((a) => Math.ceil(a / 360) * 360 + 1440 + angleFor(event, q));
    setPhase("spinning");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (event === "none" && q % 4 !== 3) {
        s("quiet");
        setToast({ line: SEASONS[q % 4].quiet, interest: interestOn(before - paidNow) });
        onSave({ q: q + 1 });
        setPhase("ready");
        return;
      }
      s(event === "none" ? "quiet" : "bad");
      setPhase(event === "none" ? "open" : "bill");
    }, reduce ? 60 : SPIN_MS + 150);
  };
  const next = () => {
    if (event !== "none") {
      const guesses = [...(data.guesses || [])];
      guesses[q] = guess;
      onSave({ q: q + 1, guesses });
    } else onSave({ q: q + 1 });
    if (q === 11) s("end"); else s("tap");
    setGuess(null);
    setPhase("ready");
  };
  const interest = interestOn(before - paidNow);
  const tap = () => s("tap");

  let view;
  if (!spins && !started)
    view = (
      <div key="title" className="km-front">
        <div className="km-pair"><Puppet /><Board className="km-front-board"><GameTitle /><p>{round === 1 ? "Round 1: a normal three years" : "Round 2: an unlucky three years"}</p>
          <button type="button" className="km-btn is-big" onClick={() => { tap(); setStarted(true); }}>{round === 1 ? "Play" : "Play round 2"}</button></Board><Puppet flip color="#0f766e" /></div>
      </div>
    );
  else if (!spins)
    view = <Talk key="talk" slides={SLIDES[round].map(([head, text, art], i, all) => ({ head, text, art: <Prop id={art} />, small: i === all.length - 1 ? LAST_NOTE : null }))} last="Open the first year" onTap={tap} onDone={() => onSave({ seed: Math.floor(Math.random() * 2 ** 31), q: 0, years: [], guesses: [] })} />;
  else if (ended) view = <Ending key="end" round={round} run={play(spins, years, save)} years={years} onDone={onDone} />;
  else if (shopping && readyYear !== year)
    view = (
      <div key={`y${year}`} className="km-veil is-clear">
        <div className="km-year">
          <motion.div className="km-page" initial={reduce ? false : { rotateX: -95, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 11 }}><span>Year</span><strong>{year + 1}</strong><small>of 3</small></motion.div>
          <p>{year === 0 ? `Arjun starts with ${inr(before)}*.` : before < 0 ? `Arjun starts this year owing ${inr(-before)}.` : `Arjun starts this year with ${inr(before)}.`}</p>
          <button type="button" className="km-btn" onClick={() => { tap(); setReadyYear(year); }}>Go to the counter</button>
        </div>
      </div>
    );
  else if (shopping) view = <Counter key={`c${year}`} year={year} start={years[year - 1] || []} onBuy={(c) => { s("coins"); onSave({ years: [...years, c] }); }} />;
  else
    view = (
      <div key="wheel" className="km-play">
        <div className="km-disc"><Stand /><Wheel angle={angle} ms={SPIN_MS} /><Peg /></div>
        <div className={`km-pull${phase === "spinning" ? " is-down" : ""}`}><Rope disabled={phase !== "ready"} onPull={spin} /></div>
        <div className="km-post">
          <h2>Arjun's cover this year</h2>
          {covers.length === 0 && <p className="km-none">No cover</p>}
          {covers.map((id) => { const Icon = ICON[id]; return <button key={id} type="button" className={`km-pin is-${id}`} aria-expanded={info === id} onClick={() => setInfo(info === id ? null : id)}><Icon aria-hidden="true" />{coverName(id)}</button>; })}
          <button type="button" className="km-odds" aria-expanded={info === "odds"} onClick={() => setInfo(info === "odds" ? null : "odds")}>What's on the wheel?</button>
        </div>
        <Gullak value={money} format={inr} level={money / 150000} />
        <AnimatePresence>{toast && phase === "ready" && <motion.p className="km-toast" role="status" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 240, damping: 16 }}><strong>A quiet season.</strong> {toast.line} <b>+{inr(save)}</b>{toast.interest > 0 && <> <b className="is-red">{inr(toast.interest)} interest on his debt</b></>}</motion.p>}</AnimatePresence>
        {info && <div className="km-info" role="dialog" aria-label={info === "odds" ? "What is on the wheel" : coverName(info)}><button type="button" className="km-x" aria-label="Close" onClick={() => setInfo(null)}><PiXBold /></button>
          {info !== "odds" ? <><h3>{coverName(info)}</h3><p>{COVERS.find((c) => c.id === info).pays}.</p></>
            : <><h3>100 slots on the wheel</h3>{round === 2 && <p className="km-small">These are the normal odds. In this round, one theft or one hospital stay is certain.</p>}<ul>{EVENTS.map((e) => <li key={e.id}><i style={{ background: COLORS[e.id] }} /><strong>{e.slots}</strong> {e.name}{e.bill ? `, ${inr(e.bill)}*` : ""}</li>)}</ul></>}</div>}
        {(phase === "bill" || open) && <Event event={event} season={q % 4} covers={covers} mother={round === 2} save={save} guess={guess} open={open} interest={interest} last={q} onNext={next} onGuess={(v) => { setGuess(v); setPhase("open"); s(pays(event, covers) ? "coins" : "stamp"); }} />}
      </div>
    );

  return (
    <Shell label={`Kismat ka Pahiya, round ${round}`} season={season} mute={mute} onMute={onMute} onClose={onClose} onEscape={() => { if (!info) return false; setInfo(null); return true; }}
      top={spins && !ended && <><p>Year {year + 1} <span>{SEASONS[q % 4].name}</span></p>{!shopping && <Flags at={q % 4} />}</>}>
      {view}
    </Shell>
  );
}
