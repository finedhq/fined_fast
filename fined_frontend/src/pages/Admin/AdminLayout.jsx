// The frame around every admin page: a sidebar of all admin tools on the
// left (a "Menu" button on phones) and the page on the right. Plain on
// purpose. Styles in admin-ui.css (.adm-shell, .adm-side).
import { Suspense, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import "./admin-ui.css";

const ADMIN_NAV = [
  {
    title: null,
    links: [
      { to: "/admin", label: "Today", end: true },
      { to: "/admin/inbox", label: "Inbox" },
    ],
  },
  {
    title: "Content",
    links: [
      { to: "/admin/courses", label: "Courses" },
      { to: "/admin/funnel", label: "Course funnel" },
      { to: "/admin/articles", label: "Articles" },
      { to: "/admin/authors", label: "Authors" },
      { to: "/admin/newsletters", label: "Newsletter" },
      { to: "/admin/sources", label: "Content sources" },
    ],
  },
  {
    title: "WinterArc",
    links: [
      { to: "/admin/winterarc", label: "Calendar", end: true },
      { to: "/admin/winterarc/metrics", label: "Numbers" },
      { to: "/admin/winterarc/coins", label: "FinCoins" },
      { to: "/admin/winterarc/people", label: "People and winners" },
      { to: "/admin/winterarc/calls", label: "Call list" },
      { to: "/admin/winterarc/referrals", label: "Referral checks" },
      { to: "/admin/winterarc/rewards", label: "Prizes" },
    ],
  },
  {
    title: "Other",
    links: [{ to: "/admin/certificate-preview", label: "Certificate preview" }],
  },
];

// The label of the section the current page belongs to (for the phone menu button)
function currentLabel(pathname) {
  let best = null;
  for (const g of ADMIN_NAV) {
    for (const l of g.links) {
      const hit = l.end ? pathname === l.to || pathname === `${l.to}/` : pathname.startsWith(l.to);
      if (hit && (!best || l.to.length > best.to.length)) best = l;
    }
  }
  return best ? best.label : "Admin";
}

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="adm-shell">
      <aside className="adm-side" aria-label="Admin">
        <div className="adm-side-top">
          <Link to="/admin" className="adm-side-brand" onClick={close}>FinEd admin</Link>
          <button
            type="button"
            className="adm-side-toggle"
            aria-expanded={open}
            aria-controls="adm-side-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {currentLabel(pathname)} <span aria-hidden="true">{open ? "▴" : "▾"}</span>
          </button>
        </div>
        <nav id="adm-side-nav" className={open ? "adm-side-nav is-open" : "adm-side-nav"}>
          {ADMIN_NAV.map((g, i) => (
            <div key={g.title || i} className="adm-side-group">
              {g.title && <p className="adm-side-title">{g.title}</p>}
              {g.links.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className="adm-side-link" onClick={close}>
                  {l.label}
                </NavLink>
              ))}
            </div>
          ))}
          <div className="adm-side-group adm-side-foot">
            <Link to="/" className="adm-side-link">← Back to the site</Link>
          </div>
        </nav>
      </aside>
      <div className="adm-shell-main">
        <Suspense fallback={<p className="adm-shell-loading">Loading…</p>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}
