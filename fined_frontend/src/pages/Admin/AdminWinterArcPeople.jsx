// Admin: WinterArc people. Search the list, open one person, and act:
// grant or take back points (with a reason), gift a reset, disqualify or
// reinstate. Also the winners of each board for verifying (everyone, or one
// partner club's members only: E-Cell RBU, FCC VJTI), and each club's
// member-list check.
// `?id=` opens a person directly (links from the referral checks).
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { ADMIN_ONLY, isOutreachUser } from "../../services/auth";
import { PARTNERS, WINTERARC as W, partnerOf } from "../WinterArc/winterarcConfig";
import { drawWinnerCard } from "../WinterArc/winnerCard";
import {
  checkEcpList, disqualifyPerson, getPerson, getPhoneList, getWinners, giftReset, grantPoints, markEcp, reinstatePerson, searchPeople, sendRewards, when,
} from "./winterarcAdminApi";

import WinterArcAdminShell, { Notice } from "./WinterArcAdminShell";

const KIND = {
  streak_bonus: "Streak bonus",
  referral: "Referral approved",
  referral_rejected: "Referral rejected (no points)",
  admin_grant: "Points granted",
  reversal: "Points taken back",
  reset_used: "Reset used",
  reset_earned: "Reset earned",
};

// Ask for the prize text (and an optional note), send it, and describe what happened
async function tellWinners(ids, suggested) {
  const prize = window.prompt(
    "What did they win? They'll see this exactly, in a FinEd notification and on the public Winners list (e.g. \"Day 4 top scorer: ₹100\").",
    suggested || "",
  );
  if (!prize || prize.trim().length < 3) return null;
  const note = window.prompt("Optional: a line from the team to add (leave empty to skip).") || "";
  const n = ids.length;
  if (!window.confirm(`Tell ${n} ${n === 1 ? "person" : "people"} they've won "${prize.trim()}"?\n\nAnyone with a phone number on file goes straight to "To call" on the Prizes tab. Anyone without one is asked to leave a number.

Their leaderboard name and the prize will show on the public Winners list.`)) return null;
  const res = await sendRewards(ids, prize.trim(), note.trim());
  const parts = [];
  if (res.sent.length) {
    parts.push(`Told ${res.sent.length} in a FinEd notification${res.emailed ? " and by email" : " (emails are paused)"}: ${res.sent.map((x) => x.name).join(", ")}.`);
    const call = res.sent.filter((x) => x.to_call).length;
    if (call) parts.push(`${call === res.sent.length ? "All" : call} ready to call now on the number they gave.`);
  }
  if (res.skipped.length) parts.push(`Skipped ${res.skipped.map((x) => `${x.name || "someone"} (${x.reason})`).join(", ")}`);
  return { ok: res.sent.length > 0, message: `${parts.join(" ")} Follow up on the Prizes tab.` };
}

function DayStrip({ done, missed }) {
  const doneSet = new Set(done);
  const missedSet = new Set(missed);
  return (
    <div className="waa-strip">
      <div className="waa-strip-cells" role="img" aria-label={`Days done: ${done.length ? done.join(", ") : "none"}. Missed: ${missed.length ? missed.join(", ") : "none"}.`}>
        {Array.from({ length: W.totalDays }, (_, i) => i + 1).map((n) => (
          <i key={n} className={doneSet.has(n) ? "done" : missedSet.has(n) ? "missed" : ""} title={`Day ${n}`}>{n}</i>
        ))}
      </div>
      <p className="adm-note" style={{ marginTop: 6 }}>
        Purple: done on time or repaired ({done.length}). Red: missed ({missed.length}). Grey: not yet.
      </p>
    </div>
  );
}

export function Person({ id, onChanged }) {
  const [p, setP] = useState(null);
  const [notice, setNotice] = useState(null);
  const { user } = useAuth0();
  // Outreach can look but not change anything: every action says so before any prompt
  const locked = isOutreachUser(user);
  const guard = (fn) => (...args) => (locked ? setNotice({ ok: false, message: ADMIN_ONLY }) : fn(...args));

  const load = useCallback(() => getPerson(id).then(setP).catch((e) => setNotice({ ok: false, message: e.message })), [id]);
  useEffect(() => {
    load();
  }, [load]);

  const run = async (fn, okText) => {
    setNotice(null);
    try {
      await fn();
      setNotice({ ok: true, message: okText });
      await load();
      onChanged?.();
    } catch (e) {
      setNotice({ ok: false, message: e.message });
    }
  };

  const grant = guard(() => {
    const raw = window.prompt("Points to add (use a minus sign to take points back, e.g. -10):");
    const points = Number(raw);
    if (!raw || !Number.isInteger(points) || points === 0) return;
    const reason = window.prompt("Reason (kept with the points, at least 3 characters):");
    if (!reason || reason.trim().length < 3) return;
    run(() => grantPoints(id, points, reason), points > 0 ? `Added ${points} points.` : `Took back ${-points} points.`);
  });
  const gift = guard(() => {
    const reason = window.prompt("Why gift a reset?");
    if (!reason || reason.trim().length < 3) return;
    run(() => giftReset(id, reason), "Reset gifted.");
  });
  const dq = guard(() => {
    const reason = window.prompt("Why disqualify? They'll be removed from every leaderboard and the referral contest, and can't open the challenge.");
    if (!reason || reason.trim().length < 3) return;
    run(() => disqualifyPerson(id, reason), "Disqualified.");
  });
  const tell = guard(async () => {
    try {
      const res = await tellWinners([id], "");
      if (res) setNotice(res);
    } catch (e) {
      setNotice({ ok: false, message: e.message });
    }
  });
  const reinstate = guard(() => {
    if (!window.confirm("Reinstate this person?")) return;
    run(() => reinstatePerson(id), "Reinstated.");
  });
  const togglePartner = guard((club, on) => {
    const ask = on
      ? `Mark as a ${club.name} community member? Only do this if they're on ${club.list} member list.`
      : `Take away ${club.name} membership? Their "how did you hear" answer becomes "other".`;
    if (!window.confirm(ask)) return;
    run(() => markEcp(id, on, club.key), on ? `Marked as ${club.name}.` : `No longer ${club.name}.`);
  });

  if (!p) return notice ? <Notice kind="bad">{notice.message}</Notice> : <p className="adm-empty">Loading…</p>;
  const person = p.person;
  const club = partnerOf(person.heard_from);
  return (
    <section className="adm-card waa-person" aria-label="Person">
      <div className="waa-person-top">
        <div>
          <h2>{person.name || "(no name)"}</h2>
          <div className="waa-person-meta">{person.email}{person.college ? ` · ${person.college}` : ""}</div>
          <div className="waa-person-meta">Phone: {person.phone || "not added yet"}</div>
          <div className="waa-person-meta">
            Joined {when(person.created_at)} · code <code>{person.referral_code}</code>
            {person.referred_by_code ? <> · referred with <code>{person.referred_by_code}</code></> : null} ·{" "}
            {p.has_account ? `FinEd account since ${when(p.account_created_at)}` : "no FinEd account"}
          </div>
        </div>
        <div>
          {club && <span className="adm-pill adm-pill--live" style={{ marginRight: 6 }}>{club.name}</span>}
          {person.disqualified_at && <span className="adm-pill adm-pill--bad">Disqualified</span>}
        </div>
      </div>

      {person.disqualified_at && (
        <div style={{ marginTop: 14 }}>
          <Notice kind="warn">Disqualified {when(person.disqualified_at)}: {person.disqualified_reason}</Notice>
        </div>
      )}
      {notice && <div style={{ marginTop: 14 }}><Notice kind={notice.ok ? "ok" : "bad"}>{notice.message}</Notice></div>}

      <div className="adm-stats">
        <div className="adm-stat"><b>{p.total_points}</b><span>Points</span></div>
        {W.weeks.map((w, i) => (
          <div key={w.label} className="adm-stat"><b>{p.week_points[i + 1] || 0}</b><span>{w.label}</span></div>
        ))}
        <div className="adm-stat"><b>{p.streak.current}</b><span>Streak (best {p.streak.best})</span></div>
        <div className="adm-stat"><b>{p.resets.left}</b><span>Resets left ({p.resets.used} used)</span></div>
      </div>

      <DayStrip done={p.days_done} missed={p.days_missed} />

      <div className="adm-actions">
        <button type="button" className="adm-btn" onClick={grant}>Grant or take back points</button>
        <button type="button" className="adm-btn" onClick={gift}>Gift a reset</button>
        {!person.disqualified_at && <button type="button" className="adm-btn" onClick={tell}>Tell them they've won</button>}
        {person.disqualified_at ? (
          <button type="button" className="adm-btn" onClick={reinstate}>Reinstate</button>
        ) : (
          <button type="button" className="adm-btn adm-btn--danger" onClick={dq}>Disqualify</button>
        )}
        {club ? (
          <button type="button" className="adm-btn" onClick={() => togglePartner(club, false)}>Remove from {club.name}</button>
        ) : PARTNERS.map((c) => (
          <button key={c.key} type="button" className="adm-btn" onClick={() => togglePartner(c, true)}>Mark as {c.name}</button>
        ))}
      </div>

      <h3>Friends who joined with their link ({p.friends.length})</h3>
      {p.friends.length ? (
        <ul className="waa-friends">
          {p.friends.map((f) => (
            <li key={f.id}><Link to={`/admin/winterarc/people?id=${f.id}`}>{f.name || f.email}</Link> <span className="waa-sub">{when(f.created_at)}</span></li>
          ))}
        </ul>
      ) : <p className="adm-note">None.</p>}

      <h3>History</h3>
      {p.history.length ? (
        <div className="adm-table-scroll">
          <table className="adm-table">
            <thead><tr><th>When</th><th>What</th><th className="num">Points</th><th>Week</th><th>Detail</th></tr></thead>
            <tbody>
              {p.history.map((h, i) => (
                <tr key={i}>
                  <td>{when(h.at)}</td>
                  <td>{KIND[h.kind] || h.kind}</td>
                  <td className="num">{h.points > 0 ? `+${h.points}` : h.points}</td>
                  <td>{h.week}</td>
                  <td>{h.day ? `Day ${h.day}` : h.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="adm-empty">Nothing yet. Points from answering questions show in the weekly totals above.</div>}
    </section>
  );
}

// The daily winner card (the same square image the winner sees on their hub),
// downloaded as a PNG for FinEd's own posts
async function downloadWinnerCard(r, day) {
  const name = r.name || r.display_name;
  const blob = await drawWinnerCard({ name, college: r.college, day });
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `winterarc-day-${day}-winner-${String(name || "winner").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function Winners() {
  // board: a week number, null for overall, or "day" for the daily boards
  const [week, setWeek] = useState(1);
  const [day, setDay] = useState(1);
  const [partner, setPartner] = useState(null); // one partner club's members only, ranked among them
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  // Person ids ticked to tell they've won, for one board (changing board clears them)
  const [ticked, setTicked] = useState({ board: "", ids: [] });
  const [told, setTold] = useState(null);
  const daily = week === "day";
  useEffect(() => {
    let live = true;
    getWinners(daily ? null : week, daily ? day : null, partner)
      .then((d) => { if (live) { setData(d); setError(""); } })
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [week, day, daily, partner]);
  const club = partnerOf(partner);
  const shown = data && (data.partner || null) === partner && (daily ? data.day === day : !data.day && (data.week ?? null) === week) ? data : null;
  const boardName = `${club ? `${club.name} ` : ""}${daily ? `Day ${day} top scorer` : week ? `${W.weeks[week - 1]?.label} leaderboard` : "Overall leaderboard"}`;
  const board = `${week}:${day}:${partner}`;
  const picked = ticked.board === board ? ticked.ids : [];
  const toggle = (pid) => setTicked({ board, ids: picked.includes(pid) ? picked.filter((x) => x !== pid) : [...picked, pid] });
  const tell = async () => {
    setTold(null);
    try {
      const res = await tellWinners(picked, daily && shown?.prize ? `${boardName}: ₹${shown.prize}` : `${boardName} prize`);
      if (res) {
        setTold(res);
        setTicked({ board, ids: [] });
      }
    } catch (e) {
      setTold({ ok: false, message: e.message });
    }
  };
  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <h2>Winners to verify</h2>
        {shown && (
          <span className={`adm-pill ${shown.closed ? "adm-pill--draft" : "adm-pill--live"}`}>
            {shown.closed ? "Closed" : "Still open, closes"} {when(shown.closes_at)}
          </span>
        )}
      </div>
      <div className="waa-winners-bar">
        <div className="adm-seg" role="group" aria-label="Board">
          {[["day", "Daily"], ...W.weeks.map((w, i) => [i + 1, w.label]), [null, "Overall"]].map(([w, l]) => (
            <button key={l} type="button" className={week === w ? "on" : ""} aria-pressed={week === w} onClick={() => setWeek(w)}>{l}</button>
          ))}
        </div>
        <div className="adm-seg" role="group" aria-label="Who">
          {[[null, "Everyone"], ...PARTNERS.map((c) => [c.key, `${c.name} only`])].map(([v, l]) => (
            <button key={l} type="button" className={partner === v ? "on" : ""} aria-pressed={partner === v} onClick={() => setPartner(v)}>{l}</button>
          ))}
        </div>
        {daily && (
          <select value={day} onChange={(e) => setDay(Number(e.target.value))} aria-label="Day">
            {Array.from({ length: W.totalDays }, (_, i) => i + 1).map((n) => <option key={n} value={n}>Day {n}</option>)}
          </select>
        )}
      </div>
      {daily && (
        <p className="adm-note" style={{ marginBottom: 12 }}>
          Daily prize: ₹{shown?.prize ?? 100} to rank 1. A day's score counts only questions finished inside its {W.lateFullHours}-hour
          full-points window (plus that day's reading bonus); ties go to more first-try right answers, then whoever finished first.
        </p>
      )}
      {error && <Notice kind="bad">{error}</Notice>}
      {shown && (
        <>
          <p className="adm-note" style={{ marginBottom: 12 }}>
            Disqualified people are already left out.
            {club && ` ${club.name} only: people who picked ${club.label}, ranked among themselves. Check them against ${club.list} list before posting the daily ${club.name} toppers or awarding their perks.`}
          </p>
          {shown.rows.length === 0 ? <div className="adm-empty">No points on this board yet.</div> : (
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead><tr><th><span className="sr-only">Pick</span></th><th>Rank</th><th>Name</th><th>Email</th><th>Phone</th><th>College</th><th className="num">Points</th><th>{daily ? "Finished at" : "Days on time"}</th><th></th></tr></thead>
                <tbody>
                  {shown.rows.map((r) => (
                    <tr key={r.email}>
                      <td>
                        {r.person_id && (
                          <input type="checkbox" checked={picked.includes(r.person_id)} onChange={() => toggle(r.person_id)} aria-label={`Pick ${r.name || r.display_name}`} />
                        )}
                      </td>
                      <td>{r.rank}</td>
                      <td>{r.name || r.display_name}</td>
                      <td>{r.email}</td>
                      <td>{r.phone || <span className="adm-pill adm-pill--bad">Missing</span>}</td>
                      <td>{r.college || ""}</td>
                      <td className="num">{r.points}</td>
                      <td>{daily ? when(r.reached_at) : r.on_time_days}</td>
                      <td>
                        {r.person_id && <Link to={`/admin/winterarc/people?id=${r.person_id}`}>Open</Link>}
                        {daily && (
                          <>
                            {" · "}
                            <button type="button" className="adm-link" onClick={() => downloadWinnerCard(r, day)}>Winner card</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {shown.rows.length > 0 && (
            <div className="adm-actions">
              <button type="button" className="adm-btn adm-btn--primary" disabled={!picked.length} onClick={tell}>
                Tell {picked.length || "the ticked"} {picked.length === 1 ? "person" : "people"} they've won
              </button>
              {!shown.closed && <span className="adm-note">This board is still open. Wait until it closes and you've checked the winners.</span>}
            </div>
          )}
          {told && <Notice kind={told.ok ? "ok" : "bad"}>{told.message}</Notice>}
        </>
      )}
    </section>
  );
}

// One CSV cell: quoted, and a leading = + - @ neutralised so a spreadsheet
// never runs a typed-in name as a formula
const csvCell = (v) => {
  let t = String(v ?? "");
  if (/^[=+\-@]/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
};

function PhoneList() {
  const [partner, setPartner] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    getPhoneList(partner)
      .then((d) => { if (live) { setData(d); setError(""); } })
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [partner]);

  // the answer for the club picked now (a click on another club waits for its own)
  const shown = data && (data.partner || null) === partner ? data : null;

  const download = (onlyWithPhone) => {
    const rows = shown.rows.filter((r) => !onlyWithPhone || r.phone);
    const head = ["Name", "Phone (+91)", "Email", "College", "Heard from", "Joined", "Phone added"];
    // "98765 43210": the space keeps Excel from turning it into 9.88E+09
    const local = (p) => (p ? `${p.slice(3, 8)} ${p.slice(8)}` : "");
    const lines = [head, ...rows.map((r) => [r.name, local(r.phone), r.email, r.college, r.heard_from, when(r.created_at), when(r.phone_added_at)])];
    const csv = lines.map((l) => l.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `winterarc-phones${partner ? `-${partner}` : ""}${onlyWithPhone ? "" : "-all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <h2>Phone list (WhatsApp groups)</h2>
      </div>
      <div className="waa-winners-bar">
        <div className="adm-seg" role="group" aria-label="Who">
          {[[null, "Everyone"], ...PARTNERS.map((c) => [c.key, `${c.name} only`])].map(([v, l]) => (
            <button key={l} type="button" className={partner === v ? "on" : ""} aria-pressed={partner === v} onClick={() => setPartner(v)}>{l}</button>
          ))}
        </div>
      </div>
      {error && <Notice kind="bad">{error}</Notice>}
      {shown && (
        <>
          <p className="adm-note" style={{ marginBottom: 12 }}>
            {shown.counts.with_phone} of {shown.counts.members} members have added a number; {shown.counts.missing} haven't yet
            (they see a popup on the hub and day pages). Disqualified people are left out.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="adm-btn adm-btn--primary" disabled={!shown.counts.with_phone} onClick={() => download(true)}>
              Download numbers (CSV)
            </button>
            <button type="button" className="adm-btn" onClick={() => download(false)}>Download everyone, with or without</button>
          </div>
        </>
      )}
    </section>
  );
}

function EcpCheck() {
  // A partner club's member list (names or emails), compared here and never saved
  const [partner, setPartner] = useState(PARTNERS[0].key);
  const club = partnerOf(partner);
  const [text, setText] = useState("");
  const [res, setRes] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const check = async () => {
    const entries = text.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
    if (!entries.length) return;
    setBusy(true);
    setError("");
    try {
      setRes(await checkEcpList(entries, partner));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const mark = async (personId) => {
    if (!window.confirm(`Mark this person as a ${club.name} member?`)) return;
    try {
      await markEcp(personId, true, partner);
      await check();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <section className="adm-card">
      <div className="adm-card-head"><h2>Partner club member list check</h2></div>
      <div className="adm-seg" role="group" aria-label="Partner club" style={{ marginBottom: 12 }}>
        {PARTNERS.map((c) => (
          <button key={c.key} type="button" className={partner === c.key ? "on" : ""} aria-pressed={partner === c.key} onClick={() => { setPartner(c.key); setRes(null); }}>{c.name}</button>
        ))}
      </div>
      <p className="adm-note" style={{ marginBottom: 12 }}>
        Paste {club.list} member list: one email or full name per line. It's only compared here, never saved. Emails match by inbox
        (dots and +tags in Gmail don't matter); names must match exactly, ignoring case.
      </p>
      <textarea className="adm-input" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={"asha@example.com\nVikram Shah"} aria-label={`${club.name} member list`} style={{ width: "100%", fontFamily: "inherit" }} />
      <div className="adm-actions">
        <button type="button" className="adm-btn adm-btn--primary" onClick={check} disabled={busy}>{busy ? "Checking…" : "Check the list"}</button>
      </div>
      {error && <Notice kind="bad">{error}</Notice>}
      {res && (
        <>
          <div className="adm-stats">
            <div className="adm-stat"><b>{res.counts.ecp_signups}</b><span>Picked {club.label}</span></div>
            <div className="adm-stat"><b>{res.counts.on_list}</b><span>Of them on the list</span></div>
            <div className="adm-stat"><b>{res.counts.not_on_list}</b><span>Not on the list</span></div>
            <div className="adm-stat"><b>{res.counts.listed_other}</b><span>On the list, picked something else</span></div>
          </div>
          {res.listed_other.length > 0 && (
            <>
              <h3>On {club.list} list but didn't pick {club.label}</h3>
              <div className="adm-table-scroll">
                <table className="adm-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Picked</th><th></th></tr></thead>
                  <tbody>
                    {res.listed_other.map((r) => (
                      <tr key={r.id}>
                        <td><Link to={`/admin/winterarc/people?id=${r.id}`}>{r.name || "(no name)"}</Link></td>
                        <td>{r.email}</td>
                        <td>{r.heard_from || "(not answered)"}</td>
                        <td><button type="button" className="adm-btn" onClick={() => mark(r.id)}>Mark as {club.name}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <h3>Everyone who picked {club.label} ({res.ecp_signups.length})</h3>
          {res.ecp_signups.length ? (
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead><tr><th>Name</th><th>Email</th><th>College</th><th>On {club.list} list</th></tr></thead>
                <tbody>
                  {res.ecp_signups.map((r) => (
                    <tr key={r.id}>
                      <td><Link to={`/admin/winterarc/people?id=${r.id}`}>{r.name || "(no name)"}</Link></td>
                      <td>{r.email}</td>
                      <td>{r.college || ""}</td>
                      <td>{r.on_list ? "Yes" : <span className="adm-pill adm-pill--bad">No</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="adm-empty">Nobody has picked {club.label} yet.</div>}
          {res.not_found.length > 0 && (
            <p className="adm-note" style={{ marginTop: 12 }}>
              {res.not_found.length} list {res.not_found.length === 1 ? "entry matches" : "entries match"} nobody on WinterArc yet: {res.not_found.slice(0, 20).join(", ")}{res.not_found.length > 20 ? "…" : ""}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default function AdminWinterArcPeople() {
  const [params, setParams] = useSearchParams();
  const id = params.get("id");
  const [q, setQ] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const search = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setResults((await searchPeople(q)).people);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <WinterArcAdminShell
      title="People and winners"
      lede="Find someone by name, email, college or referral code. Every change is kept with your email and a reason; nothing is deleted."
    >
      <section className="adm-card">
        <form className="waa-search" onSubmit={search} role="search">
          <input className="adm-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email, college or code" aria-label="Search people" />
          <button type="submit" className="adm-btn adm-btn--primary">Search</button>
        </form>
        {error && <div style={{ marginTop: 12 }}><Notice kind="bad">{error}</Notice></div>}
        {results && (
          results.length === 0 ? <div className="adm-empty" style={{ marginTop: 14 }}>Nobody found.</div> : (
            <div className="waa-results">
              {results.map((r) => (
                <button key={r.id} type="button" className={`waa-result${r.id === id ? " is-on" : ""}`} onClick={() => setParams({ id: r.id })}>
                  <strong>{r.name || "(no name)"}{r.disqualified_at ? <span className="adm-pill adm-pill--bad" style={{ marginLeft: 6 }}>Disqualified</span> : null}</strong>
                  <small>{r.email} · {r.college || "No college"} · {r.referral_code}</small>
                </button>
              ))}
            </div>
          )
        )}
      </section>

      {id && <Person key={id} id={id} />}
      <Winners />
      <PhoneList />
      <EcpCheck />
    </WinterArcAdminShell>
  );
}
