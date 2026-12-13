// Admin: WinterArc referral checks. A referral can be approved (+10 to the
// referrer, no cap) once the friend has finished any one day. Flags are reasons
// to look closely; none of them blocks anything. Rejections need a reason
// and can be undone; approved points are taken back with a -10 grant on the
// referrer (People page).
// Referral Rush friends (joined 9 Dec 09:00 to 13 Dec 23:59 IST, migrations 025 + 028)
// must finish a day by the end of 13 Dec; approving one gives the referrer +10
// Rush points (for vouchers), not leaderboard points. One who missed the day
// is "late" and counts nowhere.
// Story checks (migration 026): members who posted one of our Instagram
// stories tagging @fined.personalfinance send their handle; approving gives
// them +10 Rush points, once per person. Check within 24 hours, while the
// story is still up.
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { decideReferral, getReferrals, when } from "./winterarcAdminApi";
import { decideWinterArcRushStory, getWinterArcRushAdmin, getWinterArcRushStories } from "../../services/api";
import WinterArcAdminShell, { Loading, Notice } from "./WinterArcAdminShell";
import { rushStandings } from "./rushStandings";

const FILTERS = [
  ["ready", "Ready to check"],
  ["rush", "Referral Rush"],
  ["waiting", "Waiting for a finished day"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["late", "Rush: no day by 13 Dec"],
  ["flagged", "Flagged"],
  ["all", "All"],
];
const LABEL = { ready: "Ready to check", waiting: "Waiting for a finished day", approved: "Approved", rejected: "Rejected", late: "No day by 13 Dec" };
const PILL = { ready: "ok", approved: "live", rejected: "bad" };

export default function AdminWinterArcReferrals() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("ready");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(null);
  const [rush, setRush] = useState(null);
  const [allStandings, setAllStandings] = useState(false);
  const [stories, setStories] = useState(null);
  const [storyFilter, setStoryFilter] = useState("waiting");

  const load = useCallback(() => {
    getWinterArcRushAdmin().then(setRush).catch(() => setRush(null));
    getWinterArcRushStories().then(setStories).catch(() => setStories(null));
    return getReferrals().then(setData).catch((e) => setNotice({ ok: false, message: e.message }));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const act = async (r, decision) => {
    let reason = null;
    if (decision === "reject") {
      reason = window.prompt(`Why reject ${r.friend_name || r.friend_email} (referred by ${r.referrer_name || r.code})?`);
      if (!reason || !reason.trim()) return;
    } else if (decision === "approve") {
      const what = r.rush ? `+${data.rush?.points ?? 10} Rush points (vouchers, not leaderboard)` : `+${data.points} points`;
      if (!window.confirm(`Approve: ${what} to ${r.referrer_name || r.referrer_email} for referring ${r.friend_name || r.friend_email}?`)) return;
    }
    setBusy(r.friend_id);
    setNotice(null);
    try {
      await decideReferral(r.friend_id, decision, reason);
      setNotice({ ok: true, message: decision === "approve" ? "Approved." : decision === "reject" ? "Rejected." : "Rejection undone." });
      await load();
    } catch (e) {
      setNotice({ ok: false, message: e.message });
    } finally {
      setBusy(null);
    }
  };

  const actStory = async (st, decision) => {
    let reason = null;
    if (decision === "reject") {
      reason = window.prompt(`Why reject @${st.ig_handle}'s story? They see this reason and can send it again.`, "We couldn't see a tag of @fined.personalfinance.");
      if (!reason || !reason.trim()) return;
    } else if (decision === "approve") {
      if (!window.confirm(`Approve @${st.ig_handle}: +${stories.points} Rush points to ${st.name || st.email}?`)) return;
    } else if (!window.confirm(`Undo the decision on @${st.ig_handle}? It goes back to waiting${st.status === "approved" ? ` and the +${stories.points} is taken back` : ""}.`)) {
      return;
    }
    setBusy(`story:${st.email}`);
    setNotice(null);
    try {
      await decideWinterArcRushStory(st.email, decision, reason);
      setNotice({ ok: true, message: decision === "approve" ? "Story approved." : decision === "reject" ? "Story rejected." : "Back to waiting." });
      await load();
    } catch (e) {
      setNotice({ ok: false, message: e.message });
    } finally {
      setBusy(null);
    }
  };
  const storyRows = (stories?.stories || []).filter((st) => storyFilter === "all" || st.status === storyFilter);
  const storyCount = (k) => (stories?.stories || []).filter((st) => k === "all" || st.status === k).length;

  const rows = (data?.referrals || []).filter((r) =>
    filter === "all" ? true : filter === "flagged" ? r.flags.length > 0 : filter === "rush" ? r.rush : r.status === filter
  );
  const count = (k) =>
    !data ? null : k in (data.counts || {}) ? data.counts[k] : k === "flagged" ? data.referrals.filter((r) => r.flags.length).length
      : k === "rush" ? data.referrals.filter((r) => r.rush).length : null;

  const standings = data && rush ? rushStandings(data.referrals, rush.redemptions, rush.vouchers, data.rush?.points ?? 10, stories?.stories) : [];
  const shown = allStandings ? standings : standings.slice(0, 10);

  return (
    <WinterArcAdminShell
      title="Referral checks"
      lede={`A referral earns the referrer +${data?.points ?? 10} points (no limit) once the friend finishes any one day and you approve it. Referral Rush friends (joined 9 Dec 9 AM to 13 Dec) need a day done by 13 Dec and earn +10 Rush points for vouchers instead. Flags are reasons to look closely; they don't block anything. The ₹500 Avalanche Award is on the Numbers page.`}
    >
      {notice && <Notice kind={notice.ok ? "ok" : "bad"}>{notice.message}</Notice>}

      {rush && (
        <div className="waa-ref waa-rush-stock">
          <strong>Referral Rush vouchers</strong> (stock is never shown to members):{" "}
          {rush.vouchers.map((v, i) => (
            <span key={v.key}>{i ? " · " : ""}{v.name} ({v.cost} pts): <strong>{v.stock}</strong> left</span>
          ))}
          <div className="waa-ref-line">
            {rush.redemptions.length} redeemed so far. Each one is on the Rewards page for the team to call and send.
          </div>
        </div>
      )}

      {stories?.ready && (
        <section className="waa-ref waa-rush-stories">
          <strong>Story checks</strong>
          <div className="waa-ref-line">
            Members who posted one of our Instagram stories and tagged {stories.tag}. Find the mention in the {stories.tag} account's
            notifications or DMs (stories last 24 hours), then approve: +{stories.points} Rush points, once per person.
          </div>
          <div className="adm-seg" role="group" aria-label="Story filter">
            {[["waiting", "To check"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All"]].map(([k, l]) => (
              <button key={k} type="button" className={storyFilter === k ? "on" : ""} aria-pressed={storyFilter === k} onClick={() => setStoryFilter(k)}>
                {l}<span className="adm-count">({storyCount(k)})</span>
              </button>
            ))}
          </div>
          {storyRows.length === 0 ? (
            <div className="adm-empty">Nothing here.</div>
          ) : (
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Instagram</th>
                    <th>Card</th>
                    <th>Sent</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {storyRows.map((st) => (
                    <tr key={st.email}>
                      <td>
                        {st.name || "(no name)"}
                        <div className="waa-ref-line">{st.email}{st.college ? ` · ${st.college}` : ""}</div>
                      </td>
                      <td>
                        <a href={`https://www.instagram.com/${encodeURIComponent(st.ig_handle)}/`} target="_blank" rel="noopener noreferrer">@{st.ig_handle}</a>
                      </td>
                      <td>{{ days: "Days done", winner: "Day winner", prize: "Prize dare", own: "Their own story" }[st.card] || st.card}</td>
                      <td>{when(st.submitted_at)}</td>
                      <td>
                        <span className={`adm-pill${st.status === "approved" ? " adm-pill--live" : st.status === "rejected" ? " adm-pill--bad" : " adm-pill--ok"}`}>
                          {st.status === "waiting" ? "To check" : st.status === "approved" ? "Approved" : "Rejected"}
                        </span>
                        {st.reason && <div className="waa-ref-line">{st.reason}</div>}
                      </td>
                      <td>
                        <div className="adm-actions">
                          {st.status === "waiting" && (
                            <>
                              <button type="button" className="adm-btn adm-btn--primary" disabled={busy === `story:${st.email}`} onClick={() => actStory(st, "approve")}>Approve</button>
                              <button type="button" className="adm-btn adm-btn--danger" disabled={busy === `story:${st.email}`} onClick={() => actStory(st, "reject")}>Reject</button>
                            </>
                          )}
                          {st.status !== "waiting" && (
                            <button type="button" className="adm-btn" disabled={busy === `story:${st.email}`} onClick={() => actStory(st, "undo")}>Undo</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {standings.length > 0 && (
        <section className="waa-ref waa-rush-standings">
          <strong>Referral Rush: who is closest to a voucher</strong>
          <div className="waa-ref-line">
            Points now = approved friends (and an approved story) x {data.rush?.points ?? 10}, minus vouchers already redeemed. "If you approve" adds the
            friends and stories ready to check now. Waiting friends joined but haven't finished a day yet.
          </div>
          <div className="adm-table-scroll">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Referrer</th>
                  <th className="num">Points now</th>
                  <th className="num">Ready to check</th>
                  <th className="num">If you approve</th>
                  <th className="num">Waiting</th>
                  {rush.vouchers.map((v) => <th key={v.key}>{v.name} ({v.cost})</th>)}
                </tr>
              </thead>
              <tbody>
                {shown.map((p, i) => (
                  <tr key={p.email} className={p.goals.some((g) => g.state === "ready") ? "is-lead" : ""}>
                    <td>{i + 1}</td>
                    <td>
                      {p.id ? <Link to={`/admin/winterarc/people?id=${p.id}`}>{p.name || p.email}</Link> : p.name || p.email}
                      <div className="waa-ref-line">{p.email}</div>
                    </td>
                    <td className="num">{p.points}</td>
                    <td className="num">{p.ready || "–"}</td>
                    <td className="num">{p.ifApproved}</td>
                    <td className="num">{p.waiting || "–"}</td>
                    {p.goals.map((g) => (
                      <td key={g.key}>
                        {g.state === "redeemed" && <span className="adm-pill adm-pill--live">Redeemed</span>}
                        {g.state === "ready" && <span className="adm-pill adm-pill--ok">Can redeem now</span>}
                        {g.state === "short" && (
                          <>
                            {g.friends} more friend{g.friends === 1 ? "" : "s"}
                            <div className="waa-ref-line">
                              {g.points} pts short{p.ready > 0 && (g.afterChecks ? `, ${g.afterChecks} after checks` : ", reached after checks")}
                            </div>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {standings.length > 10 && (
            <button type="button" className="adm-btn" onClick={() => setAllStandings((v) => !v)}>
              {allStandings ? "Show top 10" : `Show all ${standings.length}`}
            </button>
          )}
        </section>
      )}

      <div className="adm-seg" role="group" aria-label="Filter">
        {FILTERS.map(([k, l]) => {
          const n = count(k);
          return (
            <button key={k} type="button" className={filter === k ? "on" : ""} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {l}
              {n != null && <span className="adm-count">({n})</span>}
            </button>
          );
        })}
      </div>

      {!data && !notice && <Loading />}
      {data && rows.length === 0 && <div className="adm-empty">Nothing here.</div>}
      <div className="waa-refs">
        {rows.map((r) => (
          <article key={r.friend_id} className={`waa-ref${r.flags.length ? " is-flagged" : ""}`}>
            <div className="waa-ref-top">
              <div>
                <strong>{r.friend_name || "(no name)"}</strong>
                <div className="waa-ref-line">{r.friend_email}{r.friend_college ? ` · ${r.friend_college}` : ""}</div>
                <div className="waa-ref-line">
                  Joined {when(r.joined_at)} with code <code>{r.code}</code>, from{" "}
                  {r.referrer_id ? <Link to={`/admin/winterarc/people?id=${r.referrer_id}`}>{r.referrer_name || r.referrer_email}</Link> : "nobody on the list"}
                </div>
              </div>
              <span>
                {r.rush && <span className="adm-pill adm-pill--ok" title="Joined 9-13 Dec: approving gives Rush points, not leaderboard points">Referral Rush</span>}{" "}
                <span className={`adm-pill${PILL[r.status] ? ` adm-pill--${PILL[r.status]}` : ""}`}>{LABEL[r.status]}</span>
              </span>
            </div>
            {r.flags.length > 0 && (
              <ul className="waa-ref-flags">{r.flags.map((f) => <li key={f}>{f}</li>)}</ul>
            )}
            {r.decided_reason && <div className="waa-ref-note">Note: {r.decided_reason}</div>}
            <div className="adm-actions">
              {r.status === "ready" && (
                <button type="button" className="adm-btn adm-btn--primary" disabled={busy === r.friend_id} onClick={() => act(r, "approve")}>
                  Approve
                </button>
              )}
              {(r.status === "ready" || r.status === "waiting" || r.status === "late") && (
                <button type="button" className="adm-btn adm-btn--danger" disabled={busy === r.friend_id} onClick={() => act(r, "reject")}>
                  Reject
                </button>
              )}
              {r.status === "rejected" && (
                <button type="button" className="adm-btn" disabled={busy === r.friend_id} onClick={() => act(r, "undo")}>
                  Undo rejection
                </button>
              )}
              <Link className="adm-btn" to={`/admin/winterarc/people?id=${r.friend_id}`}>Friend's record</Link>
            </div>
          </article>
        ))}
      </div>
    </WinterArcAdminShell>
  );
}
