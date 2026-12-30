// Admin home ("Today"): what needs doing, WinterArc today, and the whole
// site's numbers. Each box loads on its own, so one slow or failing source
// never blanks the page. Site numbers: routes/admin_overview.py; WinterArc
// numbers reuse its admin endpoints. Styles in admin-ui.css.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminOverview, getWinterArcCalendar, getWinterArcMetrics } from "../../services/api";
import { getCallList, getCertificateRequests, getReferrals, getRewards, when } from "./winterarcAdminApi";
import { getInbox } from "./adminInboxApi";
import { WINTERARC as W } from "../WinterArc/winterarcConfig";
import AdminBars from "./AdminBars";
import "./admin-ui.css";

function useLoad(fn) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    fn()
      .then((data) => live && setState({ data, error: null }))
      .catch((error) => live && setState({ data: null, error }));
    return () => {
      live = false;
    };
  }, [fn]);
  return state;
}

const istDay = (ms) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD
const shortDay = (iso) => new Date(`${iso}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const fmt = (n) => (n == null ? "–" : Number(n).toLocaleString("en-IN"));

function Stat({ value, label, warn }) {
  return (
    <div className={`adm-stat${warn ? " adm-stat--warn" : ""}`}>
      <b>{fmt(value)}</b>
      <span>{label}</span>
    </div>
  );
}

function Failed({ what }) {
  return <p className="adm-empty">Couldn't load {what}.</p>;
}

function Todo({ cal, calls, refs, rewards, certs, inbox, dayNow }) {
  const items = [];
  const days = cal.data?.days || [];
  const today = days.find((d) => d.day === dayNow);
  const next = days.find((d) => d.day === dayNow + 1);

  if (cal.data && !cal.data.course) {
    items.push({ urgent: true, text: <>No WinterArc course with the slug <code>{cal.data.course_slug}</code>.</>, to: "/admin/winterarc", go: "Calendar" });
  }
  if (today && !today.released) {
    items.push({ urgent: true, text: <><b>Day {today.day}</b> has started but isn't published.</>, to: "/admin/winterarc", go: "Publish it" });
  }
  if (next && !next.released) {
    items.push({ text: <><b>Day {next.day}</b> (tomorrow) isn't published yet. It opens at midnight.</>, to: "/admin/winterarc", go: "Calendar" });
  }
  const broken = days.filter((d) => d.problems.length && d.day >= Math.max(dayNow, 1)).length;
  if (broken) {
    items.push({ text: <><b>{broken}</b> upcoming {broken === 1 ? "day has" : "days have"} problems to fix.</>, to: "/admin/winterarc", go: "Calendar" });
  }
  const toCall = calls.data?.counts?.to_call;
  if (toCall) {
    items.push({ text: <><b>{toCall}</b> dropped-off {toCall === 1 ? "member hasn't" : "members haven't"} been called.</>, to: "/admin/winterarc/calls", go: "Call list" });
  }
  const ready = refs.data?.counts?.ready;
  if (ready) {
    items.push({ text: <><b>{ready}</b> {ready === 1 ? "referral is" : "referrals are"} ready to approve or reject.</>, to: "/admin/winterarc/referrals", go: "Referral checks" });
  }
  const certAsks = certs.data?.counts?.requested;
  if (certAsks) {
    items.push({ text: <><b>{certAsks}</b> {certAsks === 1 ? "person is" : "people are"} waiting for the certificate payment QR.</>, to: "/admin/winterarc/certificates", go: "Certificate requests" });
  }
  const prizeCalls = rewards.data?.counts?.to_call;
  if (prizeCalls) {
    items.push({ text: <><b>{prizeCalls}</b> {prizeCalls === 1 ? "winner is" : "winners are"} waiting for a call about their prize.</>, to: "/admin/winterarc/rewards", go: "Prizes" });
  }

  const fresh = inbox.data?.counts?.new;
  if (fresh) {
    items.push({ text: <><b>{fresh}</b> new {fresh === 1 ? "message or feedback form is" : "messages and feedback forms are"} waiting in the inbox.</>, to: "/admin/inbox", go: "Inbox" });
  }

  const loading = [cal, calls, refs, rewards, certs, inbox].some((s) => !s.data && !s.error);
  const failed = [["the calendar", cal], ["the call list", calls], ["referrals", refs], ["prizes", rewards], ["certificate requests", certs], ["the inbox", inbox]].filter(([, s]) => s.error);

  return (
    <section className="adm-card">
      <h2 className="adm-section-title">Needs doing</h2>
      {items.length > 0 ? (
        <ul className="adm-todo">
          {items.map((it, i) => (
            <li key={i} className={it.urgent ? "is-urgent" : undefined}>
              <span>{it.text}</span>
              <Link className="adm-btn adm-btn--sm" to={it.to}>{it.go}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="adm-empty">{loading ? "Checking…" : "Nothing waiting."}</p>
      )}
      {failed.length > 0 && <p className="adm-note" style={{ marginTop: 10 }}>Couldn't check {failed.map(([w]) => w).join(", ")}.</p>}
    </section>
  );
}

function WinterArcToday({ metrics, calls, dayNow, todayIso }) {
  const m = metrics.data;
  const running = dayNow >= 1 && dayNow <= W.totalDays;
  const day = m?.days?.find((d) => d.day_no === dayNow);
  const joinedToday = m?.breakdowns?.signup_day?.rows?.find((r) => r.group === todayIso)?.signed_up ?? 0;
  const c = calls.data?.counts;

  // Starters/finishers per challenge day so far, and sign-ups on the last 21 days that had any
  const dayRows = (m?.days || [])
    .filter((d) => d.day_no <= Math.max(dayNow, 0))
    .map((d) => ({ key: d.day_no, label: `Day ${d.day_no}`, short: String(d.day_no), value: d.started, inner: d.done }));
  const signupRows = (m?.breakdowns?.signup_day?.rows || [])
    .filter((r) => r.group)
    .slice(-21)
    .map((r) => ({ key: r.group, label: shortDay(r.group), short: shortDay(r.group).split(" ")[0], value: r.signed_up }));

  return (
    <section className="adm-card">
      <div className="adm-section-title">
        <h2>WinterArc{running ? ` · Day ${dayNow}` : ""}</h2>
        <Link to="/admin/winterarc/metrics">All numbers →</Link>
      </div>
      {metrics.error ? (
        <Failed what="WinterArc numbers" />
      ) : !m ? (
        <p className="adm-empty">Loading…</p>
      ) : (
        <>
          <div className="adm-stats">
            <Stat value={c?.members ?? m.totals.signed_up} label="Members" />
            <Stat value={joinedToday} label="Joined today" />
            {day && <Stat value={day.started} label={`Started Day ${dayNow}`} />}
            {day && <Stat value={day.done} label={`Finished Day ${dayNow}`} />}
            {c && <Stat value={c.dropped} label="Dropped off" warn={c.to_call > 0} />}
          </div>
          <div className="adm-cols" style={{ marginTop: 18 }}>
            {dayRows.length > 0 && (
              <div>
                <h3 style={{ marginTop: 0 }}>Players by day</h3>
                <AdminBars rows={dayRows} label="started" innerLabel="finished" caption="People who started each day, and how many of them finished it." />
              </div>
            )}
            {signupRows.length > 0 && (
              <div>
                <h3 style={{ marginTop: 0 }}>Sign-ups per day</h3>
                <AdminBars rows={signupRows} label="joined" every={3} caption="The last 21 days that had sign-ups (IST)." />
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function SiteNumbers({ overview }) {
  const o = overview.data;
  const head = <h2 className="adm-section-title">Whole site</h2>;
  if (overview.error) return <section className="adm-card">{head}<Failed what="site numbers" /></section>;
  if (!o) return <section className="adm-card">{head}<p className="adm-empty">Loading…</p></section>;
  const L = o.learners;
  const signups = (o.signups || []).map((d) => ({ key: d.day, label: shortDay(d.day), short: shortDay(d.day).split(" ")[0], value: d.count }));

  return (
    <section className="adm-card">
      {head}
      <div className="adm-stats">
        <Stat value={L?.total} label="Learners" />
        <Stat value={L?.joined_7d} label="New in 7 days" />
        <Stat value={L?.active_today} label="Active today" />
        <Stat value={L?.active_7d} label="Active in 7 days" />
        <Stat value={L?.active_30d} label="Active in 30 days" />
        <Stat value={o.certificates?.total} label={`Certificates${o.certificates?.last_7d ? ` (+${o.certificates.last_7d} this week)` : ""}`} />
        <Stat value={o.newsletter_subscribers} label="Newsletter subscribers" />
        <Stat value={o.articles?.published} label={`Articles live${o.articles?.draft ? ` (${o.articles.draft} ${o.articles.draft === 1 ? "draft" : "drafts"})` : ""}`} />
      </div>
      {signups.length > 0 && (
        <div style={{ marginTop: 18, maxWidth: 560 }}>
          <h3 style={{ marginTop: 0 }}>New accounts per day</h3>
          <AdminBars rows={signups} label="new accounts" every={2} caption="Last 14 days (IST). Active = opened their dashboard that day." />
        </div>
      )}
    </section>
  );
}

function Courses({ overview }) {
  const rows = overview.data?.courses;
  return (
    <section className="adm-card">
      <div className="adm-section-title">
        <h2>Courses</h2>
        <Link to="/admin/courses">Manage →</Link>
      </div>
      {overview.error ? <Failed what="courses" /> : !rows ? <p className="adm-empty">Loading…</p> : rows.length === 0 ? <p className="adm-empty">No courses yet.</p> : (
        <div className="adm-table-scroll">
          <table className="adm-table" style={{ minWidth: 0 }}>
            <thead>
              <tr><th>Course</th><th className="num">Active</th><th className="num">Stalled</th><th className="num">Certificates</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/admin/courses/${c.id}/modules`}>{c.title}</Link>
                    {c.status !== "published" && <span className="adm-pill" style={{ marginLeft: 8 }}>{c.status === "draft" ? "Draft" : "Archived"}</span>}
                  </td>
                  <td className="num">{fmt(c.learning_active)}</td>
                  <td className="num">{fmt(c.learning_now - (c.learning_active || 0))}</td>
                  <td className="num">{fmt(c.certificates)}</td>
                  <td><Link to={`/admin/funnel/${c.id}`}>Funnel</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="adm-note" style={{ marginTop: 8 }}>Counts people whose dashboard shows this course. Active = opened FinEd in the last 14 days; stalled = longer ago. Certificates = finished it.</p>
        </div>
      )}
    </section>
  );
}

function OutOfFive({ value, label }) {
  return (
    <div className="adm-stat">
      <b>{value ?? "–"}<small style={{ fontSize: 13, fontWeight: 600 }}> / 5</small></b>
      <span>{label}</span>
    </div>
  );
}

function Inbox({ overview }) {
  const o = overview.data;
  const fb = o?.feedback;
  const comments = (fb?.latest || []).filter((f) => f.text);
  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <h2 className="adm-section-title">What people are saying</h2>
        <Link className="adm-btn adm-btn--sm" to="/admin/inbox">Open the inbox</Link>
      </div>
      {overview.error ? <Failed what="feedback" /> : !o ? <p className="adm-empty">Loading…</p> : (
        <>
          {fb && (
            <div className="adm-stats" style={{ marginBottom: 14 }}>
              <Stat value={fb.count} label="Feedback forms" />
              <OutOfFive value={fb.helpfulness} label="Found it helpful" />
              <OutOfFive value={fb.return_likelihood} label="Would come back" />
            </div>
          )}
          <h3 style={{ marginTop: 0 }}>Latest contact messages</h3>
          {o.messages?.length ? (
            <ul className="adm-feed">
              {o.messages.map((msg, i) => (
                <li key={i}>
                  <span className="meta">{msg.name || "No name"}{msg.email ? ` · ${msg.email}` : ""} · {when(msg.at)}</span>
                  <p>{msg.message || <em>(empty)</em>}</p>
                </li>
              ))}
            </ul>
          ) : <p className="adm-empty">{o.messages ? "None yet." : "Couldn't load messages."}</p>}
          {comments.length > 0 && (
            <>
              <h3>Latest feedback comments</h3>
              <ul className="adm-feed">
                {comments.map((f, i) => (
                  <li key={i}>
                    <span className="meta">{f.name || "No name"}{f.helpfulness ? ` · rated ${f.helpfulness}/5` : ""} · {when(f.at)}</span>
                    <p>{f.text}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}

function AdminDashboard() {
  const overview = useLoad(getAdminOverview);
  const cal = useLoad(getWinterArcCalendar);
  const metrics = useLoad(getWinterArcMetrics);
  const calls = useLoad(getCallList);
  const refs = useLoad(getReferrals);
  const rewards = useLoad(getRewards);
  const certs = useLoad(getCertificateRequests);
  const inbox = useLoad(getInbox);

  const [now] = useState(() => Date.now());
  const dayNow = Math.floor((now - Date.parse(W.startsAt)) / 86400000) + 1;
  const todayIso = istDay(now);
  const dateLine = new Date(now).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1>Today</h1>
            <p className="adm-today-date">
              {dateLine}
              {dayNow >= 1 && dayNow <= W.totalDays ? ` · WinterArc Day ${dayNow} of ${W.totalDays}` : ""}
            </p>
          </div>
          <div className="adm-actions">
            <Link className="adm-btn" to="/admin/courses/add">Add a course</Link>
            <Link className="adm-btn" to="/admin/articles/add">Add an article</Link>
          </div>
        </header>

        <Todo cal={cal} calls={calls} refs={refs} rewards={rewards} certs={certs} inbox={inbox} dayNow={dayNow} />
        <WinterArcToday metrics={metrics} calls={calls} dayNow={dayNow} todayIso={todayIso} />
        <SiteNumbers overview={overview} />
        <div className="adm-cols">
          <Courses overview={overview} />
          <Inbox overview={overview} />
        </div>
      </div>
    </main>
  );
}

export default AdminDashboard;
