// Admin: Inbox. Every Contact-us message and every feedback form in one list.
// Open one to read it in full, see who sent it (their FinEd account and
// WinterArc sign-up), reply by email / call / WhatsApp, mark it (new,
// replied, done, spam) and keep a private note. Several can be marked at
// once from the list. Filters, search and the open message live in the URL,
// so Back works.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getInbox, getSender, updateInbox } from "./adminInboxApi";
import { when } from "./winterarcAdminApi";
import { Loading, Notice } from "./WinterArcAdminShell";
import "./admin-ui.css";
import "./admin-inbox.css";

const STATUSES = [
  ["new", "New"],
  ["replied", "Replied"],
  ["done", "Done"],
  ["spam", "Spam"],
];
const STATUS = Object.fromEntries(STATUSES);
const PILL = { new: "adm-pill--warn", replied: "adm-pill--ok", done: "adm-pill--live", spam: "adm-pill--bad" };
const KIND = { contact: "Contact message", feedback: "Feedback form" };
const FILTERS = [...STATUSES, ["all", "All"]];

const key = (i) => `${i.kind}:${i.id}`;
const day = (iso) =>
  iso ? new Date(iso.length === 10 ? `${iso}T12:00:00+05:30` : iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "";
const firstName = (name) => (name || "").trim().split(/\s+/)[0] || "there";
// "+919876543210" -> "98765 43210"
const showPhone = (p) => (p && p.length === 13 ? `${p.slice(3, 8)} ${p.slice(8)}` : p || "");

function replyText(item) {
  const said = item.kind === "contact" ? item.text : item.answers.map((a) => `${a.q}: ${a.a}`).join("\n");
  const quoted = (said || "").split("\n").map((l) => `> ${l}`).join("\n");
  return {
    subject: item.kind === "contact" ? "Re: your message to FinEd" : "Thanks for your feedback on FinEd",
    body: `Hi ${firstName(item.name)},\n\n\n\nThe FinEd team\n\n---\nYou wrote on ${day(item.at)}:\n${quoted}`,
  };
}

function ContactButtons({ item, sender }) {
  const [copied, setCopied] = useState(false);
  if (!item.email) return <span className="adm-pill adm-pill--bad">No email given</span>;
  const { subject, body } = replyText(item);
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(item.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const mailto = `mailto:${item.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const phone = sender?.winterarc?.phone;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: the address is on screen anyway */
    }
  };
  return (
    <div className="adm-actions">
      <a className="adm-btn adm-btn--primary" href={gmail} target="_blank" rel="noreferrer">Reply in Gmail</a>
      <a className="adm-btn" href={mailto}>Reply in mail app</a>
      <button type="button" className="adm-btn" onClick={copy}>{copied ? "Copied" : "Copy email"}</button>
      {phone && <a className="adm-btn" href={`tel:${phone}`}>Call {showPhone(phone)}</a>}
      {phone && <a className="adm-btn" href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>}
    </div>
  );
}

function Sender({ sender }) {
  if (!sender) return <Loading />;
  if (sender.error) return <p className="adm-empty">Couldn't look them up: {sender.error}</p>;
  const a = sender.account;
  const w = sender.winterarc;
  return (
    <>
      {a ? (
        <dl className="inbox-facts">
          <dt>FinEd account</dt><dd>{a.full_name || a.username || "Yes"}{a.username && a.full_name ? ` (@${a.username})` : ""}</dd>
          <dt>Joined</dt><dd>{day(a.joined) || "–"}</dd>
          <dt>Last active</dt><dd>{day(a.last_active) || "–"}</dd>
          <dt>Learning now</dt><dd>{a.learning_now || "Nothing"}</dd>
          <dt>Certificates</dt><dd>{a.certificates}</dd>
          <dt>Streak · FinStars</dt><dd>{a.streak} days · {a.fin_stars}</dd>
        </dl>
      ) : <p className="adm-note">No FinEd account with this email.</p>}
      {w ? (
        <dl className="inbox-facts">
          <dt>WinterArc</dt>
          <dd>
            Joined {day(w.joined)}{w.college ? ` · ${w.college}` : ""}
            {w.disqualified && <> <span className="adm-pill adm-pill--bad">Disqualified</span></>}
            {" · "}<Link to={`/admin/winterarc/people?id=${w.id}`}>Open in People</Link>
          </dd>
          <dt>Phone</dt><dd>{w.phone ? showPhone(w.phone) : "Not given"}</dd>
        </dl>
      ) : <p className="adm-note" style={{ marginTop: 8 }}>Not on WinterArc.</p>}
    </>
  );
}

function Detail({ item, ready, others, onChanged, onOpen, nextKey }) {
  // Detail is keyed by the open message, so this starts fresh for each one
  const [sender, setSender] = useState(() => (item.email ? null : { account: null, winterarc: null }));
  const [note, setNote] = useState(item.note);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!item.email) return undefined;
    let live = true;
    getSender(item.email).then((d) => live && setSender(d)).catch((e) => live && setSender({ error: e.message }));
    return () => {
      live = false;
    };
  }, [item.email]);

  const save = async (change, goNext) => {
    setBusy(true);
    setNotice(null);
    try {
      await updateInbox([item], change);
      await onChanged();
      if (goNext && nextKey) onOpen(nextKey);
      else setNotice({ ok: true, message: change.note !== undefined ? "Note saved." : `Marked ${STATUS[change.status].toLowerCase()}.` });
    } catch (e) {
      setNotice({ ok: false, message: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="adm-card inbox-top" aria-label="From">
        <div>
          <h2>{item.name || "(no name)"}</h2>
          <div className="adm-note">
            {item.email || "no email"} · {KIND[item.kind]} · {when(item.at)}{" "}
            <span className={`adm-pill ${PILL[item.status]}`}>{STATUS[item.status]}</span>
          </div>
        </div>
        <ContactButtons item={item} sender={sender} />
      </section>

      <div className="inbox-cols">
        <div className="inbox-col">
          <section className="adm-card" aria-label="Message">
            <div className="adm-card-head"><h2>{item.kind === "contact" ? "Their message" : "Their answers"}</h2></div>
            {item.kind === "contact" ? (
              <p className="inbox-text">{item.text || <em>(empty)</em>}</p>
            ) : (
              <dl className="inbox-answers">
                {item.answers.map((a) => (
                  <div key={a.q}><dt>{a.q}</dt><dd>{a.a}</dd></div>
                ))}
              </dl>
            )}
          </section>

          <section className="adm-card" aria-label="Mark">
            <div className="adm-card-head"><h2>Mark it</h2></div>
            {!ready && <Notice kind="warn">Messages can't be marked until migration 023 (admin inbox) has been run on this database.</Notice>}
            <div className="adm-seg" role="group" aria-label="Status">
              {STATUSES.map(([k, l]) => (
                <button key={k} type="button" className={item.status === k ? "on" : ""} aria-pressed={item.status === k} disabled={busy || !ready} onClick={() => save({ status: k }, false)}>{l}</button>
              ))}
            </div>
            {nextKey && (
              <div className="adm-actions" style={{ marginTop: 8 }}>
                <button type="button" className="adm-btn adm-btn--sm" disabled={busy || !ready} onClick={() => save({ status: "replied" }, true)}>Replied, next</button>
                <button type="button" className="adm-btn adm-btn--sm" disabled={busy || !ready} onClick={() => save({ status: "done" }, true)}>Done, next</button>
              </div>
            )}
            <textarea
              className="adm-input inbox-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Private note for the team: what you replied, what's pending, who's handling it…"
              aria-label="Team note"
              maxLength={4000}
            />
            <div className="adm-actions">
              <button type="button" className="adm-btn" disabled={busy || !ready || note === item.note} onClick={() => save({ note }, false)}>Save note</button>
              {item.updated_by && <span className="adm-note">Last changed by {item.updated_by}, {when(item.updated_at)}</span>}
            </div>
            {notice && <div style={{ marginTop: 10 }}><Notice kind={notice.ok ? "ok" : "bad"}>{notice.message}</Notice></div>}
          </section>
        </div>

        <div className="inbox-col">
          <section className="adm-card" aria-label="Who is this">
            <div className="adm-card-head"><h2>Who is this</h2></div>
            <Sender sender={sender} />
          </section>

          {others.length > 0 && (
            <section className="adm-card" aria-label="Other messages from them">
              <div className="adm-card-head"><h2>Also from them ({others.length})</h2></div>
              <ul className="inbox-others">
                {others.map((o) => (
                  <li key={key(o)}>
                    <button type="button" className="adm-link" onClick={() => onOpen(key(o))}>{KIND[o.kind]} · {when(o.at)}</button>{" "}
                    <span className={`adm-pill ${PILL[o.status]}`}>{STATUS[o.status]}</span>
                    {o.text && <p>{o.text}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

export default function AdminInbox() {
  const [params, setParams] = useSearchParams();
  const open = params.get("open");
  const filter = params.get("show") || "new";
  const kind = params.get("kind") || "";
  const q = params.get("q") || "";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => getInbox().then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);

  const set = (change) => {
    const next = new URLSearchParams(params);
    Object.entries(change).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: !("open" in change) });
    if (!("open" in change)) setPicked(new Set());
  };

  const inKind = useMemo(() => (data ? data.items.filter((i) => !kind || i.kind === kind) : []), [data, kind]);
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return inKind.filter((i) => (filter === "all" || i.status === filter)
      && (!term || [i.name, i.email, i.text, i.note, ...i.answers.map((a) => a.a)].some((v) => (v || "").toLowerCase().includes(term))));
  }, [inKind, filter, q]);
  const counts = useMemo(() => {
    const out = { all: inKind.length };
    for (const [k] of STATUSES) out[k] = inKind.filter((i) => i.status === k).length;
    return out;
  }, [inKind]);

  const item = data?.items.find((i) => key(i) === open);
  const at = rows.findIndex((i) => key(i) === open);
  const nextKey = at >= 0 && at + 1 < rows.length ? key(rows[at + 1]) : null;
  const others = item && item.email ? data.items.filter((i) => i.email === item.email && key(i) !== open) : [];

  const goTo = (k) => {
    set({ open: k });
    window.scrollTo({ top: 0 });
  };

  const togglePick = (k) => setPicked((s) => {
    const n = new Set(s);
    n.has(k) ? n.delete(k) : n.add(k);
    return n;
  });
  const allPicked = rows.length > 0 && rows.every((r) => picked.has(key(r)));
  const pickAll = () => setPicked(allPicked ? new Set() : new Set(rows.map(key)));

  const markPicked = async (status) => {
    const items = rows.filter((r) => picked.has(key(r)));
    if (!items.length) return;
    if (items.length > 20 && !window.confirm(`Mark ${items.length} messages as ${STATUS[status].toLowerCase()}?`)) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await updateInbox(items, { status });
      setNotice({ ok: true, message: `Marked ${res.updated} as ${STATUS[status].toLowerCase()}.` });
      setPicked(new Set());
      await load();
    } catch (e) {
      setNotice({ ok: false, message: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1>Inbox</h1>
            <p className="adm-lede">
              Every Contact-us message and feedback form in one place. Open one to read it, see who sent it, reply, and
              mark it. Notes are only for the team.
            </p>
          </div>
        </header>

        {error && <Notice kind="bad">{error}</Notice>}
        {data?.failed?.length > 0 && <Notice kind="warn">Couldn't load {data.failed.join(" or ")}.</Notice>}

        {open ? (
          <>
            <div className="inbox-nav">
              <button type="button" className="adm-btn" onClick={() => set({ open: "" })}>← Back to the list</button>
              {at >= 0 && <span className="adm-note">{at + 1} of {rows.length} in “{(FILTERS.find((f) => f[0] === filter) || FILTERS[0])[1]}”</span>}
              {nextKey && <button type="button" className="adm-btn" onClick={() => goTo(nextKey)}>Skip to next →</button>}
            </div>
            {!data ? <Loading /> : item ? (
              <Detail key={open} item={item} ready={data.ready} others={others} onChanged={load} onOpen={goTo} nextKey={nextKey} />
            ) : <Notice kind="bad">That message isn't here any more.</Notice>}
          </>
        ) : (
          <section className="adm-card">
            <div className="inbox-bar">
              <div className="adm-seg" role="group" aria-label="Show">
                {FILTERS.map(([k, l]) => (
                  <button key={k} type="button" className={filter === k ? "on" : ""} aria-pressed={filter === k} onClick={() => set({ show: k === "new" ? "" : k })}>
                    {l}<span className="adm-count">{counts[k] ?? 0}</span>
                  </button>
                ))}
              </div>
              <select value={kind} onChange={(e) => set({ kind: e.target.value })} aria-label="Kind">
                <option value="">Messages and feedback</option>
                <option value="contact">Contact messages only{data ? ` (${data.counts.contact})` : ""}</option>
                <option value="feedback">Feedback forms only{data ? ` (${data.counts.feedback})` : ""}</option>
              </select>
              <input className="adm-input inbox-search" value={q} onChange={(e) => set({ q: e.target.value })} placeholder="Search name, email, message, note" aria-label="Search" />
            </div>

            {data && !data.ready && <div style={{ marginBottom: 10 }}><Notice kind="warn">Run migration 023 (admin inbox) on this database to mark messages. Until then everything shows as New.</Notice></div>}

            {picked.size > 0 && (
              <div className="inbox-bulk">
                <span><b>{picked.size}</b> picked. Mark as</span>
                {STATUSES.map(([k, l]) => (
                  <button key={k} type="button" className="adm-btn adm-btn--sm" disabled={busy || !data?.ready} onClick={() => markPicked(k)}>{l}</button>
                ))}
                <button type="button" className="adm-link" onClick={() => setPicked(new Set())}>Clear</button>
              </div>
            )}
            {notice && <div style={{ marginBottom: 10 }}><Notice kind={notice.ok ? "ok" : "bad"}>{notice.message}</Notice></div>}

            {!data ? <Loading /> : rows.length === 0 ? (
              <div className="adm-empty">{filter === "new" && !q ? "Nothing new. All caught up." : "Nothing here."}</div>
            ) : (
              <div className="adm-table-scroll">
                <table className="adm-table inbox-table">
                  <thead>
                    <tr>
                      <th className="inbox-pick"><input type="checkbox" checked={allPicked} onChange={pickAll} aria-label="Pick every message shown" /></th>
                      <th>From</th><th>Message</th><th>Received</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const k = key(r);
                      return (
                        <tr key={k} onClick={() => goTo(k)} className={r.status === "new" ? "is-new" : ""}>
                          <td className="inbox-pick" onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" checked={picked.has(k)} onChange={() => togglePick(k)} aria-label={`Pick the message from ${r.name || r.email}`} />
                          </td>
                          <td>
                            <button type="button" className="adm-link inbox-name" onClick={(e) => { e.stopPropagation(); goTo(k); }}>{r.name || "(no name)"}</button>
                            <small className="inbox-sub">{r.email || "no email"}{r.from_same_email > 1 ? ` · wrote ${r.from_same_email} times` : ""}</small>
                          </td>
                          <td className="inbox-msg">
                            <span className="inbox-kind">{r.kind === "contact" ? "Contact" : `Feedback${r.rating ? ` · ${r.rating}/5` : ""}`}</span>
                            {r.text ? <span className="inbox-clamp">{r.text}</span> : <em className="inbox-sub">{r.kind === "feedback" ? "Ratings only, no comment" : "(empty)"}</em>}
                          </td>
                          <td className="inbox-nowrap">{when(r.at)}</td>
                          <td>
                            <span className={`adm-pill ${PILL[r.status]}`}>{STATUS[r.status]}</span>
                            {r.note && <small className="inbox-sub" title={r.note}>Has a note</small>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
