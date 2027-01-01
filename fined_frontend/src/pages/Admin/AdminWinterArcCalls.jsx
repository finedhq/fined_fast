// Admin: WinterArc call list. Every member in one list (no searching), with
// who has dropped off, so the team can call them one by one: open a person,
// call, note what they said (and grant points or a reset if needed), then
// "Save and next". Calls are kept with who logged them; nothing is edited.
// Filters, search and the open person live in the URL, so Back works.
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PARTNERS, partnerOf } from "../WinterArc/winterarcConfig";
import { readMessaged, setMessaged } from "./certMessaged";
import { getCallList, getCalls, logCall, when } from "./winterarcAdminApi";
import { Person } from "./AdminWinterArcPeople";
import WinterArcAdminShell, { Loading, Notice } from "./WinterArcAdminShell";

const OUTCOMES = [
  ["talked", "Talked"],
  ["no_answer", "No answer"],
  ["call_back", "Call back later"],
  ["wrong_number", "Wrong number"],
  ["not_interested", "Not interested"],
];
const OUTCOME = Object.fromEntries(OUTCOMES);
// No answer / call back: still to call. The rest: done.
const PILL = { talked: "adm-pill--live", no_answer: "adm-pill--warn", call_back: "adm-pill--warn", wrong_number: "adm-pill--bad", not_interested: "" };

const FILTERS = [
  ["to_call", "To call", (r) => r.dropped && !r.contacted],
  ["dropped", "Dropped off", (r) => r.dropped],
  ["not_contacted", "Not contacted", (r) => !r.disqualified && !r.contacted],
  ["contacted", "Contacted", (r) => r.contacted],
  // Enough days for the certificate, but hasn't asked for it or unlocked it
  ["certificate", "Certificate not bought", (r) => r.certificate === "ready"],
  ["all", "Everyone", () => true],
];

// Inside the certificate tab: who has been ticked as messaged
const MESSAGED = [
  ["", "All", () => true],
  ["no", "Not messaged", (at) => !at],
  ["yes", "Messaged", (at) => Boolean(at)],
];

// "+919876543210" -> "98765 43210"
const showPhone = (p) => (p && p.length === 13 ? `${p.slice(3, 8)} ${p.slice(8)}` : p || "");

// Opens WhatsApp with the certificate message filled in; nothing is sent until
// the team presses send there
function CertificateMessage({ row, className = "" }) {
  if (!row.phone) return null;
  const first = (row.name || "").trim().split(/\s+/)[0];
  const text = [
    `Hi${first ? ` ${first}` : ""}! 🎉 You've finished ${row.days_done} of the 30 WinterArc days. Don't let that effort go to waste: get your WinterArc 2026 certificate and add it to your resume and LinkedIn.`,
    "It shows you have a strong understanding of personal finance and investing basics. It's also verifiable, so a recruiter can scan the QR code and see it's real.",
    `Get it for ₹${row.certificate_price} here: https://myfined.com/fincoins#certificate\nLog in with your WinterArc email and tap "Get it for ₹${row.certificate_price}". We'll then send you the payment QR.`,
    "Team FinEd",
  ].join("\n\n");
  return (
    <a
      className={`adm-btn ${className}`}
      href={`https://wa.me/${row.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => e.stopPropagation()}
    >
      WhatsApp
    </a>
  );
}

// Ticked by hand, since opening WhatsApp doesn't mean it was sent
function MessagedTick({ row, at, onMark }) {
  return (
    <label className="waa-msgd" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={Boolean(at)} onChange={(e) => onMark(row.id, e.target.checked)} aria-label={`Messaged ${row.name || row.email}`} />
      <span>{at ? "Messaged" : "Not messaged"}{at && <small className="waa-sub">{when(at)}</small>}</span>
    </label>
  );
}

function CallLog({ id, ready, onSaved, nextId }) {
  const [calls, setCalls] = useState(null);
  const [outcome, setOutcome] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => getCalls(id).then((d) => setCalls(d.calls)).catch((e) => setNotice({ ok: false, message: e.message })), [id]);
  useEffect(() => {
    load();
  }, [load]);

  const save = async (goNext) => {
    if (!outcome) {
      setNotice({ ok: false, message: "Pick how the call went first." });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await logCall(id, outcome, note.trim());
      setOutcome("");
      setNote("");
      if (goNext) {
        onSaved(true);
      } else {
        setNotice({ ok: true, message: "Call saved." });
        await load();
        onSaved(false);
      }
    } catch (e) {
      setNotice({ ok: false, message: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="adm-card waa-calllog" aria-label="Call log">
      <div className="adm-card-head"><h2>Log this call</h2></div>
      {!ready && <Notice kind="warn">Calls can't be saved until migration 022 (winterarc_calls) has been run on this database.</Notice>}
      <div className="adm-seg" role="group" aria-label="How did the call go?">
        {OUTCOMES.map(([k, l]) => (
          <button key={k} type="button" className={outcome === k ? "on" : ""} aria-pressed={outcome === k} onClick={() => setOutcome(k)}>{l}</button>
        ))}
      </div>
      <textarea
        className="adm-input waa-calllog-note"
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="What did they say? Why did they stop, what would bring them back, anything you promised…"
        aria-label="Call notes"
        maxLength={2000}
      />
      <div className="adm-actions">
        <button type="button" className="adm-btn adm-btn--primary" disabled={busy || !ready} onClick={() => save(Boolean(nextId))}>
          {nextId ? "Save and next" : "Save"}
        </button>
        {nextId && <button type="button" className="adm-btn" disabled={busy || !ready} onClick={() => save(false)}>Save and stay</button>}
      </div>
      {notice && <div style={{ marginTop: 10 }}><Notice kind={notice.ok ? "ok" : "bad"}>{notice.message}</Notice></div>}

      <h3>Earlier calls{calls ? ` (${calls.length})` : ""}</h3>
      {calls === null ? <Loading /> : calls.length === 0 ? <p className="adm-note">Nobody has called them yet.</p> : (
        <ul className="waa-calls">
          {calls.map((c) => (
            <li key={c.id}>
              <div>
                <span className={`adm-pill ${PILL[c.outcome] || ""}`}>{OUTCOME[c.outcome] || c.outcome}</span>
                <span className="waa-sub"> {when(c.created_at)} · {c.created_by}</span>
              </div>
              {c.note && <p>{c.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AdminWinterArcCalls() {
  const [params, setParams] = useSearchParams();
  const id = params.get("id");
  const filter = params.get("show") || "to_call";
  const club = params.get("club") || "";
  const q = params.get("q") || "";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [messaged, setMessagedState] = useState(readMessaged);
  const msg = params.get("msg") || "";

  const load = useCallback(() => getCallList().then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);

  const set = (change) => {
    const next = new URLSearchParams(params);
    Object.entries(change).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    // opening or closing a person is a step Back can undo; filters just replace
    setParams(next, { replace: !("id" in change) });
  };

  const mark = (pid, on) => {
    const next = setMessaged(pid, on);
    if (next) setMessagedState(next);
    setError(next ? "" : "This browser wouldn't save the tick. Check that it isn't in private mode or out of storage.");
  };

  const rows = useMemo(() => {
    if (!data) return [];
    const test = (FILTERS.find((f) => f[0] === filter) || FILTERS[0])[2];
    const term = q.trim().toLowerCase();
    const byMessage = filter === "certificate" ? (MESSAGED.find((m) => m[0] === msg) || MESSAGED[0])[2] : () => true;
    return data.rows.filter((r) => test(r) && (byMessage(messaged[r.id]) || r.id === id) // the open person stays, so "next" works after a tick
      && (!club || r.heard_from === club)
      && (!term || [r.name, r.email, r.phone, r.college].some((v) => (v || "").toLowerCase().includes(term))));
  }, [data, filter, club, q, msg, id, messaged]);

  const counts = useMemo(() => {
    const out = {};
    for (const [k, , test] of FILTERS) out[k] = data ? data.rows.filter((r) => test(r) && (!club || r.heard_from === club)).length : 0;
    return out;
  }, [data, club]);

  const messagedCount = (test) => (data ? data.rows.filter((r) => r.certificate === "ready" && test(messaged[r.id]) && (!club || r.heard_from === club)).length : 0);

  const at = rows.findIndex((r) => r.id === id);
  const nextId = at >= 0 && at + 1 < rows.length ? rows[at + 1].id : null;
  const row = data?.rows.find((r) => r.id === id);

  const open = (pid) => {
    set({ id: pid });
    window.scrollTo({ top: 0 });
  };

  const saved = (goNext) => {
    if (goNext && nextId) open(nextId);
    load();
  };

  return (
    <WinterArcAdminShell
      title="Call list"
      lede={`Everyone on WinterArc in one list. "Dropped off" means no day finished in the last ${data?.drop_hours ?? 48} hours (or none at all) with at least one open day missed. Open someone, call them, note what they said, then Save and next.`}
    >
      {error && <Notice kind="bad">{error}</Notice>}

      {id ? (
        <>
          <div className="waa-call-nav">
            <button type="button" className="adm-btn" onClick={() => set({ id: "" })}>← Back to the list</button>
            {at >= 0 && <span className="adm-note">{at + 1} of {rows.length} in “{(FILTERS.find((f) => f[0] === filter) || FILTERS[0])[1]}”</span>}
            {nextId && <button type="button" className="adm-btn" onClick={() => open(nextId)}>Skip to next →</button>}
          </div>
          {row && (
            <section className="adm-card waa-call-top" aria-label="Call">
              <div>
                <h2>{row.name || "(no name)"}</h2>
                <div className="waa-person-meta">
                  {row.college || "No college"} · {row.days_done}/{row.days_open} days done ·{" "}
                  {row.last_done_at ? `last finished a day ${when(row.last_done_at)}` : "never finished a day"}
                  {row.missed.length ? ` · missed Day ${row.missed.join(", ")}` : ""}
                </div>
              </div>
              {row.phone ? (
                <div className="adm-actions">
                  {row.certificate === "ready" && <MessagedTick row={row} at={messaged[row.id]} onMark={mark} />}
                  {row.certificate === "ready" && <CertificateMessage row={row} className="waa-call-btn" />}
                  <a className="adm-btn adm-btn--primary waa-call-btn" href={`tel:${row.phone}`}>Call {showPhone(row.phone)}</a>
                </div>
              ) : <span className="adm-pill adm-pill--bad">No phone number</span>}
            </section>
          )}
          <CallLog key={id} id={id} ready={data ? data.calls_ready : true} onSaved={saved} nextId={nextId} />
          <Person key={`p-${id}`} id={id} onChanged={load} />
        </>
      ) : (
        <section className="adm-card">
          {data && (
            <div className="adm-stats" style={{ marginBottom: 14 }}>
              <div className="adm-stat"><b>{data.counts.members}</b><span>Members</span></div>
              <div className="adm-stat adm-stat--warn"><b>{data.counts.dropped}</b><span>Dropped off</span></div>
              <div className="adm-stat"><b>{data.counts.to_call}</b><span>Still to call</span></div>
              <div className="adm-stat"><b>{data.counts.contacted}</b><span>Contacted</span></div>
            </div>
          )}
          <div className="waa-winners-bar">
            <div className="adm-seg" role="group" aria-label="Show">
              {FILTERS.map(([k, l]) => (
                <button key={k} type="button" className={filter === k ? "on" : ""} aria-pressed={filter === k} onClick={() => set({ show: k === "to_call" ? "" : k })}>
                  {l}<span className="adm-count">{counts[k]}</span>
                </button>
              ))}
            </div>
            <select value={club} onChange={(e) => set({ club: e.target.value })} aria-label="Partner club">
              <option value="">Everyone</option>
              {PARTNERS.map((c) => <option key={c.key} value={c.key}>{c.name} only</option>)}
            </select>
            <input className="adm-input waa-call-search" value={q} onChange={(e) => set({ q: e.target.value })} placeholder="Filter by name, email, phone, college" aria-label="Filter the list" />
          </div>

          {filter === "certificate" && data && (
            data.certificates_ready === false
              ? <Notice kind="bad">Couldn't check who already has the certificate, so nobody is shown. Refresh in a minute.</Notice>
              : (
                <>
                  <p className="adm-note" style={{ margin: "0 0 12px" }}>Finished {data.certificate_min_days ?? 18} or more days and hasn't asked for the certificate or unlocked it with FinCoins. WhatsApp opens with the message ready, showing their price. Tick them once you've sent it. Ticks are saved in this browser only.</p>
                  <div className="adm-seg" role="group" aria-label="Messaged or not" style={{ margin: "0 0 12px" }}>
                    {MESSAGED.map(([k, l, test]) => (
                      <button key={l} type="button" className={msg === k ? "on" : ""} aria-pressed={msg === k} onClick={() => set({ msg: k })}>
                        {l}<span className="adm-count">{messagedCount(test)}</span>
                      </button>
                    ))}
                  </div>
                </>
              )
          )}

          {!data ? <Loading /> : rows.length === 0 ? <div className="adm-empty">Nobody here.</div> : (
            <div className="adm-table-scroll">
              <table className="adm-table waa-call-table">
                <thead>
                  <tr>
                    <th>Name</th><th>Phone</th><th>Days done</th><th>Last finished a day</th><th className="num">Missed</th><th className="num">Points</th><th>Called</th>{filter === "certificate" && <><th>Message</th><th>Messaged</th></>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const p = partnerOf(r.heard_from);
                    return (
                      <tr key={r.id} onClick={() => open(r.id)} className={r.disqualified ? "is-dq" : ""}>
                        <td>
                          <button type="button" className="adm-link waa-call-name" onClick={(e) => { e.stopPropagation(); open(r.id); }}>{r.name || "(no name)"}</button>
                          <small className="waa-sub">{r.college || r.email}{p ? ` · ${p.name}` : ""}</small>
                          {r.disqualified && <span className="adm-pill adm-pill--bad">Disqualified</span>}
                        </td>
                        <td className="waa-nowrap">{r.phone ? showPhone(r.phone) : <span className="adm-pill adm-pill--bad">Missing</span>}</td>
                        <td>{r.days_done}/{r.days_open}</td>
                        <td className="waa-nowrap">{r.last_done_at ? when(r.last_done_at) : <span className="waa-sub">{r.last_active_at ? "tried, never finished" : "never started"}</span>}</td>
                        <td className="num">{r.missed.length}</td>
                        <td className="num">{r.points}</td>
                        <td>
                          {r.call ? (
                            <>
                              <span className={`adm-pill ${PILL[r.call.outcome] || ""}`}>{OUTCOME[r.call.outcome] || r.call.outcome}</span>
                              <small className="waa-sub">{when(r.call.at)}{r.calls > 1 ? ` · ${r.calls} calls` : ""}</small>
                            </>
                          ) : <span className="waa-sub">Not yet</span>}
                        </td>
                        {filter === "certificate" && (
                          <>
                            <td className="waa-nowrap">
                              <CertificateMessage row={r} />
                              <small className="waa-sub">₹{r.certificate_price}</small>
                            </td>
                            <td className="waa-nowrap" onClick={(e) => e.stopPropagation()}>
                              <MessagedTick row={r} at={messaged[r.id]} onMark={mark} />
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </WinterArcAdminShell>
  );
}
