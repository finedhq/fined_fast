// Send the newsletter to every subscriber. Shows how many people it goes to,
// a preview of the email, and asks before sending. The content is HTML: the
// backend drops it into its newsletter template (email_service.send_email).
import { useEffect, useState } from "react";
import { getAdminOverview, sendNewsletter } from "../../services/api";
import "./admin-ui.css";

const subjectLine = () => `Your ${new Date().toLocaleString("en-IN", { month: "long" })} Newsletter is Here! 🎉`;

function AdminNewsletter() {
  const [data, setData] = useState({ title: "", content: "" });
  const [count, setCount] = useState(null);
  const [status, setStatus] = useState(null); // { kind, text }
  const [sending, setSending] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    getAdminOverview()
      .then((o) => setCount(o.newsletter_subscribers))
      .catch(() => setCount(undefined));
  }, []);

  const ready = data.title.trim() && data.content.trim();
  const who = count == null ? "every subscriber" : `${count.toLocaleString("en-IN")} ${count === 1 ? "subscriber" : "subscribers"}`;

  const send = async () => {
    setSending(true);
    setStatus(null);
    try {
      const response = await sendNewsletter(data);
      setStatus({ kind: "ok", text: response.message || "Newsletter sent." });
      setConfirming(false);
    } catch (err) {
      setStatus({ kind: "bad", text: err.message || "Couldn't send the newsletter." });
    } finally {
      setSending(false);
    }
  };

  const edit = (key) => (event) => {
    setConfirming(false);
    setData((prev) => ({ ...prev, [key]: event.target.value }));
  };

  return (
    <main className="adm">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1>Newsletter</h1>
            <p className="adm-lede">
              Goes to {who} by email. The body is HTML and is placed inside the FinEd newsletter template.
            </p>
          </div>
        </header>

        <div className="adm-cols">
          <form
            className="adm-card adm-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (ready) setConfirming(true);
            }}
          >
            <label>
              Title
              <input className="adm-input" value={data.title} onChange={edit("title")} required />
            </label>
            <label>
              Content (HTML)
              <textarea className="adm-input" value={data.content} onChange={edit("content")} rows={14} required />
            </label>

            {!confirming ? (
              <div className="adm-actions">
                <button className="adm-btn adm-btn--primary" type="submit" disabled={!ready || sending}>Review and send</button>
              </div>
            ) : (
              <div className="adm-alert adm-alert--warn adm-confirm">
                <p>
                  Send <b>“{data.title}”</b> to <b>{who}</b> now? This can't be undone.
                </p>
                <div className="adm-actions">
                  <button type="button" className="adm-btn adm-btn--primary" onClick={send} disabled={sending}>
                    {sending ? "Sending…" : `Yes, send to ${who}`}
                  </button>
                  <button type="button" className="adm-btn" onClick={() => setConfirming(false)} disabled={sending}>Cancel</button>
                </div>
              </div>
            )}
            {status && <div className={`adm-alert adm-alert--${status.kind}`}>{status.text}</div>}
          </form>

          <section className="adm-card">
            <h2 style={{ marginBottom: 8 }}>Preview</h2>
            <p className="adm-note" style={{ marginBottom: 10 }}>Subject: {subjectLine()}</p>
            {ready ? (
              <iframe
                className="adm-mail-preview"
                title="Newsletter preview"
                sandbox=""
                srcDoc={`<!doctype html><meta charset="utf-8"><body style="font-family:Arial,sans-serif;margin:16px;color:#1f2937"><h2 style="margin:0 0 12px">${data.title.replace(/</g, "&lt;")}</h2>${data.content}</body>`}
              />
            ) : (
              <p className="adm-empty">Write a title and some content to see it here.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default AdminNewsletter;
