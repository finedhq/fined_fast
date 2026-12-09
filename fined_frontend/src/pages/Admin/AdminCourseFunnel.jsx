// Course funnel: where learners of one course drop off. Pick a course; see the
// step-by-step funnel, each module, each card inside a module, where stalled
// learners stopped, the questions most people get wrong, and starters by week.
// Numbers: routes/admin_funnel.py. Styles: admin-ui.css + admin-funnel.css.
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getAdminCourseFunnel, getAdminOverview } from "../../services/api";
import AdminBars from "./AdminBars";
import "./admin-ui.css";
import "./admin-funnel.css";

const fmt = (n) => (n == null ? "–" : Number(n).toLocaleString("en-IN"));
const pct = (n) => (n == null ? "–" : `${n}%`);
const shortDay = (iso) => new Date(`${iso}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const days = (n) => (n == null ? "–" : n === 1 ? "1 day" : `${Number.isInteger(n) ? n : n.toFixed(1)} days`);

function Stat({ value, label, warn }) {
  return (
    <div className={`adm-stat${warn ? " adm-stat--warn" : ""}`}>
      <b>{fmt(value)}</b>
      <span>{label}</span>
    </div>
  );
}

function Funnel({ steps }) {
  const top = Math.max(1, steps[1]?.count || 0); // bars are sized against "started"
  return (
    <ol className="fun-steps">
      {steps.map((s, i) => (
        <li key={i} className={`${s.biggest_drop ? "is-worst" : ""}${i === 0 ? " is-signups" : ""}`}>
          <span className="fun-label">{s.label}</span>
          <span className="fun-track">
            {i > 0 && <span className="fun-bar" style={{ width: `${Math.min(100, (s.count / top) * 100)}%` }} />}
          </span>
          <span className="fun-count">{fmt(s.count)}</span>
          <span className="fun-pct">
            {s.of_previous != null ? `${s.of_previous}% of the step before` : ""}
            {s.biggest_drop && <b> · biggest drop</b>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function ModuleCards({ mod }) {
  const top = Math.max(1, mod.started);
  const worst = mod.card_rows.reduce((w, c, i) => (c.lost > (mod.card_rows[w]?.lost || 0) ? i : w), -1);
  return (
    <div className="adm-table-scroll">
      <table className="adm-table fun-cards">
        <thead>
          <tr>
            <th>#</th><th>Card</th><th>Reached it</th><th className="num">Lost here</th>
            <th className="num">Stalled here</th><th className="num">Right answers</th>
          </tr>
        </thead>
        <tbody>
          {mod.card_rows.map((c, i) => (
            <tr key={c.card_id} className={i === worst && c.lost > 0 ? "is-worst" : undefined}>
              <td className="num">{i + 1}</td>
              <td>
                {c.title}
                <span className="fun-tpl">{c.template}</span>
              </td>
              <td>
                <span className="fun-inline">
                  <span className="fun-track fun-track--sm"><span className="fun-bar" style={{ width: `${(c.reached / top) * 100}%` }} /></span>
                  {fmt(c.reached)}
                </span>
              </td>
              <td className="num">{c.lost ? `−${fmt(c.lost)}` : "–"}</td>
              <td className="num">{c.stopped_here || "–"}</td>
              <td className="num">{c.answered ? `${pct(c.right_pct)} of ${fmt(c.answered)}` : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Modules({ modules }) {
  const [open, setOpen] = useState(null);
  if (!modules.length) return <p className="adm-empty">No published modules.</p>;
  return (
    <div className="adm-table-scroll">
      <table className="adm-table">
        <thead>
          <tr>
            <th>Module</th><th className="num">Started</th><th className="num">Finished</th>
            <th className="num">Finish rate</th><th className="num">Usual time</th><th />
          </tr>
        </thead>
        <tbody>
          {modules.map((m) => (
            <ModuleRow key={m.id} m={m} open={open === m.id} toggle={() => setOpen(open === m.id ? null : m.id)} />
          ))}
        </tbody>
      </table>
      <p className="adm-note" style={{ marginTop: 8 }}>
        Started = finished at least one card in the module. Usual time = the middle value of days from first to last card, for those who finished.
      </p>
    </div>
  );
}

function ModuleRow({ m, open, toggle }) {
  return (
    <>
      <tr>
        <td><b>{m.number}.</b> {m.title}</td>
        <td className="num">{fmt(m.started)}</td>
        <td className="num">{fmt(m.finished)}</td>
        <td className="num">{pct(m.finish_rate)}</td>
        <td className="num">{days(m.median_days)}</td>
        <td><button type="button" className="adm-btn adm-btn--sm" onClick={toggle} aria-expanded={open}>{open ? "Hide cards" : "Cards"}</button></td>
      </tr>
      {open && (
        <tr className="fun-open">
          <td colSpan={6}><ModuleCards mod={m} /></td>
        </tr>
      )}
    </>
  );
}

function StoppedAt({ modules, stalledDays }) {
  const rows = modules
    .flatMap((m) => m.card_rows.map((c) => ({ ...c, module: m.number, moduleTitle: m.title })))
    .filter((c) => c.stopped_here > 0)
    .sort((a, b) => b.stopped_here - a.stopped_here)
    .slice(0, 10);
  if (!rows.length) return <p className="adm-empty">Nobody has stalled yet.</p>;
  return (
    <>
      <ul className="fun-list">
        {rows.map((c) => (
          <li key={c.card_id}>
            <b>{fmt(c.stopped_here)}</b>
            <span>Module {c.module}, card “{c.title}”</span>
          </li>
        ))}
      </ul>
      <p className="adm-note">Learners who haven't finished the course and haven't saved a card in it for {stalledDays}+ days, grouped by the furthest card they finished.</p>
    </>
  );
}

function HardQuestions({ questions }) {
  if (!questions.length) return <p className="adm-empty">No question has 5 or more answers yet.</p>;
  return (
    <>
      <ul className="fun-list">
        {questions.map((q) => (
          <li key={q.card_id}>
            <b className={q.right_pct < 50 ? "is-bad" : undefined}>{pct(q.right_pct)}</b>
            <span>Module {q.module}, “{q.title}” <small>({fmt(q.answered)} answers)</small></span>
          </li>
        ))}
      </ul>
      <p className="adm-note">Share of saved answers that are right, lowest first. It counts each learner's last saved answer, not their first try.</p>
    </>
  );
}

function FunnelBody({ data }) {
  const t = data.totals;
  const weeks = data.weeks.map((w) => ({ key: w.week, label: `Week of ${shortDay(w.week)}`, short: shortDay(w.week), value: w.started, inner: w.finished }));
  return (
    <>
      <section className="adm-card">
        <div className="adm-stats">
          <Stat value={t.started} label="Started the course" />
          <Stat value={t.in_progress_active} label={`Still going (saved a card in ${data.stalled_days} days)`} />
          <Stat value={t.in_progress_stalled} label={`Stalled (${data.stalled_days}+ days)`} warn={t.in_progress_stalled > t.in_progress_active} />
          <Stat value={t.finished_all} label="Finished every card" />
          <Stat value={t.certificates} label="Certificates" />
        </div>
      </section>

      <section className="adm-card">
        <h2 className="adm-section-title">The funnel</h2>
        <Funnel steps={data.steps} />
        <p className="adm-note" style={{ marginTop: 10 }}>
          Started = saved at least one card. Finished a module = completed every card in it. Bars are sized against the people who started.
        </p>
      </section>

      <section className="adm-card">
        <h2 className="adm-section-title">Each module</h2>
        <Modules modules={data.modules} />
      </section>

      <div className="adm-cols">
        <section className="adm-card">
          <h2 className="adm-section-title">Where stalled learners stopped</h2>
          <StoppedAt modules={data.modules} stalledDays={data.stalled_days} />
        </section>
        <section className="adm-card">
          <h2 className="adm-section-title">Hardest questions</h2>
          <HardQuestions questions={data.hard_questions} />
        </section>
      </div>

      <section className="adm-card">
        <h2 className="adm-section-title">New starters by week</h2>
        <div style={{ maxWidth: 640 }}>
          <AdminBars rows={weeks} label="started" innerLabel="finished since" caption="People whose first saved card in this course was in that week (IST, Monday start), and how many of them have finished it since." />
        </div>
      </section>
    </>
  );
}

export default function AdminCourseFunnel() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [courses, setCourses] = useState(null);
  const [state, setState] = useState({ data: null, error: null, id: null });

  useEffect(() => {
    let live = true;
    getAdminOverview()
      .then((o) => live && setCourses(o.courses || []))
      .catch(() => live && setCourses([]));
    return () => { live = false; };
  }, []);

  // no course in the URL: open the one most people are learning
  useEffect(() => {
    if (!courseId && courses?.length) navigate(`/admin/funnel/${courses[0].id}`, { replace: true });
  }, [courseId, courses, navigate]);

  useEffect(() => {
    if (!courseId) return undefined;
    let live = true;
    getAdminCourseFunnel(courseId)
      .then((data) => live && setState({ data, error: null, id: courseId }))
      .catch((error) => live && setState({ data: null, error, id: courseId }));
    return () => { live = false; };
  }, [courseId]);

  const loading = courseId && state.id !== courseId;
  const data = state.id === courseId ? state.data : null;

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <Link className="adm-back" to="/admin">← Today</Link>
            <h1>Course funnel</h1>
            <p className="adm-lede">Where learners drop off, from the cards they've finished.</p>
          </div>
          {courses?.length > 0 && (
            <label className="fun-pick">
              <span className="adm-sr-only">Course</span>
              <select className="adm-input" value={courseId || ""} onChange={(e) => navigate(`/admin/funnel/${e.target.value}`)}>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}{c.status !== "published" ? ` (${c.status})` : ""}</option>
                ))}
              </select>
            </label>
          )}
        </header>

        {courses && !courses.length && !courseId ? (
          <p className="adm-empty">No courses yet.</p>
        ) : loading || (!courseId && !courses) ? (
          <p className="adm-empty">Counting…</p>
        ) : state.error ? (
          <p className="adm-empty">Couldn't load this course's numbers.</p>
        ) : data ? (
          <FunnelBody data={data} />
        ) : null}
      </div>
    </main>
  );
}
