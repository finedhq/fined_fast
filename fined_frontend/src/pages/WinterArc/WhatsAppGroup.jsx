// The WinterArc WhatsApp group, where all challenge news goes out.
// `strip`: the card at the top of the hub, until the person taps "I've joined"
// (remembered in this browser). Without it: a plain text link, shown only once
// the card is gone, so the group can still be found.
import { useEffect, useState } from "react";
import { PiWhatsappLogoBold } from "react-icons/pi";
import { WINTERARC as W } from "./winterarcConfig";
import { trackEvent } from "../../utils/analytics";
import "./WhatsAppGroup.css";

const HIDE_KEY = "fined_wa_group_joined";
const HIDE_EVENT = "fined-wa-group-joined";

const isHidden = () => {
  try { return localStorage.getItem(HIDE_KEY) === "1"; } catch { return false; }
};

export default function WhatsAppGroup({ strip = false, placement = "hub" }) {
  const [hidden, setHidden] = useState(isHidden);
  useEffect(() => {
    const onHide = () => setHidden(true);
    window.addEventListener(HIDE_EVENT, onHide);
    return () => window.removeEventListener(HIDE_EVENT, onHide);
  }, []);
  const g = W.whatsappGroup;
  if (!g?.url) return null;

  const open = () => trackEvent("winterarc_whatsapp_group", { placement });

  if (!strip) {
    if (!hidden) return null;
    return (
      <a className="wa-group-link" href={g.url} target="_blank" rel="noopener noreferrer" onClick={open}>
        <PiWhatsappLogoBold aria-hidden="true" /> {g.linkText}
      </a>
    );
  }
  if (hidden) return null;

  return (
    <section className="wa-group" aria-labelledby="wa-group-title">
      <span className="wa-group-icon"><PiWhatsappLogoBold aria-hidden="true" /></span>
      <div className="wa-group-text">
        <h2 id="wa-group-title">{g.title}</h2>
        <p>{g.text}</p>
      </div>
      <div className="wa-group-actions">
        <a className="wa-btn wa-btn-whatsapp wa-btn-small" href={g.url} target="_blank" rel="noopener noreferrer" onClick={open}>
          <PiWhatsappLogoBold aria-hidden="true" /> Join the group
        </a>
        <button
          type="button"
          className="wa-group-done"
          onClick={() => {
            try { localStorage.setItem(HIDE_KEY, "1"); } catch { /* private mode: hide for this visit only */ }
            window.dispatchEvent(new Event(HIDE_EVENT));
          }}
        >
          I've joined
        </button>
      </div>
    </section>
  );
}
