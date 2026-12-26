// WinterArc Day 29 v2 Chapter 3 — "Build your plan", drawn and animated with
// motion. The reader sets money in and a savings share, one goal with a date,
// and how a fall would feel; the plan card springs together and downloads as
// a PNG (planCard.js). Starts from the path picked in Chapter 2. Saved as
// state.plan, in this browser tab only. No marks.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { PiAirplaneTiltFill, PiBookOpenFill, PiChartPieSliceFill, PiDownloadSimpleBold, PiLaptopFill, PiMinusBold, PiPlusBold, PiTargetFill, PiUmbrellaFill, PiWalletFill } from "react-icons/pi";
import Donut from "./Donut";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr, moneyPlan } from "./winterarcDays1630Math";

const ICON = { plane: PiAirplaneTiltFill, book: PiBookOpenFill, laptop: PiLaptopFill };
const START = { pocket: 3000, intern: 15000, salary: 45000 };

export default function PlanBuilder({ step, state = {}, onState, config: c, pageSteps }) {
  const at = stepAt(step, 2);
  const s = state.plan || {};
  const save = saver(onState, "plan");
  const reduce = useReducedMotion();
  const [pic, setPic] = useState(null); // {url, sig}: the last picture made
  const income = s.income ?? START[pageSteps?.[c.pathsChapter]?.paths?.path] ?? c.startIncome;
  const share = s.share ?? 20;
  const goal = c.goals.find((x) => x.id === s.goal) || c.goals[0];
  const months = s.months ?? 12;
  const comfort = c.comfort.find((x) => x.id === s.comfort) || c.comfort[1];
  const p = moneyPlan({ income, share, cost: goal.cost, months });
  const GoalIcon = ICON[goal.icon];
  const i = c.incomes.indexOf(income);
  const sig = [income, share, goal.id, months, comfort.id].join();
  // a changed plan makes the last picture stale, so it's hidden
  const url = pic?.sig === sig ? pic.url : null;
  useEffect(() => () => pic && URL.revokeObjectURL(pic.url), [pic]);

  const jar = p.left > 0 ? `${inr(p.left)} a month` : "Starts after the goal";
  const rows = [
    ["Money in", `${inr(income)} a month`],
    ["Saved on day one", `${inr(p.save)} a month (${share}%)`, `${inr(p.needs)} for needs, ${inr(p.wants)} for wants`],
    [`Goal: ${goal.label.toLowerCase()}`, `${inr(goal.cost)} in ${months} months`, p.left < 0 ? `Needs ${inr(p.goal)} a month: ${inr(-p.left)} too much for now` : `${inr(p.goal)} a month`],
    ["Emergency jar", jar, `Target ${inr(p.target)}, three months of needs${p.jarMonths ? `. Full in ${p.jarMonths} months` : ""}`],
    ["Money for 10+ years away", `${comfort.equity}% shares, ${100 - comfort.equity}% debt*`, "Once the emergency jar is full"],
    ["Check it again", "Every six months, or when pay changes"],
  ];
  const download = async () => {
    const { drawPlanCard } = await import("./planCard");
    const blob = await drawPlanCard(rows);
    if (!blob) return;
    const href = URL.createObjectURL(blob);
    setPic({ url: href, sig });
    const a = document.createElement("a");
    a.href = href;
    a.download = "my-money-plan.png";
    a.click();
  };
  let out;
  if (at === 0) out = fill(c.texts.split, { s: inr(p.save), n: inr(p.needs), w: inr(p.wants) });
  else if (at === 1) out = p.left < 0 ? fill(c.texts.short, { g: inr(p.goal), x: inr(-p.left) }) : p.left === 0 ? fill(c.texts.exact, { g: inr(p.goal) }) : fill(c.texts.fits, { g: inr(p.goal), l: inr(p.left) });
  else out = url ? c.texts.saved : c.texts.done;

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk29-stage">
        {at === 0 && (
          <Donut size={170} value={p.save} format={(v) => inr(Math.round(v / 10) * 10)} sub="saved" total={income} parts={[{ id: "n", value: p.needs, tone: "debt", label: "Needs" }, { id: "w", value: p.wants, tone: "gold", label: "Wants" }, { id: "s", value: p.save, tone: "cash", label: "Saved" }]} />
        )}
        {at === 1 && (
          <div className="wk29-road" role="img" aria-label={`${goal.label}, ${inr(goal.cost)} in ${months} months`}>
            <motion.span key={goal.id} className="wk29-goal" initial={reduce ? false : { scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={reduce ? NONE : SPRING}><GoalIcon aria-hidden="true" /></motion.span>
            <div className="wk29-coins">
              {Array.from({ length: months }, (_, k) => (
                <motion.i key={`${goal.id}-${months}-${k}`} className={p.left < 0 ? "is-short" : ""} initial={reduce ? false : { y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: k * 0.03 }} />
              ))}
            </div>
            <div className="wk28-sale">
              <span>Price* <b>{inr(goal.cost)}</b></span>
              <span className="is-tax">Each month <b><Num value={p.goal} format={(v) => inr(Math.round(v))} /></b></span>
            </div>
          </div>
        )}
        {at === 2 && (
          <motion.div className="wk29-card" key={sig} initial={reduce ? false : { rotate: -2, scale: 0.97 }} animate={{ rotate: 0, scale: 1 }} transition={reduce ? NONE : SPRING}>
            <strong>My money plan</strong>
            <span><PiWalletFill aria-hidden="true" /> <b>{inr(income)}</b> in, <b>{inr(p.save)}</b> saved on day one</span>
            <span><PiTargetFill aria-hidden="true" /> {goal.label}: <b>{inr(p.goal)}</b> × {months} months{p.left < 0 ? " (too much for now)" : ""}</span>
            <span><PiUmbrellaFill aria-hidden="true" /> Jar to <b>{inr(p.target)}</b>: {jar.toLowerCase()}</span>
            <span><PiChartPieSliceFill aria-hidden="true" /> 10+ years: <b>{comfort.equity}%</b> shares, <b>{100 - comfort.equity}%</b> debt*</span>
          </motion.div>
        )}
      </div>
      {at === 0 && (
        <>
          <div className="wf-stepper" role="group" aria-label="Money in each month">
            <span className="wf-stepper-label">Money in</span>
            <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="Less money in" disabled={i <= 0} onClick={() => save({ income: c.incomes[i - 1] })}><PiMinusBold aria-hidden="true" /></motion.button>
            <strong>{inr(income)}</strong>
            <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="More money in" disabled={i === c.incomes.length - 1} onClick={() => save({ income: c.incomes[i + 1] })}><PiPlusBold aria-hidden="true" /></motion.button>
          </div>
          <Seg label="Share saved" value={share} onPick={(v) => save({ share: v })} options={c.shares.map((v) => ({ id: v, label: `Save ${v}%` }))} />
        </>
      )}
      {at === 1 && (
        <>
          <Seg label="Goal" value={goal.id} onPick={(v) => save({ goal: v })} options={c.goals.map((x) => ({ id: x.id, label: x.label }))} />
          <Seg label="When" value={months} onPick={(v) => save({ months: v })} options={c.dates.map((m) => ({ id: m, label: `${m} months` }))} />
        </>
      )}
      {at === 2 && (
        <>
          <p className="wk29-ask">If shares fell 20% in a year…</p>
          <Seg label="If shares fell 20%" value={comfort.id} onPick={(v) => save({ comfort: v })} options={c.comfort.map((x) => ({ id: x.id, label: x.label }))} />
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} onClick={download}><PiDownloadSimpleBold aria-hidden="true" /> Download my plan</motion.button>
          {url && <img className="wk29-img" src={url} alt="Your money plan card" />}
        </>
      )}
      <AnimatePresence mode="wait">
        <motion.p key={out} className={`wf-out${at === 1 && p.left < 0 ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {out}
        </motion.p>
      </AnimatePresence>
      <p className="wf-foot">{c.foot}</p>
    </div>
  );
}
