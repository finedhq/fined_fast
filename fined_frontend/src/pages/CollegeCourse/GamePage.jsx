// The game and its worksheet: Play, Reflect, Replay, Compare, Counter, Apply. Each part
// opens when the one before it is done. Numbers are checked here; the written
// answers are for a teacher.
import { useCallback, useEffect, useState } from "react";
import { PiCheckCircleFill, PiLockSimpleFill, PiPlayFill } from "react-icons/pi";
import { inr } from "../../components/scrolly/figures/collegeW06Math";
import RoundTable from "./game/RoundTable";
import Stage, { GameTitle } from "./game/Stage";
import { Backdrop } from "./game/Mela";
import Wheel from "./game/Wheel";
import CounterStage, { RuleTable } from "./game/CounterStage";
import { BREAK_EVEN, PER_HEAD, PLANS, priceRow, ruleOf } from "./game/counterMath";
import { CLAIMS, ROUNDS, makeSpins, play, withoutCover } from "./game/wheelMath";
import { useTaskTimer } from "./store";
import "./game/game.css";

const STEPS = [["play", "Play", 15], ["reflect", "Reflect", 10], ["replay", "Replay", 15], ["compare", "Compare", 10], ["counter", "Counter", 25], ["apply", "Apply", 15]];
const MARKS = [["Questions 1 and 2", 2, "You give a reason for your choice, and more than \"it was costly\"."], ["Question 3", 2, "Your sums are right and your conclusion matches them."], ["Question 4, the three files", 3, "One mark for each claim with the right amount and reason."], ["Question 5", 2, "You say who pays the extra, and who your rule hurts."], ["Question 6", 1, "Your rule is one you could follow."]];

const text = (v) => String(v || "").trim().length >= 15;
const num = (v) => v !== undefined && v !== "" && !Number.isNaN(Number(v));
const NUMS = ["r1own", "r1none", "r2own", "r2none"];

function Text({ id, sheet, set, label, rows = 3, done }) {
  return <label className="cc-field"><span>{label}</span><textarea rows={rows} value={sheet[id] || ""} readOnly={done} onChange={(e) => set({ [id]: e.target.value })} /></label>;
}
function Money({ id, sheet, set, label, done, answer }) {
  const ok = Number(sheet[id]) === answer;
  return (
    <label className={`cc-field cc-money${done ? (ok ? " is-ok" : " is-no") : ""}`}><span>{label}</span>
      <span className="cc-money-in">₹<input type="text" inputMode="numeric" value={num(sheet[id]) ? Number(sheet[id]).toLocaleString("en-IN") : ""} readOnly={done} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 9); set({ [id]: d === "" ? "" : Number(d) }); }} /></span>
      {done && <small>{ok ? "Right" : `It should be ${inr(answer)}`}</small>}
    </label>
  );
}

// The fair's poster on the page. Play opens the full-screen game.
function Poster({ round, state, run, onPlay, onNext }) {
  const q = state.q || 0;
  return (
    <section className="cc-poster">
      <Backdrop season={[3, 2, 1][round - 1]} />
      <div className="cc-poster-wheel"><Wheel angle={0} /></div>
      <div className="cc-poster-in"><GameTitle small />
        {round === 3 ? <><p>{state.at === "end" ? `Your counter is closed. Your rule was: ${ruleOf(state.rule).name.toLowerCase()}.` : "Round 3. Turn the stall around: set the price, share the risk, and decide what to do about hidden illness."}</p><button type="button" className="km-btn is-big" onClick={onPlay}>{state.at === "end" ? "See the ending again" : <><PiPlayFill aria-hidden="true" />&nbsp;{state.at ? "Continue" : "Play round 3"}</>}</button></>
          : run ? <><p>Round {round} is over. Arjun {run.money < 0 ? "owes" : "has"} <strong>{inr(Math.abs(run.money))}</strong>.</p><div className="cc-row"><button type="button" className="km-btn" onClick={onNext}>Go to the questions</button><button type="button" className="cc-poster-link" onClick={onPlay}>See the ending again</button></div></>
          : <><p>{round === 1 ? "Keep Arjun's money safe for three years. Buy cover, spin the wheel, pay the bills." : "Round 2. Less money, his mother to look after, and one big loss that is certain."}</p><button type="button" className="km-btn is-big" onClick={onPlay}><PiPlayFill aria-hidden="true" />&nbsp;{state.seed != null ? `Continue, spin ${Math.min(q + 1, 12)} of 12` : `Play round ${round}`}</button></>}
      </div>
    </section>
  );
}

export default function GamePage({ data, patch }) {
  useTaskTimer("game", patch);
  const g = data.game || {};
  const sheet = data.sheet || {};
  const done = !!sheet.submitted;
  const set = (p) => patch("sheet", p);
  const saveRound = (r) => (p) => patch("game", (x) => ({ [r]: { ...(x[r] || {}), ...p } }));
  const over = (r) => (g[r]?.q || 0) >= 12;
  const g3 = g[3] || {};
  const run = (r) => (over(r) ? play(makeSpins(g[r].seed, ROUNDS[r].certain), g[r].years, ROUNDS[r].save) : null);
  const r1 = run(1);
  const r2 = run(2);
  const ok = {
    play: !!r1,
    reflect: text(sheet.q1) && text(sheet.q2),
    replay: !!r2,
    compare: NUMS.every((k) => num(sheet[k])) && text(sheet.q3),
    counter: g3.at === "end" && CLAIMS.every((c) => (g3.files || []).includes(c.id)),
    apply: text(sheet.qh) && text(sheet.q6),
  };
  const openUpTo = STEPS.findIndex(([id]) => !ok[id]);
  const last = openUpTo === -1 || done ? STEPS.length - 1 : openUpTo;
  // Local preview only: ?round=3 opens the counter without playing rounds 1 and 2.
  const [tab, setTab] = useState(() => (import.meta.env.DEV && window.location.search === "?round=3" ? "counter" : STEPS[last][0]));
  const go = (id) => { setTab(id); window.scrollTo({ top: 0 }); };
  const answers = r1 && r2 ? { r1own: r1.total, r1none: withoutCover(makeSpins(g[1].seed, false)), r2own: r2.total, r2none: withoutCover(makeSpins(g[2].seed, true)) } : {};
  const right = done ? NUMS.filter((k) => Number(sheet[k]) === answers[k]).length + CLAIMS.filter((c) => Number(sheet[`c${c.id}`]) === c.answer).length : 0;
  const nextBtn = (id, label) => <button type="button" className="cc-btn" disabled={!ok[tab]} onClick={() => go(id)}>{label}</button>;
  const [stage, setStage] = useState(false);
  const close = useCallback(() => setStage(false), []);
  // The sign lettering is loaded for this page only.
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Shrikhand&display=swap";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
  const round = { replay: 2, counter: 3 }[tab] || 1;
  // Arjun joins the student's counter only if he had health cover in round 1.
  const arjunIn = (g[1]?.years || []).some((y) => y.includes("basic") || y.includes("full"));
  const leave = () => { setStage(false); if (round === 3) window.scrollTo({ top: 0 }); else go(round === 1 ? "reflect" : "compare"); };
  const hint = !ok[tab] && !done && <p className="cc-muted">Answer every box to go on. A sentence or two is enough to start.</p>;

  return (
    <div className="cc-wrap">
      <header className="cc-head is-game"><h1>Game and worksheet</h1><p>Run Arjun's money for three years, twice. Then run the insurance counter yourself. Six questions use your own results. Everything saves as you go.</p></header>
      <ol className="cc-steps">{STEPS.map(([id, label, min], i) => <li key={id}><button type="button" aria-current={tab === id ? "step" : undefined} className={tab === id ? "is-on" : ""} disabled={i > last} onClick={() => go(id)}>{ok[id] ? <PiCheckCircleFill aria-hidden="true" /> : i > last ? <PiLockSimpleFill aria-hidden="true" /> : <b>{i + 1}</b>}<span>{label}</span><small>{min} min</small></button></li>)}</ol>

      {tab === "counter" && <Poster round={3} state={g3} onPlay={() => setStage(true)} />}
      {(tab === "play" || tab === "replay") && <Poster round={round} state={g[round] || {}} run={round === 1 ? r1 : r2} onPlay={() => setStage(true)} onNext={leave} />}
      {stage && round === 3 && <CounterStage data={g3} sheet={sheet} setSheet={set} arjunIn={arjunIn} mute={!!g.mute} onMute={() => patch("game", (x) => ({ mute: !x.mute }))} onSave={saveRound(3)} onClose={close} onDone={leave} />}
      {stage && round !== 3 && <Stage key={round} round={round} data={g[round] || {}} mute={!!g.mute} onMute={() => patch("game", (x) => ({ mute: !x.mute }))} onSave={saveRound(round)} onClose={close} onDone={leave} />}

      {tab === "reflect" && r1 && (
        <div className="cc-card cc-sheet">
          <h2>Look back at round 1</h2>
          <RoundTable run={r1} years={g[1].years} />
          <Text id="q1" sheet={sheet} set={set} done={done} label="1. Which cover did you skip in round 1, and why?" />
          <Text id="q2" sheet={sheet} set={set} done={done} label="2. Which event cost you the most? How much did you pay, and how much did insurance pay?" />
          {hint}<div className="cc-row">{nextBtn("replay", "Save and play round 2")}</div>
        </div>
      )}

      {tab === "compare" && r1 && r2 && (
        <div className="cc-card cc-sheet">
          <h2>Compare your two rounds</h2>
          <details className="cc-details" open><summary>Round 1 results</summary><RoundTable run={r1} years={g[1].years} /></details>
          <details className="cc-details" open><summary>Round 2 results</summary><RoundTable run={r2} years={g[2].years} /></details>
          <h3>3. What did insurance cost or save you?</h3>
          <p>For each round, add the price of your cover for all three years and the bills Arjun paid himself. Then add up all the bills as if he had no cover. Leave out the interest on any debt.</p>
          <div className="cc-nums">
            <Money id="r1own" sheet={sheet} set={set} done={done} answer={answers.r1own} label="Round 1: cover + bills he paid" />
            <Money id="r1none" sheet={sheet} set={set} done={done} answer={answers.r1none} label="Round 1: all bills, no cover" />
            <Money id="r2own" sheet={sheet} set={set} done={done} answer={answers.r2own} label="Round 2: cover + bills he paid" />
            <Money id="r2none" sheet={sheet} set={set} done={done} answer={answers.r2none} label="Round 2: all bills, no cover" />
          </div>
          <Text id="q3" sheet={sheet} set={set} done={done} label="Look at a year when nothing bad happened. Was the cover a waste? Use these four numbers." />
          {hint}<div className="cc-row">{nextBtn("counter", "Save and run the counter")}</div>
        </div>
      )}

      {tab === "counter" && ok.counter && (
        <div className="cc-card cc-sheet">
          <h2>What you decided</h2>
          <dl className="cc-decided"><div><dt>Year 1, price</dt><dd>{inr(g3.price)}*, and the money falls short in {priceRow(g3.price).short} years of 100</dd></div><div><dt>Year 2, risk</dt><dd>{PLANS.find((x) => x.id === g3.plan).name}, short in {PLANS.find((x) => x.id === g3.plan).short} years of 100</dd></div><div><dt>Year 3, hidden illness</dt><dd>{ruleOf(g3.rule).name}, short in {ruleOf(g3.rule).short} years of 100</dd></div></dl>
          <h3>4. Your three files</h3>
          <div className="cc-table-wrap"><table className="cc-table is-full"><thead><tr><th>Claim</th><th>You paid</th><th>Right amount</th><th>Your reason</th></tr></thead><tbody>{CLAIMS.map((c) => <tr key={c.id}><td>{c.title}</td><td className={Number(sheet[`c${c.id}`]) === c.answer ? "" : "is-red"}>{inr(Number(sheet[`c${c.id}`]))}</td><td>{inr(c.answer)}</td><td>{sheet[`w${c.id}`]}</td></tr>)}</tbody></table></div>
          <div className="cc-row">{nextBtn("apply", "Go to the last questions")}</div>
        </div>
      )}

      {tab === "apply" && (
        <div className="cc-card cc-sheet">
          <h2>Use it</h2>
          {g3.rule && <><h3>5. Who pays for a hidden illness?</h3><RuleTable rule={g3.rule} page />
            <p>At your counter, one person's cover costs about {inr(BREAK_EVEN)}* a year. With the hidden illnesses it costs about {inr(Math.round(PER_HEAD / 10) * 10)}*.</p></>}
          <Text id="qh" sheet={sheet} set={set} done={done} rows={4} label={`Who pays the extra ${inr(Math.round((PER_HEAD - BREAK_EVEN) / 10) * 10)}? Which rule would you choose now, and who does it hurt?`} />
          <Text id="q6" sheet={sheet} set={set} done={done} rows={2} label="6. Write one rule about insurance for your money plan." />
          {!done && <>
            {hint}
            <p><strong>You can submit this once.</strong> Check your sums in Compare first.</p>
            <div className="cc-row"><button type="button" className="cc-btn" disabled={!Object.values(ok).every(Boolean)} onClick={() => { set({ submitted: true }); patch("done", { game: true }); }}>Submit the worksheet</button></div>
          </>}
          {done && <div className="cc-result" role="status"><h3>Submitted</h3><p><strong>{right} of 7 amounts are right.</strong> Look in Compare and Counter. A teacher reads your written answers and gives the marks out of 10.</p>
            <table className="cc-table"><thead><tr><th>What is marked</th><th>Marks</th><th>Full marks look like</th></tr></thead><tbody>{MARKS.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table>
            <div className="cc-row"><button type="button" className="cc-btn is-ghost" onClick={() => go("compare")}>See my amounts</button></div></div>}
        </div>
      )}
    </div>
  );
}
