// Members who joined before the join form asked for a mobile number are asked
// for one here: a popup on the hub and day pages (closable; it comes back the
// next day, IST, until a number is saved) and, on the hub, a warning strip
// that stays until then. The number is for prizes and the WhatsApp groups.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PiWarningCircleFill, PiXBold, PiPhoneBold, PiCheckCircleFill } from "react-icons/pi";
import { saveWinterArcPhone } from "../../services/api";
import useWinterArcStatus from "./useWinterArcStatus";
import { PHONE_ERROR, PHONE_WHY, cleanPhone, markPhoneSaved, markPromptClosed, onPhoneSaved, phoneSavedHere, promptClosedToday } from "./winterarcPhone";
import { trackEvent } from "../../utils/analytics";
import "./PhonePrompt.css";

/** The +91 box, shared with the join form. */
export function PhoneInput({ id, value, onChange, invalid, describedBy, autoFocus, inputRef }) {
  return (
    <div className={`wa-phone-input${invalid ? " is-invalid" : ""}`}>
      <span className="wa-phone-cc" aria-hidden="true">+91</span>
      <input
        ref={inputRef}
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={16}
        placeholder="98765 43210"
        value={value}
        aria-label={id ? undefined : "Mobile number"}
        aria-invalid={invalid ? "true" : undefined}
        aria-describedby={describedBy}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value.replace(/[^\d\s+\-()]/g, ""))}
      />
    </div>
  );
}

/* copy: optional { text, why, done, later, placement } to reword it for
   another place (the FinCoins Store asks for it before redeeming). */
export function PhoneModal({ onClose, onSaved, copy = {} }) {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    const digits = cleanPhone(phone);
    if (!digits) return setError(PHONE_ERROR);
    setSaving(true);
    setError("");
    try {
      await saveWinterArcPhone(digits);
      trackEvent("winterarc_phone_added", { placement: copy.placement || "popup" });
      setDone(true);
      markPhoneSaved();
      onSaved?.();
      setTimeout(onClose, 1400);
    } catch (err) {
      setError(err.message || "Couldn't save your number. Please try again.");
      setSaving(false);
    }
  };

  return createPortal(
    <div className="wa wa-phone-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-phone-card" role="dialog" aria-modal="true" aria-labelledby="wa-phone-title">
        <button type="button" className="wa-phone-close" onClick={onClose} aria-label={copy.later ? "Close" : "Close, ask me tomorrow"}>
          <PiXBold aria-hidden="true" />
        </button>
        {done ? (
          <div className="wa-phone-done" role="status">
            <PiCheckCircleFill aria-hidden="true" />
            <p>{copy.done || "Saved. You're all set for prizes."}</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <span className="wa-phone-icon"><PiPhoneBold aria-hidden="true" /></span>
            <h2 id="wa-phone-title">Add your phone number</h2>
            <p className="wa-phone-text">
              {copy.text || "We need it to send your prize if you win. Without it, we can't pay you."}
            </p>
            <PhoneInput value={phone} onChange={(v) => { setPhone(v); setError(""); }} invalid={!!error} describedBy="wa-phone-why" inputRef={inputRef} />
            {error && <p className="wa-phone-error" role="alert">{error}</p>}
            <p id="wa-phone-why" className="wa-phone-why">{copy.why || PHONE_WHY}</p>
            <button type="submit" className="wa-btn wa-btn-primary wa-btn-block" disabled={saving}>
              {saving ? "Saving..." : "Save my number"}
            </button>
            <button type="button" className="wa-phone-later" onClick={onClose}>{copy.later || "Remind me tomorrow"}</button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

/**
 * strip: also show the warning strip (hub). delay: ms before the popup opens
 * by itself (so a day page has loaded first). missing: whether the number is
 * missing, when the page already knows (else the shared /status answer).
 */
export default function PhonePrompt({ strip = false, delay = 600, missing: known }) {
  const status = useWinterArcStatus();
  const [savedNow, setSavedNow] = useState(phoneSavedHere);
  useEffect(() => onPhoneSaved(() => setSavedNow(true)), []);
  // The hub passes what its own fresh /me said; other pages use /status
  const missing = !savedNow && (known ?? (status.checked && status.joined && status.phone_missing));
  const [open, setOpen] = useState(false);

  // Opens by itself once a day (IST) until a number is saved
  useEffect(() => {
    if (!missing || promptClosedToday()) return undefined;
    const t = setTimeout(() => setOpen(true), delay);
    return () => clearTimeout(t);
  }, [missing, delay]);

  const close = () => {
    markPromptClosed();
    setOpen(false);
  };

  return (
    <>
      {strip && missing && (
        <button type="button" className="wa-phone-strip" onClick={() => setOpen(true)}>
          <PiWarningCircleFill aria-hidden="true" />
          <span>
            <strong>No phone number yet.</strong> We can't send your prize without it.
          </span>
          <span className="wa-phone-strip-cta">Add it</span>
        </button>
      )}
      {/* stays open after saving, to show "Saved" for a moment */}
      {open && <PhoneModal onClose={close} />}
    </>
  );
}
