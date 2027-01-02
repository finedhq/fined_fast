// The money plan as a notebook. Week 6 is the page to write this week. It can
// be filled in for Arjun, and it brings in the rule from the worksheet.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { inr } from "../../components/scrolly/figures/collegeW06Math";
import { ARJUN, ASK, WEEKS } from "./book";
import Notebook from "./Notebook";
import { Doodle } from "./Doodle";
import { useTaskTimer } from "./store";
import "./notebook.css";

const num = (v) => v !== undefined && v !== "" && !Number.isNaN(Number(v));

function Rupees({ label, value, onChange, hint }) {
  return <label className="mnb-rs"><span>{label}</span><span className="mnb-rs-in">₹<input type="text" inputMode="numeric" placeholder={hint} value={num(value) ? Number(value).toLocaleString("en-IN") : ""} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 9); onChange(d === "" ? "" : Number(d)); }} /></span></label>;
}

// A hand-drawn bar: how far cover and savings reach on one big bill.
function Gap({ bill, cover, have }) {
  const reduce = useReducedMotion();
  const pays = Math.min(bill, cover);
  const own = Math.min(bill - pays, have);
  const gap = bill - pays - own;
  const part = (v) => `${(v / bill) * 100}%`;
  return (
    <div className="mnb-gap">
      <div className="mnb-bar">{[["is-cover", pays, "cover"], ["is-own", own, "savings"], ["is-gap", gap, "gap"]].map(([c, v, l]) => v > 0 && <motion.i key={c} className={c} initial={false} animate={{ width: part(v) }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}>{v / bill > 0.14 ? l : ""}</motion.i>)}</div>
      <p>{gap > 0 ? <>The gap: <b className="mnb-ring">{inr(gap)}</b></> : <>No gap on this bill. Cover pays {inr(pays)}{own ? `, savings pay ${inr(own)}` : ""}.</>}</p>
    </div>
  );
}

export default function PlanPage({ data, patch, base }) {
  useTaskTimer("plan", patch);
  // "Me" and "Arjun" are kept apart, so private numbers never show up as his.
  const plan = data.plan || {};
  const who = plan.who || "me";
  const p = plan[who] || {};
  const forArjun = who === "arjun";
  const set = (x) => patch("plan", (d) => ({ [who]: { ...(d[who] || {}), ...x } }));
  const money = { have: p.have, cover: p.cover, bill: p.bill };
  const ready = ["have", "cover", "bill"].every((k) => num(money[k])) && Number(money.bill) > 0;
  const written = ASK.filter((a) => String(p[a.id] || "").trim().length > 1).length;
  const full = ready && written === ASK.length;
  const done = !!data.done?.plan;
  const rule = data.sheet?.q6;
  const [page, setPage] = useState(5);
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
  const pick = (id) => patch("plan", (d) => ({ who: id, ...(id === "arjun" && !d.arjun ? { arjun: ARJUN } : {}) }));

  // copy: this half is on the turning leaf, so its radio buttons need their own name
  const half = (w, side, copy) => {
    if (w.next)
      return side === "left"
        ? <div className="mnb-page is-blank"><p className="mnb-when">Week {w.n}</p><h2>{w.title}</h2><p className="mnb-pencil">{w.next}</p></div>
        : <div className="mnb-page is-blank"><div className="mnb-sticky">Opens in week {w.n}</div></div>;
    if (w.left)
      return side === "left" ? (
        <div className="mnb-page"><p className="mnb-when">Week {w.n}</p><h2>{w.title}</h2><h3>{w.left.head}</h3><dl className="mnb-rows">{w.left.rows.map(([a, b], i) => <div key={i} className={a === "Saved" ? "is-key" : ""}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>{w.left.note && <p className="mnb-note">{w.left.note}</p>}<Doodle week={w.n} /></div>
      ) : (
        <div className="mnb-page"><div className="mnb-sticky">Arjun's page, as an example*</div><h3>{w.right.head}</h3>{w.right.lines.map((l) => { const [a, b] = l.split(w.right.circle); return <p key={l} className="mnb-ink">{b === undefined ? l : <>{a}<b className="mnb-ring">{w.right.circle}</b>{b}</>}</p>; })}<p className="mnb-later"><span aria-hidden="true">→</span> {w.right.later}</p></div>
      );
    return side === "left" ? (
      <div className="mnb-page is-write">
        <p className="mnb-when">Week 6</p><h2>{w.title}</h2>
        <fieldset className="mnb-who"><legend>This page is for</legend>{[["me", "Me"], ["arjun", "Arjun"]].map(([id, l]) => <label key={id} className={who === id ? "is-on" : ""}><input type="radio" name={copy ? "who-copy" : "who"} checked={who === id} onChange={() => pick(id)} />{l}</label>)}</fieldset>
        <p className="mnb-from">{forArjun ? "His week 1 page says he has ₹50,000* saved. His office covers ₹2,00,000*." : "Use your own numbers, or choose Arjun to keep yours private."}</p>
        <Rupees label={forArjun ? "He has saved" : "I have saved"} value={p.have} onChange={(have) => set({ have })} hint="50,000" />
        <Rupees label={forArjun ? "Health cover he has today" : "Health cover I have today"} value={p.cover} onChange={(cover) => set({ cover })} hint="0 if none" />
        <Rupees label={forArjun ? "A hospital bill he fears" : "A hospital bill I fear"} value={p.bill} onChange={(bill) => set({ bill })} hint="3,60,000" />
        {ready ? <Gap bill={Number(p.bill)} cover={Number(p.cover)} have={Number(p.have)} /> : <p className="mnb-note">Fill in the three amounts to see the gap.</p>}
      </div>
    ) : (
      <div className="mnb-page is-write">
        {done && full && <div className="mnb-stamp">In my plan</div>}
        {ASK.map((a) => <label key={a.id} className="mnb-ask"><span>{forArjun ? a.a : a.q}</span>{(forArjun ? a.arjun : a.help) && <small>{forArjun ? a.arjun : a.help}</small>}<textarea rows={a.short ? 1 : 2} value={p[a.id] || ""} onChange={(e) => set({ [a.id]: e.target.value })} /></label>)}
        <div className="mnb-rule"><span>My rule about insurance</span>{rule ? <p className="mnb-ink">{rule}</p> : <p>You write this in question 6 of the worksheet. <Link to={`${base}/game`}>Open the worksheet</Link></p>}</div>
      </div>
    );
  };

  return (
    <div className="cc-wrap mnb-wrap">
      <header className="cc-head"><h1>Money notebook</h1><p>One page a week. In week 15, these pages become the money plan you hand in. This week you write page 6. Turn back to see what came before it.</p></header>
      <Notebook weeks={WEEKS} page={page} onPage={setPage} half={half} />
      <div className="mnb-save">
        {page !== 5 ? <button type="button" className="cc-btn is-ghost" onClick={() => setPage(5)}>Back to this week's page</button>
          : <><button type="button" className="cc-btn" disabled={!full || done} onClick={() => patch("done", { plan: true })}>{done ? "Added to my plan" : "Add this page to my plan"}</button>{done ? <Link className="cc-btn is-ghost" to={base}>Back to Week 6</Link> : <span className="cc-muted">{full ? "It saves as you type. You can change it until week 15." : `${written} of ${ASK.length} lines written${ready ? "" : ", amounts still to fill"}. It saves as you type.`}</span>}</>}
      </div>
    </div>
  );
}
