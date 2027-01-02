// The week's front page: one scene with the next step, then the path of six
// stops. Each stop has its own picture.
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { PiCalendarCheckFill, PiCheckBold } from "react-icons/pi";
import { Arjun, Mother, Scooter, Umbrella } from "../../components/scrolly/figures/cc6Art";
import { Stop } from "./Doodle";
import { TASKS } from "./store";

// A wet street: Arjun, his mother and his scooter under one umbrella.
function Street() {
  const reduce = useReducedMotion();
  return (
    <svg className="cc-street" viewBox="0 0 560 420" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <circle cx="455" cy="78" r="40" fill="#ffe9b8" opacity=".9" />
      <path d="M0 250 h54 v-60 h70 v90 h50 v-130 h80 v110 h60 v-70 h74 v80 h54 v-150 h84 v120 h34 V360 H0 Z" fill="#35009b" />
      {[[74, 210], [98, 210], [74, 236], [196, 172], [224, 172], [196, 204], [224, 236], [336, 210], [362, 236], [466, 150], [492, 150], [466, 186], [518, 218]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="13" height="16" fill="#ffb600" opacity=".75" />)}
      <rect y="352" width="560" height="68" fill="#1d0056" /><path d="M0 386 H560" stroke="#fff" strokeWidth="5" strokeDasharray="34 26" opacity=".35" />
      <motion.g stroke="#b9a6ff" strokeWidth="3" strokeLinecap="round" opacity=".55" initial={false} animate={reduce ? undefined : { x: [14, 0], y: [-56, 0] }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}>
        {Array.from({ length: 48 }, (_, i) => { const x = (i * 83) % 590; const y = (i % 8) * 56 - 40 + ((i * 29) % 40); return <path key={i} d={`M${x} ${y} l-7 28`} />; })}
      </motion.g>
      <g transform="translate(372 366)"><Scooter /></g>
      <g transform="translate(322 368) scale(.98)"><Mother /></g><g transform="translate(246 368)"><Arjun mood="happy" /></g>
      <motion.g style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }} initial={false} animate={reduce ? undefined : { rotate: [-1.5, 1.5, -1.5] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}><g transform="translate(283 146)"><Umbrella color="#ffb600" size={2.1} /></g></motion.g>
    </svg>
  );
}

export default function WeekPage({ data, reset, base }) {
  const done = data.done || {};
  const count = TASKS.filter((t) => done[t.id]).length;
  const next = TASKS.find((t) => !done[t.id]);
  const spent = Object.values(data.time || {}).reduce((a, b) => a + b, 0);
  const began = next && data.time?.[next.id];
  return (
    <>
      <section className="cc-hero">
        <Street />
        <div className="cc-hero-in">
          <h1>Week 6: Insurance</h1>
          <p>By the end, you can read a health policy, work out a claim, and decide what is worth insuring.</p>
          {next ? <Link className="cc-btn is-gold is-big" to={`${base}/${next.path}`}>{began || count ? "Continue" : "Start"}: {next.title}</Link> : <p className="cc-hero-done"><PiCheckBold aria-hidden="true" /> You have finished Week 6. Week 7 opens on Monday.</p>}
          <p className="cc-due"><PiCalendarCheckFill aria-hidden="true" /> Worksheet due Sunday, 11:59 pm</p>
        </div>
      </section>
      <div className="cc-wrap cc-week">
        <div className="cc-path-head"><h2>This week's path</h2><p className="cc-progress"><strong>{count} of 6</strong> done</p></div>
        <ol className="cc-path">
          {TASKS.map((t) => (
            <li key={t.id} className={`is-${t.id}${done[t.id] ? " is-done" : next?.id === t.id ? " is-next" : ""}`}>
              <Link to={`${base}/${t.path}`}>
                <span className="cc-stop"><Stop id={t.id} />{done[t.id] && <i><PiCheckBold aria-hidden="true" /></i>}</span>
                <span className="cc-stop-text"><strong>{t.title}</strong><span>{t.note}</span>
                  <small><b>{t.kind}</b> {t.minutes} min{t.mark === "Not marked" ? "" : `, ${t.mark.toLowerCase()}`}</small>
                  {done[t.id] ? <em>Done</em> : next?.id === t.id ? <em className="is-now">You are here</em> : null}</span>
              </Link>
            </li>
          ))}
        </ol>
        <footer className="cc-foot"><p>3 hours 30 minutes planned this week.{spent >= 60 ? ` You have spent ${Math.floor(spent / 3600) ? `${Math.floor(spent / 3600)} h ` : ""}${Math.floor((spent % 3600) / 60)} min so far.` : ""}</p>
          <p>* An example name or number. This course teaches how insurance works. It doesn't recommend a product.</p>
          {(count > 0 || spent > 0) && <button type="button" onClick={() => window.confirm("Clear all your answers in this sample?") && reset()}>Clear my answers</button>}</footer>
      </div>
    </>
  );
}
