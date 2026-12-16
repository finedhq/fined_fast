// Admin: WinterArc Phase 2 FinCoins board. Every member's coins, richest
// first, with the same numbers their own wallet shows (winterarc_coin_board,
// migration 031). Disqualified members show 0.
import { useEffect, useMemo, useState } from "react";
import { getCoinBoard } from "./winterarcAdminApi";
import WinterArcAdminShell, { Loading, Notice } from "./WinterArcAdminShell";
import AdminStoreStock from "./AdminStoreStock";

const fmt = (n) => Number(n || 0).toLocaleString("en-IN");

export default function AdminWinterArcCoins() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");
  const [showZero, setShowZero] = useState(false);

  const load = () =>
    getCoinBoard().then((d) => { setData(d); setError(null); }).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  // Rank by balance over everyone (ties share a rank), then filter for display
  const rows = useMemo(() => {
    const people = data?.people || [];
    // Sorted by balance: a tie takes the rank of the first row with that balance
    const ranked = people.map((p, i) => ({ ...p, rank: people.findIndex((o) => o.balance === p.balance) + 1 || i + 1 }));
    const term = q.trim().toLowerCase();
    return ranked.filter((p) =>
      (showZero || p.balance > 0 || p.spent > 0) &&
      (!term || [p.email, p.name, p.college].some((v) => (v || "").toLowerCase().includes(term))));
  }, [data, q, showZero]);

  return (
    <WinterArcAdminShell
      title="FinCoins"
      lede="Store stock, then everyone's FinCoins, leaders at the top. Same numbers each member sees in their wallet."
      actions={<button type="button" className="adm-btn" onClick={load}>Refresh</button>}
    >
      <AdminStoreStock />
      {error && <Notice kind="bad">{error}</Notice>}
      {!data && !error && <Loading />}
      {data && !data.enabled && <Notice kind="warn">The FinCoins board needs migration 031 to be run.</Notice>}
      {data?.enabled && (
        <>
          <div className="adm-stats">
            <div className="adm-stat"><b>{fmt(data.with_coins)}</b><span>members with coins</span></div>
            <div className="adm-stat"><b>{fmt(data.total_balance)}</b><span>coins held now</span></div>
            <div className="adm-stat"><b>{fmt(data.total_spent)}</b><span>coins spent</span></div>
            <div className="adm-stat"><b>{fmt(data.people[0]?.balance)}</b><span>top balance</span></div>
          </div>
          <section className="adm-card">
            <div className="adm-card-head" style={{ gap: 12, flexWrap: "wrap" }}>
              <input
                className="adm-input"
                type="search"
                placeholder="Search name, email or college"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{ flex: "1 1 240px" }}
              />
              <label style={{ fontSize: 14 }}>
                <input type="checkbox" checked={showZero} onChange={(e) => setShowZero(e.target.checked)} /> Show members with 0
              </label>
            </div>
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>#</th><th>Member</th><th>College</th>
                    <th style={{ textAlign: "right" }}>Balance</th>
                    <th style={{ textAlign: "right" }}>Earned</th>
                    <th style={{ textAlign: "right" }}>Joining bonus</th>
                    <th style={{ textAlign: "right" }}>Spent</th>
                    <th style={{ textAlign: "right" }}>Waiting (over daily cap)</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.email}>
                      <td>{p.rank}</td>
                      <td>
                        <b>{p.name || "—"}</b>{p.disqualified && " (disqualified)"}
                        <div style={{ fontSize: 12, opacity: 0.7 }}>{p.email}</div>
                      </td>
                      <td>{p.college || "—"}</td>
                      <td style={{ textAlign: "right", fontWeight: 800 }}>{fmt(p.balance)}</td>
                      <td style={{ textAlign: "right" }}>{fmt(p.earned)}</td>
                      <td style={{ textAlign: "right" }}>{fmt(p.bonus)}</td>
                      <td style={{ textAlign: "right" }}>{fmt(p.spent)}</td>
                      <td style={{ textAlign: "right" }}>{fmt(p.pending)}</td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={8} className="adm-empty">No one matches.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </WinterArcAdminShell>
  );
}
