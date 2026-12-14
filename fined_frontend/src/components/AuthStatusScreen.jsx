import "./AuthStatusScreen.css";

// A full-window message screen for sign-in states: "verify your email",
// "email verified", "link didn't work". `overlay` pins it over the whole site
// (used when Auth0 sends a blocked login back); otherwise it is a normal page.
export default function AuthStatusScreen({ tone = "info", title, children, actions, overlay = false }) {
  const icon = tone === "success" ? "✓" : tone === "error" ? "!" : "✉";
  return (
    <div className={`ass-screen${overlay ? " ass-overlay" : ""}`} role={overlay ? "alertdialog" : undefined} aria-label={title}>
      <div className="ass-card">
        <div className={`ass-icon ass-${tone}`} aria-hidden="true">{icon}</div>
        <h1 className="ass-title">{title}</h1>
        <div className="ass-body">{children}</div>
        {actions && <div className="ass-actions">{actions}</div>}
      </div>
    </div>
  );
}
