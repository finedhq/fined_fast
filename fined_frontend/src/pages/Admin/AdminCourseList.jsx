// All courses (drafts and archived too) as a plain table: search, filter by
// status, open modules, preview, delete. Styles in admin-ui.css.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import instance from "../../lib/axios";
import "./admin-ui.css";

// draft = hidden from learners; published = live; archived = unlisted, opens by URL
const STATUS = {
  draft: { label: "Draft", pill: "adm-pill--warn", hint: "Hidden. Only admins can open it." },
  published: { label: "Published", pill: "adm-pill--live", hint: "Live and listed for everyone." },
  archived: { label: "Archived", pill: "", hint: "Not listed. Still opens by direct link." },
};
const FILTERS = [["all", "All"], ["published", "Published"], ["draft", "Drafts"], ["archived", "Archived"]];

const AdminCourseList = () => {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    // admin endpoint: every course, including drafts and archived ones
    instance
      .get("/courses/admin/all")
      .then((res) => setCourses(res.data || []))
      .catch(() => setError("Couldn't load the courses."));
  }, []);

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? This can't be undone.`)) return;
    try {
      await instance.delete(`/courses/${course.id}`);
      setCourses((prev) => prev.filter((c) => c.id !== course.id));
    } catch {
      alert("Couldn't delete the course.");
    }
  };

  const statusOf = (c) => (STATUS[c.status] ? c.status : "published");
  const counts = (courses || []).reduce((acc, c) => ({ ...acc, [statusOf(c)]: (acc[statusOf(c)] || 0) + 1 }), {});
  const needle = q.trim().toLowerCase();
  const rows = (courses || []).filter(
    (c) => (filter === "all" || statusOf(c) === filter) && (!needle || (c.title || "").toLowerCase().includes(needle) || (c.slug || "").includes(needle)),
  );

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1>Courses</h1>
            <p className="adm-lede">Every course, drafts and archived ones too. Open a course to edit its modules and cards.</p>
          </div>
          <div className="adm-actions">
            <Link className="adm-btn adm-btn--primary" to="/admin/courses/add">Add a course</Link>
          </div>
        </header>

        <div className="adm-toolbar">
          <input className="adm-input" type="search" placeholder="Search by title" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
          <div className="adm-seg" role="group" aria-label="Status">
            {FILTERS.map(([k, l]) => (
              <button key={k} type="button" className={filter === k ? "on" : ""} aria-pressed={filter === k} onClick={() => setFilter(k)}>
                {l}<span className="adm-count">{k === "all" ? (courses || []).length : counts[k] || 0}</span>
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="adm-alert adm-alert--bad">{error}</div>
        ) : !courses ? (
          <p className="adm-empty">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="adm-empty">{courses.length ? "No courses match." : "No courses yet."}</p>
        ) : (
          <div className="adm-table-scroll adm-card" style={{ padding: 0 }}>
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Status</th>
                  <th className="num">Modules</th>
                  <th className="num">Minutes</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => {
                  const st = STATUS[statusOf(c)];
                  return (
                    <tr key={c.id}>
                      <td>
                        <Link to={`/admin/courses/${c.id}/modules`} style={{ fontWeight: 700 }}>{c.title}</Link>
                        {c.slug && <div className="adm-sub">/{c.slug}</div>}
                      </td>
                      <td><span className={`adm-pill ${st.pill}`} title={st.hint}>{st.label}</span></td>
                      <td className="num">{c.modules_count ?? ""}</td>
                      <td className="num">{c.duration ?? ""}</td>
                      <td>
                        <div className="adm-actions" style={{ justifyContent: "flex-end" }}>
                          <Link className="adm-btn adm-btn--sm" to={`/admin/courses/${c.id}/modules`}>Modules</Link>
                          {c.slug && <a className="adm-btn adm-btn--sm" href={`/courses/${c.slug}`} target="_blank" rel="noreferrer">View</a>}
                          <button type="button" className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => handleDelete(c)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminCourseList;
