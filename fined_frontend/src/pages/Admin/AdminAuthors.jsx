// Admin: every author with the job title shown under their name on the
// landing page, the About page and to crawlers (authors.title, migration 035;
// backend PUT /authors/:id). An empty title shows "Writer at FinEd".
import { useEffect, useState } from "react";
import { editAuthorTitle, fetchAuthors } from "../../services/api";
import { DEFAULT_AUTHOR_TITLE, FOUNDER_SLUGS } from "../../lib/authorTitles";
import "./admin-ui.css";

const MAX = 200;

function AuthorRow({ author, onSaved }) {
  const saved = author.title || "";
  const [value, setValue] = useState(saved);
  const [state, setState] = useState(""); // "", "saving", "saved", or an error message
  const changed = value.trim() !== saved.trim();

  const save = async (e) => {
    e.preventDefault();
    setState("saving");
    try {
      const row = await editAuthorTitle(author.id, value.trim());
      onSaved(row);
      setValue(row.title || "");
      setState("saved");
    } catch (err) {
      setState(err?.message || "Couldn't save.");
    }
  };

  return (
    <tr>
      <td>
        <strong>{author.name}</strong>
        <div className="adm-sub">
          {author.slug}
          {FOUNDER_SLUGS.has(author.slug) && " · co-founder (title not shown in the experts list)"}
        </div>
      </td>
      <td>
        <form onSubmit={save} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input
            value={value}
            onChange={(e) => { setValue(e.target.value); setState(""); }}
            placeholder={DEFAULT_AUTHOR_TITLE}
            maxLength={MAX}
            aria-label={`Title for ${author.name}`}
            style={{ flex: "1 1 260px", minWidth: 0, padding: "7px 10px", border: "1px solid #d1d5db", borderRadius: 6, font: "inherit" }}
          />
          <button type="submit" className="adm-btn adm-btn--primary adm-btn--sm" disabled={!changed || state === "saving"}>
            {state === "saving" ? "Saving…" : "Save"}
          </button>
          {state === "saved" && !changed && <span className="adm-pill adm-pill--live">Saved</span>}
          {state && !["saving", "saved"].includes(state) && <span className="adm-pill adm-pill--bad">{state}</span>}
        </form>
      </td>
    </tr>
  );
}

export default function AdminAuthors() {
  const [authors, setAuthors] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAuthors()
      .then((rows) => setAuthors(rows || []))
      .catch((err) => setError(err?.message || "Couldn't load authors."));
  }, []);

  const onSaved = (row) => setAuthors((list) => list.map((a) => (a.id === row.id ? { ...a, ...row } : a)));

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1>Authors</h1>
            <p className="adm-lede">
              The job title shown under each author's name on the home page and the About page. Leave it empty to show
              “{DEFAULT_AUTHOR_TITLE}”. Changes show on the site straight away.
            </p>
          </div>
        </header>

        {error && <div className="adm-alert adm-alert--bad">{error}</div>}
        {!authors && !error && <p className="adm-sub">Loading…</p>}
        {authors && (
          <div className="adm-table-scroll adm-card">
            <table className="adm-table">
              <thead>
                <tr><th>Author</th><th>Title</th></tr>
              </thead>
              <tbody>
                {authors.map((a) => <AuthorRow key={a.id} author={a} onSaved={onSaved} />)}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
