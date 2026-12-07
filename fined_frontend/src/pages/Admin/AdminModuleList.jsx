import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import instance from '../../lib/axios';
import './admin-ui.css';

const AdminModuleList = () => {
  const { courseId } = useParams();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  // The course's own status: module release only matters once the course is live.
  const [courseStatus, setCourseStatus] = useState(null);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseSlug, setCourseSlug] = useState('');

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const res = await instance.get(`/modules/course/${courseId}`);
        setModules(res.data);
      } catch (err) {
        console.error('❌ Error fetching modules:', err);
      } finally {
        setLoading(false);
      }
    };

    const fetchCourseStatus = async () => {
      try {
        const res = await instance.get('/courses/admin/all');
        const course = (res.data || []).find((c) => c.id === courseId);
        setCourseStatus(course?.status || 'published');
        setCourseTitle(course?.title || '');
        setCourseSlug(course?.slug || '');
      } catch (err) {
        console.error('❌ Error fetching course status:', err);
      }
    };

    if (courseId) {
      fetchModules();
      fetchCourseStatus();
    }
  }, [courseId]);

  // Weekly releases (plan §0.2): a module of a live course is hidden ("draft")
  // until an admin releases it; releasing only changes who can see it.
  const handleSetStatus = async (mod, status) => {
    const message = status === 'published'
      ? `Release "${mod.title}" to learners now?\n\nIt appears on the live course page straight away, and its cards can no longer be edited here.`
      : `Hide "${mod.title}" from learners again?\n\nLearners who already started it won't see it until it's released again. Use this only to take something back quickly.`;
    if (!window.confirm(message)) return;
    try {
      const res = await instance.put(`/modules/${mod.id}/status`, { status });
      setModules((prev) => prev.map((m) => (m.id === mod.id ? { ...m, ...res.data, status } : m)));
    } catch (err) {
      console.error('Failed to change module status', err);
      alert(err?.response?.data?.detail || 'Failed to change the module status.');
    }
  };

  const handleDeleteModule = async (id) => {
    if (!window.confirm("Delete this module? This can't be undone.")) return;
    try {
      await instance.delete(`/modules/${id}`);
      setModules(prev => prev.filter(module => module.id !== id));
    } catch (err) {
      console.error("Failed to delete module", err);
      alert("Failed to delete module.");
    }
  };

  // WinterArc is a draft course whose days members still see once each day's module is published
  const winterarc = courseSlug === 'winterarc';
  const live = courseStatus === 'published' || winterarc;
  const sorted = [...modules].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <Link className="adm-back" to="/admin/courses">← Courses</Link>
            <h1>{courseTitle || 'Modules'}</h1>
            <p className="adm-lede">
              {winterarc
                ? <>WinterArc members see a day once its module is released and the day has opened. The <Link to="/admin/winterarc">WinterArc calendar</Link> shows each day's checks.</>
                : live
                ? 'This course is live. A module stays hidden from learners until you release it.'
                : "This course is not live yet, so learners can't see any of its modules."}
            </p>
          </div>
          <div className="adm-actions">
            <Link className="adm-btn adm-btn--primary" to={`/admin/courses/${courseId}/modules/add`}>Add a module</Link>
          </div>
        </header>

        {loading ? (
          <p className="adm-empty">Loading…</p>
        ) : sorted.length === 0 ? (
          <div className="adm-card">
            <p className="adm-empty" style={{ marginBottom: 12 }}>This course has no modules yet.</p>
            <Link className="adm-btn adm-btn--primary" to={`/admin/courses/${courseId}/modules/add`}>Add the first module</Link>
          </div>
        ) : (
          <div className="adm-table-scroll adm-card" style={{ padding: 0 }}>
            <table className="adm-table">
              <thead>
                <tr>
                  <th className="num">#</th>
                  <th>Module</th>
                  {live && <th>Learners see it?</th>}
                  <th />
                </tr>
              </thead>
              <tbody>
                {sorted.map((mod) => {
                  const released = (mod.status || 'published') === 'published';
                  return (
                    <tr key={mod.id}>
                      <td className="num">{mod.order_index}</td>
                      <td>
                        <Link to={`/admin/courses/${courseId}/modules/${mod.id}/cards`} style={{ fontWeight: 700 }}>{mod.title}</Link>
                        {mod.description && <div className="adm-sub">{mod.description}</div>}
                      </td>
                      {live && (
                        <td>
                          {released
                            ? <span className="adm-pill adm-pill--live">Released</span>
                            : <span className="adm-pill adm-pill--warn">Hidden</span>}
                        </td>
                      )}
                      <td>
                        <div className="adm-actions" style={{ justifyContent: 'flex-end' }}>
                          <Link className="adm-btn adm-btn--sm" to={`/admin/courses/${courseId}/modules/${mod.id}/cards`}>Cards</Link>
                          {live && (released
                            ? <button type="button" className="adm-btn adm-btn--sm" onClick={() => handleSetStatus(mod, 'draft')}>Hide</button>
                            : <button type="button" className="adm-btn adm-btn--sm adm-btn--primary" onClick={() => handleSetStatus(mod, 'published')}>Release</button>)}
                          <button type="button" className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => handleDeleteModule(mod.id)}>Delete</button>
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

export default AdminModuleList;
