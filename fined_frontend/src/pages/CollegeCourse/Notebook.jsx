// The notebook itself: a spread per week with a spiral down the middle. Pages
// turn with buttons, tabs, arrow keys or a swipe. On phones it is a pad that
// flips over the top.
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";

const TURN = 0.75;
const wideNow = () => typeof window !== "undefined" && window.matchMedia("(min-width: 861px)").matches;

export default function Notebook({ weeks, page, onPage, half }) {
  const reduce = useReducedMotion();
  const [turn, setTurn] = useState(null); // { from, to }
  const [wide, setWide] = useState(wideNow);
  const touch = useRef(null);
  const book = useRef(null);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 861px)");
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  const go = (to) => {
    if (turn || to === page || to < 0 || to >= weeks.length) return;
    if (!reduce) setTurn({ from: page, to });
    onPage(to);
    // On a phone the arrows sit below the page, so bring the new page into view.
    const top = book.current.getBoundingClientRect().top;
    if (!wide && top < 0) window.scrollBy({ top: top - 120 });
  };
  const goRef = useRef(go);
  useEffect(() => { goRef.current = go; });
  useEffect(() => {
    const keys = (e) => {
      if (/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") goRef.current(page + 1);
      if (e.key === "ArrowLeft") goRef.current(page - 1);
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [page]);
  const fwd = turn && turn.to > turn.from;
  // While a page turns, the two halves underneath are the ones not on the leaf.
  const leftUnder = turn ? (fwd ? turn.from : turn.to) : page;
  const rightUnder = turn ? (fwd ? turn.to : turn.from) : page;
  const end = () => setTurn(null);

  return (
    <div className="mnb">
      <div className="mnb-tabs" role="tablist" aria-label="Pages of the notebook">
        {weeks.map((w, i) => <button key={w.n} type="button" role="tab" aria-selected={i === page} className={`${i === page ? "is-on" : ""}${w.next ? " is-next" : ""}`} onClick={() => go(i)}><b>{w.n}</b><span>{w.tab}</span></button>)}
      </div>
      <div className="mnb-book" ref={book} onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={(e) => { if (!touch.current || /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return; const dx = e.changedTouches[0].clientX - touch.current[0]; const dy = e.changedTouches[0].clientY - touch.current[1]; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) go(page + (dx < 0 ? 1 : -1)); }}>
        <div className="mnb-half is-left">{half(weeks[wide ? leftUnder : page], "left")}</div>
        <div className="mnb-half is-right">{half(weeks[wide ? rightUnder : page], "right")}</div>
        {turn && wide && (
          <motion.div className="mnb-leaf" aria-hidden="true" inert initial={{ rotateY: fwd ? 0 : -180 }} animate={{ rotateY: fwd ? -180 : 0 }} transition={{ duration: TURN, ease: [0.45, 0.05, 0.35, 1] }} onAnimationComplete={end}>
            <div className="mnb-half is-right is-front">{half(weeks[fwd ? turn.from : turn.to], "right", true)}</div>
            <div className="mnb-half is-left is-back">{half(weeks[fwd ? turn.to : turn.from], "left", true)}</div>
          </motion.div>
        )}
        {turn && !wide && (
          <motion.div className="mnb-pad" aria-hidden="true" inert initial={{ rotateX: 0, opacity: 1 }} animate={{ rotateX: 92, opacity: 1 }} transition={{ duration: 0.5, ease: "easeIn" }} onAnimationComplete={end}>
            <div className="mnb-half is-left">{half(weeks[turn.from], "left", true)}</div><div className="mnb-half is-right">{half(weeks[turn.from], "right", true)}</div>
          </motion.div>
        )}
        <div className="mnb-spiral" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div>
      </div>
      <div className="mnb-nav">
        <button type="button" disabled={page === 0} onClick={() => go(page - 1)}><PiCaretLeftBold aria-hidden="true" /> {page > 0 ? `Week ${weeks[page - 1].n}` : "Start"}</button>
        <span aria-live="polite">Week {weeks[page].n} of 15</span>
        <button type="button" disabled={page === weeks.length - 1} onClick={() => go(page + 1)}>{page < weeks.length - 1 ? `Week ${weeks[page + 1].n}` : "End"} <PiCaretRightBold aria-hidden="true" /></button>
      </div>
    </div>
  );
}
