// Admin: who has asked to buy the WinterArc certificate (₹199, or ₹99 for ECP, FCC and FinEd community). Message them the
// UPI QR, mark contacted, and mark paid once the money has arrived. Paid
// unlocks their certificate straight away (backend
// routes/winterarc_certificate_requests.py, migration 038).
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { certificateRequestStep, getCertificateRequests, when } from "./winterarcAdminApi";
import WinterArcAdminShell, { Loading, Notice } from "./WinterArcAdminShell";

const STATUS = {
  requested: ["live", "Send QR"],
  contacted: ["ok", "Waiting for payment"],
  paid: ["draft", "Paid, unlocked"],
  coins: ["", "Used FinCoins"],
};
const FILTERS = [["all", "All"], ["requested", "Send QR"], ["contacted", "Waiting for payment"], ["paid", "Paid"]];

export default function AdminWinterArcCertificates() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => getCertificateRequests().then(setData).catch((e) => setError(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);

  const step = async (r, s) => {
    const who = r.name || r.email;
    const ask = {
      contacted: `Have you sent ${who} the QR?`,
      paid: `Has ₹${r.amount_rupees} from ${who} arrived? This unlocks their certificate and tells them.`,
      undo: r.status === "paid" ? `Lock ${who}'s certificate again?` : `Move ${who} back to "Send QR"?`,
    }[s];
    if (!window.confirm(ask)) return;
    setNotice(null);
    setBusy(r.id);
    try {
      await certificateRequestStep(r.id, s);
      await load();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(null);
    }
  };

  const shell = (body) => (
    <WinterArcAdminShell
      title="Certificate requests"
      lede="People who asked to buy the WinterArc certificate. Send them the UPI QR, then mark them paid only once the money is in the account. Marking paid unlocks their certificate straight away. If someone isn't on their club's list, take the club off in People and winners and the price goes back to ₹199."
    >
      {body}
    </WinterArcAdminShell>
  );

  if (error) return shell(<Notice kind="bad">{error}</Notice>);
  if (!data) return shell(<Loading />);
  if (!data.enabled) return shell(<Notice kind="bad">Requests aren't switched on yet. Migration 038 needs to run first.</Notice>);
  const c = data.counts || {};
  const rows = data.requests.filter((r) => filter === "all" || r.status === filter);

  return shell(
    <>
      <div className="adm-stats">
        <div className={`adm-stat${c.requested ? " adm-stat--warn" : ""}`}><b>{c.requested || 0}</b><span>Send QR</span></div>
        <div className="adm-stat"><b>{c.contacted || 0}</b><span>Waiting for payment</span></div>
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
          Say you&apos;re from FinEd and mention the WinterArc certificate. Never ask for an OTP, UPI PIN or card number.
        </p>
        {rows.length === 0 ? <div className="adm-empty">Nothing here.</div> : (
          <div className="adm-table-scroll">
            <table className="adm-table">
              <thead><tr><th>Person</th><th>Phone</th><th>Asked</th><th>Amount</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const [kind, label] = STATUS[r.status];
                  const act = (s, text, cls = "") => (
                    <button type="button" className={`adm-btn adm-btn--sm${cls}`} disabled={busy === r.id} onClick={() => step(r, s)}>{text}</button>
                  );
                  return (
                    <tr key={r.id}>
                      <td>
                        {r.person_id ? <Link to={`/admin/winterarc/people?id=${r.person_id}`}>{r.name || r.email}</Link> : r.name || r.email}
                        <div className="waa-sub">{r.email}{r.college ? ` · ${r.college}` : ""}</div>
                      </td>
                      <td>{r.phone ? <a href={`tel:${r.phone}`}>{r.phone}</a> : <span className="waa-sub">None</span>}</td>
                      <td>{when(r.requested_at)}</td>
                      <td>
                        {r.club_discount && r.amount_rupees < data.price && <><s>₹{data.price}</s>{" "}</>}<b>₹{r.amount_rupees}</b>
                        {r.club_discount && <div className="waa-sub">{r.club_discount}{r.check_club && r.status !== "paid" && ". Check the club's list first."}</div>}
                      </td>
                      <td>
                        <span className={`adm-pill${kind ? ` adm-pill--${kind}` : ""}`}>{label}</span>
                        {(r.paid_by || r.contacted_by) && <div className="waa-sub">by {r.paid_by || r.contacted_by}</div>}
                        {r.issued && <div className="waa-sub">Certificate made</div>}
                      </td>
                      <td>
                        <div className="adm-actions">
                          {r.status === "requested" && act("contacted", "QR sent", " adm-btn--primary")}
                          {(r.status === "requested" || r.status === "contacted") && act("paid", "Mark paid", r.status === "contacted" ? " adm-btn--primary" : "")}
                          {(r.status === "contacted" || (r.status === "paid" && !r.issued)) && act("undo", "Undo")}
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
