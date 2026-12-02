// Admin: WinterArc prizes. Everyone told they've won (from "People and
// winners"), whether they've left a phone number, and the follow-up: call
// them, take payment details on the call, then mark contacted and paid.
// No bank or UPI details are stored on the site.
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRewards, rewardStep, when } from "./winterarcAdminApi";
import WinterArcAdminShell, { Loading, Notice } from "./WinterArcAdminShell";

const STATUS = {
  waiting: ["", "No number yet"],
  to_call: ["live", "To call"],
  contacted: ["ok", "Contacted"],
  paid: ["draft", "Paid"],
};
const FILTERS = [["all", "All"], ["to_call", "To call"], ["waiting", "No number yet"], ["contacted", "Contacted"], ["paid", "Paid"]];

export default function AdminWinterArcRewards() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [filter, setFilter] = useState("to_call");

  const load = useCallback(() => getRewards().then(setData).catch((e) => setError(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);

  const step = async (r, s) => {
    const ask = {
      contacted: `Mark ${r.name || r.email} as contacted?`,
      paid: `Mark "${r.prize}" as paid to ${r.name || r.email}?`,
      undo: "Undo the last step for this prize?",
      forget_phone: "Delete their phone number? Do this once nothing more is needed for this prize.",
    }[s];
    if (!window.confirm(ask)) return;
    setNotice(null);
    try {
      await rewardStep(r.id, s);
      await load();
    } catch (e) {
      setNotice(e.message);
    }
  };

  const shell = (body) => (
    <WinterArcAdminShell
      title="Prizes"
      lede={
        <>
          Tell winners from <Link to="/admin/winterarc/people">People and winners</Link>. They get a FinEd notification (emails
          are paused). If their phone number is already on file they're ready to call straight away; otherwise they leave one.
          Call them, take their payment details on the call (never on the site), and mark each step here.
        </>
      }
    >
      {body}
    </WinterArcAdminShell>
  );

  if (error) return shell(<Notice kind="bad">{error}</Notice>);
  if (!data) return shell(<Loading />);
  const c = data.counts || {};
  const rows = data.rewards.filter((r) => filter === "all" || r.status === filter);

  return shell(
    <>
      <div className="adm-stats">
        <div className={`adm-stat${c.to_call ? " adm-stat--warn" : ""}`}><b>{c.to_call || 0}</b><span>To call</span></div>
        <div className="adm-stat"><b>{c.waiting || 0}</b><span>No number yet</span></div>
        <div className="adm-stat"><b>{c.contacted || 0}</b><span>Contacted, not paid</span></div>
        <div className="adm-stat"><b>{c.paid || 0}</b><span>Paid</span></div>
      </div>
      {notice && <Notice kind="bad">{notice}</Notice>}
      <section className="adm-card">
        <div className="adm-seg" role="group" aria-label="Show" style={{ marginBottom: 12 }}>
          {FILTERS.map(([v, l]) => (
            <button key={v} type="button" className={filter === v ? "on" : ""} aria-pressed={filter === v} onClick={() => setFilter(v)}>{l}</button>
          ))}
        </div>
        <p className="adm-note" style={{ marginBottom: 12 }}>
          When you call, say you're from FinEd and mention the prize. Never ask for an OTP, UPI PIN or card number.
        </p>
        {rows.length === 0 ? <div className="adm-empty">Nothing here.</div> : (
          <div className="adm-table-scroll">
            <table className="adm-table">
              <thead><tr><th>Person</th><th>Prize</th><th>Told</th><th>Phone</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const [kind, label] = STATUS[r.status];
                  return (
                    <tr key={r.id}>
                      <td>
                        {r.person_id ? <Link to={`/admin/winterarc/people?id=${r.person_id}`}>{r.name || r.email}</Link> : r.name || r.email}
                        <div className="waa-sub">{r.email}{r.college ? ` · ${r.college}` : ""}</div>
                      </td>
                      <td>{r.prize}{r.note && <div className="waa-sub">{r.note}</div>}</td>
                      <td>
                        {when(r.created_at)}
                        <div className="waa-sub">{r.email_sent_at ? "Email sent" : "Email not sent (notification only)"}</div>
                      </td>
                      <td>
                        {r.phone ? <a href={`tel:${r.phone}`}>{r.phone}</a> : <span className="waa-sub">{r.paid_at && r.claimed_at ? "Deleted" : "None"}</span>}
                        {r.phone_on_file ? <div className="waa-sub">On file from sign-up</div> : r.claimed_at && <div className="waa-sub">Left {when(r.claimed_at)}</div>}
                      </td>
                      <td>
                        <span className={`adm-pill${kind ? ` adm-pill--${kind}` : ""}`}>{label}</span>
                        {r.contacted_by && <div className="waa-sub">by {r.paid_by || r.contacted_by}</div>}
                      </td>
                      <td>
                        <div className="adm-actions">
                          {r.status === "to_call" && <button type="button" className="adm-btn adm-btn--sm adm-btn--primary" onClick={() => step(r, "contacted")}>Contacted</button>}
                          {(r.status === "to_call" || r.status === "contacted") && <button type="button" className="adm-btn adm-btn--sm" onClick={() => step(r, "paid")}>Paid</button>}
                          {(r.status === "contacted" || r.status === "paid") && <button type="button" className="adm-btn adm-btn--sm" onClick={() => step(r, "undo")}>Undo</button>}
                          {r.status === "paid" && r.phone && <button type="button" className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => step(r, "forget_phone")}>Delete number</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
