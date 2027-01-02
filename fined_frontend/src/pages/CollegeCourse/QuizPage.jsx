// The weekly quiz: one question at a time, answers shown after submitting. A
// second attempt uses new numbers; the better score counts.
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { PiCheckCircleFill, PiXCircleFill } from "react-icons/pi";
import { Arjun } from "../../components/scrolly/figures/cc6Art";
import { QUIZ } from "./content/quiz";
import { useTaskTimer } from "./store";

function Options({ q, i, attempt, pick, shown, onPick }) {
  return q.options.map((o, k) => {
    const mark = shown ? (k === q.right ? " is-right" : pick === k ? " is-wrong" : "") : pick === k ? " is-on" : "";
    return <label key={o} className={`cc-option${mark}`}><input type="radio" name={`q${attempt}-${i}`} checked={pick === k} onChange={() => onPick(k)} /><b>{"ABCD"[k]}</b><span>{o}</span>{mark === " is-right" && <PiCheckCircleFill aria-label="Right answer" />}{mark === " is-wrong" && <PiXCircleFill aria-label="Your answer, not right" />}</label>;
  });
}

export default function QuizPage({ data, patch, base }) {
  useTaskTimer("quiz", patch);
  const reduce = useReducedMotion();
  const s = data.quiz || {};
  const scores = s.scores || [];
  const attempt = s.attempt || 0; // 0 = first version, 1 = second
  const picks = s.picks || {};
  const shown = !!s.shown;
  const [at, setAt] = useState(() => Math.max(0, QUIZ.findIndex((_, i) => picks[i] === undefined)));
  const answered = QUIZ.filter((_, i) => picks[i] !== undefined).length;
  const all = answered === QUIZ.length;
  const submit = () => {
    const score = QUIZ.filter((q, i) => picks[i] === q[attempt].right).length;
    patch("quiz", { scores: [...scores, score], shown: true });
    patch("done", { quiz: true });
    window.scrollTo({ top: 0 });
  };
  const retry = () => { patch("quiz", { attempt: 1, picks: {}, shown: false }); setAt(0); window.scrollTo({ top: 0 }); };

  if (shown) {
    const score = scores[scores.length - 1];
    return (
      <div className="cc-wrap cc-narrow">
        <section className="cc-score" role="status">
          <svg viewBox="-70 -232 140 236" aria-hidden="true"><Arjun mood="happy" arms={score >= 7 ? "up" : "down"} /></svg>
          <div><h1><strong>{score}</strong> out of 10</h1>
            <div className="cc-score-dots" aria-hidden="true">{QUIZ.map((q, i) => <i key={i} className={picks[i] === q[attempt].right ? "is-right" : "is-wrong"}>{i + 1}</i>)}</div>
            <p>{scores.length === 2 ? `First attempt ${scores[0]}, second attempt ${scores[1]}. Your mark is ${Math.max(...scores)}.` : "Read the notes under each question. They say why."}</p>
            <div className="cc-row"><Link className="cc-btn is-gold" to={`${base}/game`}>Go to the game</Link>{scores.length < 2 && <button type="button" className="cc-btn is-clear" onClick={retry}>Use my second attempt</button>}</div></div>
        </section>
        <ol className="cc-quiz">{QUIZ.map((both, i) => <li key={i} className="cc-card"><fieldset disabled><legend><b>{i + 1}</b> {both[attempt].text}</legend><Options q={both[attempt]} i={i} attempt={attempt} pick={picks[i]} shown /></fieldset><p className="cc-why">{both[attempt].why}</p></li>)}</ol>
      </div>
    );
  }
  const q = QUIZ[at][attempt];
  return (
    <div className="cc-wrap cc-narrow">
      <header className="cc-head"><h1>Ten situations</h1><p>Two attempts, and your best one counts. The second has new numbers. There is no timer.</p></header>
      <nav className="cc-tiles" aria-label="Questions">{QUIZ.map((_, i) => <button key={i} type="button" aria-current={i === at ? "step" : undefined} aria-label={`Question ${i + 1}${picks[i] === undefined ? "" : ", answered"}`} className={`${i === at ? "is-at" : ""}${picks[i] === undefined ? "" : " is-full"}`} onClick={() => setAt(i)}>{i + 1}</button>)}</nav>
      <motion.div key={`${attempt}-${at}`} className="cc-card cc-ask" initial={reduce ? false : { x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: reduce ? 0 : 0.22 }}>
        <fieldset><legend>{q.text}</legend><Options q={q} i={at} attempt={attempt} pick={picks[at]} onPick={(k) => patch("quiz", (x) => ({ picks: { ...(x.picks || {}), [at]: k } }))} /></fieldset>
      </motion.div>
      <div className="cc-row cc-ask-nav">
        <button type="button" className="cc-btn is-ghost" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <span className="cc-muted" role="status">{all ? "All ten answered" : `${answered} of 10 answered`}</span>
        {at < 9 ? <button type="button" className="cc-btn" onClick={() => setAt(at + 1)}>Next question</button> : !all && <button type="button" className="cc-btn is-ghost" onClick={() => setAt(QUIZ.findIndex((_, i) => picks[i] === undefined))}>Go to an open question</button>}
        {all && <button type="button" className="cc-btn is-gold" onClick={submit}>Submit answers</button>}
      </div>
    </div>
  );
}
