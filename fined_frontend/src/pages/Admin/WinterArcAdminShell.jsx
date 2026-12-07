// Shared frame for the WinterArc admin pages: title, a line of explanation
// and optional actions. Moving between sections is the admin sidebar's job
// (AdminLayout.jsx).
import "./admin-ui.css";
import "./winterarc-admin.css";

export default function WinterArcAdminShell({ title, lede, actions, children }) {
  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1>WinterArc: {title}</h1>
            {lede && <p className="adm-lede">{lede}</p>}
          </div>
          {actions && <div className="adm-actions">{actions}</div>}
        </header>
        {children}
      </div>
    </main>
  );
}

export function Notice({ kind, children }) {
  return <div className={`adm-alert adm-alert--${kind}`} role={kind === "bad" ? "alert" : "status"}>{children}</div>;
}

export function Loading() {
  return <p className="adm-empty">Loading…</p>;
}
