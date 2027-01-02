// What every round shares: the full-screen window, its keys, the top bar, and
// the puppet's opening words.
import { useEffect, useRef, useState } from "react";
import { PiSpeakerHighFill, PiSpeakerSlashFill, PiXBold } from "react-icons/pi";
import { Backdrop, Board } from "./Mela";
import { Puppet } from "./Props";

export function Shell({ label, season, mute, onMute, onClose, onEscape, top, children }) {
  const root = useRef(null);
  // The page behind must not scroll, and Escape leaves.
  useEffect(() => {
    const was = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    root.current?.focus({ preventScroll: true });
    return () => { document.documentElement.style.overflow = was; };
  }, []);
  const keys = (e) => {
    if (e.key === "Escape") return onEscape?.() || onClose();
    if (e.key !== "Tab") return undefined;
    // Keep Tab inside the game, and inside the card while one is open.
    const box = root.current.querySelector(".km-event, .km-ending") || root.current;
    const all = [...box.querySelectorAll("button:not(:disabled), input:not(:disabled), textarea:not(:disabled)")];
    const at = all.indexOf(document.activeElement);
    if (!all.length || (at > 0 && at < all.length - 1) || (at === 0 && !e.shiftKey && all.length > 1) || (at === all.length - 1 && e.shiftKey && all.length > 1)) return undefined;
    e.preventDefault();
    return all[e.shiftKey ? all.length - 1 : 0].focus();
  };
  return (
    <div className="km-stage" ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} onKeyDown={keys}>
      <Backdrop season={season} />
      <header className="km-top">
        <button type="button" className="km-round" aria-label="Leave the game. Your place is saved." onClick={onClose}><PiXBold aria-hidden="true" /></button>
        {top}
        <span className="km-gap" />
        <button type="button" className="km-round" aria-pressed={!mute} aria-label={mute ? "Turn sound on" : "Turn sound off"} onClick={onMute}>{mute ? <PiSpeakerSlashFill aria-hidden="true" /> : <PiSpeakerHighFill aria-hidden="true" />}</button>
      </header>
      <div className="km-body">{children}</div>
    </div>
  );
}

/** slides: { head, text, art, small }. */
export function Talk({ slides, last, onTap, onDone }) {
  const [i, setI] = useState(0);
  const s = slides[i];
  const end = i === slides.length - 1;
  return (
    <div className="km-veil is-clear">
      <div className="km-talk">
        <Puppet key={i} talk />
        <Board className="km-speech">{s.art}<div><h2>{s.head}</h2><p>{s.text}</p>
          {s.small && <p className="km-small">{s.small}</p>}
          <div className="km-pips" aria-hidden="true">{slides.map((_, k) => <i key={k} className={k === i ? "is-on" : ""} />)}</div>
          <button type="button" className="km-btn" onClick={() => { onTap(); if (end) onDone(); else setI(i + 1); }}>{end ? last : "Next"}</button></div></Board>
      </div>
    </div>
  );
}
