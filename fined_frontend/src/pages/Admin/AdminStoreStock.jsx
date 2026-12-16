// Admin: FinCoins Store stock (Phase 2 Drop 2, migration 032). Each reward's
// stock per store week (1 = 16-20 Dec, 2 = 21-27 Dec, 3 = 28 Dec - 5 Jan),
// how many were redeemed, and how many are left right now (unused stock rolls
// into the next week). Redeemed rewards are fulfilled from the Prizes page.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStoreStock, setStoreItemActive, setStoreStock } from "./winterarcAdminApi";
import { Notice } from "./WinterArcAdminShell";

const WEEKS = { 1: "16–20 Dec", 2: "21–27 Dec", 3: "28 Dec – 5 Jan" };

function StockCell({ item, week, onSaved }) {
  const [value, setValue] = useState(String(week.stock));
  const [busy, setBusy] = useState(false);
  const changed = value !== String(week.stock);
  const save = async () => {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0) return;
    setBusy(true);
    try {
      onSaved(await setStoreStock(item.key, week.week_no, n));
    } catch (e) {
      onSaved(null, e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <input
        className="adm-input"
        type="number"
        min={0}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && changed && save()}
        style={{ width: 72 }}
        aria-label={`${item.name}, week ${week.week_no} stock`}
      />
      {changed && <button type="button" className="adm-btn" onClick={save} disabled={busy}>Save</button>}
      <span style={{ fontSize: 12, opacity: 0.7 }}>{week.redeemed} redeemed</span>
    </div>
  );
}

export default function AdminStoreStock() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = () => getStoreStock().then((d) => { setData(d); setError(null); }).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  const onSaved = (next, err) => {
    if (next) setData(next);
    setError(err || null);
  };
  const toggle = async (it) => {
    if (it.active && !window.confirm(`Hide "${it.name}" from the store? Nobody will be able to redeem it until you show it again.`)) return;
    try {
      setData(await setStoreItemActive(it.key, !it.active));
    } catch (e) {
      setError(e.message);
    }
  };

  if (error && !data) return <Notice kind="bad">{error}</Notice>;
  if (!data) return null;
  if (!data.enabled) return <Notice kind="warn">The store needs migration 030 to be run.</Notice>;

  return (
    <section className="adm-card" style={{ marginBottom: 20 }}>
      <div className="adm-card-head" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18 }}>Store stock</h2>
          <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.75 }}>
            This is store week {data.store_week || "—"}. Unused stock rolls into the next week. Fulfil redeemed rewards on the{" "}
            <Link to="/admin/winterarc/rewards">Prizes</Link> page (contact within 48 hours, send within 30 days).
          </p>
        </div>
        <button type="button" className="adm-btn" onClick={load}>Refresh</button>
      </div>
      {error && <Notice kind="bad">{error}</Notice>}
      <div className="adm-table-scroll">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Reward</th><th style={{ textAlign: "right" }}>Coins</th>
              {[1, 2, 3].map((w) => <th key={w}>Week {w} <span style={{ fontWeight: 400, opacity: 0.7 }}>({WEEKS[w]})</span></th>)}
              <th style={{ textAlign: "right" }}>Left now</th><th>In store</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((it) => (
              <tr key={it.key} style={it.active === false ? { opacity: 0.55 } : undefined}>
                <td><b>{it.name}</b><div style={{ fontSize: 12, opacity: 0.7 }}>{it.per_person === "weekly" ? "once a week per person" : "once per person"}</div></td>
                <td style={{ textAlign: "right" }}>{it.cost}</td>
                {it.weeks.map((w) => (
                  <td key={w.week_no}>
                    {it.limited
                      ? <StockCell key={w.stock} item={it} week={w} onSaved={onSaved} />
                      : <span style={{ fontSize: 13 }}>No limit · {w.redeemed} redeemed</span>}
                  </td>
                ))}
                <td style={{ textAlign: "right", fontWeight: 800 }}>{it.limited ? it.left_now : "∞"}</td>
                <td>
                  <button type="button" className="adm-btn" onClick={() => toggle(it)}>{it.active === false ? "Show" : "Hide"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
