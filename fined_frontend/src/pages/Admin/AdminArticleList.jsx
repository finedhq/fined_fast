import { useEffect, useState } from "react";
import ArticleReader from "../../components/ArticleReader";
import { deleteArticle, fetchAdminArticles, fetchArticleIndexExport } from "../../services/api";
import { Link } from "react-router-dom";
import "./admin-ui.css";

const FILTERS = [["all", "All"], ["published", "Published"], ["scheduled", "Scheduled"], ["draft", "Drafts"]];

function AdminArticleList() {
  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // 'all', 'published', 'scheduled', 'draft'
  const [query, setQuery] = useState("");

  const load = async (filter = activeFilter) => {
    setLoading(true);
    setStatus("");
    try {
      const data = await fetchAdminArticles({ limit: 100, offset: 0, status: filter });
      setArticles(Array.isArray(data) ? data : data.articles || []);
    } catch (err) {
      setStatus(err.message || "Failed to fetch articles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(activeFilter);
  }, [activeFilter]);

  const handleDelete = async (event, id) => {
    event.stopPropagation();
    const confirmed = window.confirm("Delete this article?");
    if (!confirmed) return;
    try {
      await deleteArticle(id);
      setArticles((prev) => prev.filter((article) => article.id !== id));
      setStatus("Article deleted.");
    } catch (err) {
      setStatus(err.message || "Failed to delete article.");
    }
  };

  const formatScheduledDate = (isoStr) => {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    return d.toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const filteredArticles = articles.filter((a) => {
    if (activeFilter === "all") return true;
    return (a.status || "published") === activeFilter;
  });

  const handleDownloadIndex = async () => {
    try {
      setStatus("Generating AI index...");
      const markdownText = await fetchArticleIndexExport();
      const blob = new Blob([markdownText], { type: "text/markdown" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "fined_article_index.md";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setStatus("AI index downloaded.");
    } catch (err) {
      setStatus(err.message || "Failed to download AI index.");
    }
  };

  const needle = query.trim().toLowerCase();
  const shown = filteredArticles.filter(
    (a) => !needle || (a.title || "").toLowerCase().includes(needle) || (a.tag || "").toLowerCase().includes(needle),
  );

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1>Articles</h1>
            <p className="adm-lede">Published, scheduled and draft articles. Click a title to read it as learners will.</p>
          </div>
          <div className="adm-actions">
            <button type="button" className="adm-btn" onClick={handleDownloadIndex}>Download article index (for AI)</button>
            <Link className="adm-btn adm-btn--primary" to="/admin/articles/add">Add an article</Link>
          </div>
        </header>

        <div className="adm-toolbar">
          <input className="adm-input" type="search" placeholder="Search by title or tag" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search articles" />
          <div className="adm-seg" role="group" aria-label="Status">
            {FILTERS.map(([id, label]) => (
              <button key={id} type="button" className={activeFilter === id ? "on" : ""} aria-pressed={activeFilter === id} onClick={() => setActiveFilter(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {status && <div className={`adm-alert ${/fail|couldn|error/i.test(status) ? "adm-alert--bad" : "adm-alert--ok"}`}>{status}</div>}

        {loading ? (
          <p className="adm-empty">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="adm-empty">{needle ? "No articles match." : "No articles here."}</p>
        ) : (
          <div className="adm-table-scroll adm-card" style={{ padding: 0 }}>
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Tag</th>
                  <th>Status</th>
                  <th className="num">Rating</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((article) => {
                  const st = article.status || "published";
                  return (
                    <tr key={article.id}>
                      <td>
                        <button type="button" className="adm-linkbtn" onClick={() => setSelectedArticle(article)}>{article.title}</button>
                        {article.slug && <div className="adm-sub">/articles/{article.slug}</div>}
                      </td>
                      <td>{article.tag || ""}</td>
                      <td>
                        {st === "published" && <span className="adm-pill adm-pill--live">Published</span>}
                        {st === "scheduled" && <span className="adm-pill adm-pill--warn" title={article.scheduled_at || ""}>Scheduled {formatScheduledDate(article.scheduled_at)}</span>}
                        {st === "draft" && <span className="adm-pill">Draft</span>}
                        {!["published", "scheduled", "draft"].includes(st) && <span className="adm-pill">{st}</span>}
                      </td>
                      <td className="num">{article.rating ? `★ ${article.rating}` : ""}</td>
                      <td>
                        <div className="adm-actions" style={{ justifyContent: "flex-end" }}>
                          <button type="button" className="adm-btn adm-btn--sm" onClick={() => setSelectedArticle(article)}>Read</button>
                          {st === "published" && article.slug && <a className="adm-btn adm-btn--sm" href={`/articles/${article.slug}`} target="_blank" rel="noreferrer">Open</a>}
                          <button type="button" className="adm-btn adm-btn--sm adm-btn--danger" onClick={(e) => handleDelete(e, article.id)}>Delete</button>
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

      {selectedArticle && (
        <ArticleReader article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}
    </main>
  );
}

export default AdminArticleList;

