// One chapter of the module page, drawn from a `narrative` card — a port of
// the prototype's _renderSection / _renderStep (engine.js): "Chapter N of M"
// header, the steps on one side and the sticky figure (with its step dots) on
// the other. The figure itself is a plug-in from figures/registry.js.
// On phones (`reels`) the same markup is laid out by scrolly-reels.css, with
// the figure sized for each step by useReelsFit.
import { Suspense, useMemo, useRef, useState } from "react";
import { PiCaretDownBold, PiCaretUpBold } from "react-icons/pi";
import { NoteText, Term, Tokens } from "./SafeText";
import { annotationText, hasNote, linkText, NOTE_FOOT, stepBody } from "./text";
import { FIGURES } from "./figures/registry";
import useReelsFit from "./useReelsFit";
import useLandscapePhone from "./useLandscapePhone";

// The prototype's tap-to-guess (engine.js _renderTapGuess): once answered,
// every option locks, the chosen one is marked, the right one is revealed and
// the chosen option's feedback appears. Answers stay answered.
function TapGuess({ interaction, picked, onPick }) {
  const answered = picked !== undefined && picked !== null;
  const chosen = interaction.options.find((o) => o.id === picked);
  return (
    <div className="tap-guess">
      {interaction.prompt && (
        <p className="tap-guess-prompt">
          <NoteText text={interaction.prompt} />
        </p>
      )}
      <div className="tap-guess-grid">
        {interaction.options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`tap-guess-btn${picked === o.id ? " selected" : ""}${answered && o.correct ? " was-correct" : ""}`}
            disabled={answered}
            onClick={() => onPick(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className={`tap-guess-feedback${answered ? " visible" : ""}`}>{chosen ? chosen.feedback : ""}</div>
    </div>
  );
}

// Large-chart chapters (TA course) on a phone: one arrow per step. Upright,
// it hides the text so the chart can grow (the step's heading stays as a
// one-line strip). Sideways, the text is a drawer over a full-screen chart
// and the arrow pulls it up or lets it down. Steps with a guess start with
// their text showing, so the options are never hidden. The choice lasts one
// step: scrolling on resets it.
function TextToggle({ open, landscape, onToggle }) {
  return (
    <button type="button" className={`step-text-toggle${open ? "" : " is-closed"}${landscape ? " is-drawer" : ""}`} aria-expanded={open} onClick={onToggle}>
      {open ? <PiCaretDownBold aria-hidden="true" /> : <PiCaretUpBold aria-hidden="true" />}
      <span>{open ? "Hide text" : "Show text"}</span>
    </button>
  );
}

function Step({ step, index, chapterNum, chapterSlug, active, figureNote, guess, onGuess, toggle }) {
  const { paragraphs, keyWords } = useMemo(() => stepBody(step.body, step.glossary_terms), [step.body, step.glossary_terms]);
  const note = step.annotation ? annotationText(step.annotation.text) : null;

  return (
    <div
      className={`scrolly-step${active ? " is-active" : ""}${toggle && !toggle.open ? " is-text-closed" : ""}`}
      data-step-id={step.step_id}
      data-chapter={chapterSlug}
      data-step={index}
    >
      {toggle && <TextToggle open={toggle.open} landscape={toggle.landscape} onToggle={toggle.onToggle} />}
      <div className="step-badge">
        <span className="step-num">
          {chapterNum}.{index + 1}
        </span>
        {step.badge_label}
      </div>
      <h3 className="step-title">{step.heading}</h3>
      <div className="step-body">
        {paragraphs.map((tokens, i) => (
          <p key={i}>
            <Tokens tokens={tokens} />
          </p>
        ))}
      </div>
      {step.stat && (
        <div className="stat-chip">
          <NoteText text={step.stat} />
        </div>
      )}
      {keyWords.length > 0 && (
        <div className="key-words">
          <span className="key-words-label">Key word</span>
          {keyWords.map((t) => (
            <Term key={t.term} token={t} />
          ))}
        </div>
      )}
      {note && (
        <div className={`annotation annotation--${step.annotation.accent_type}`} data-annotation-for={step.step_id}>
          <span className="annotation-text">
            <Tokens tokens={linkText(note, { marks: false })} />
          </span>
        </div>
      )}
      {/* A figure can add a live line under a step (e.g. the basket's "You guessed ₹…"). */}
      {figureNote !== undefined && (
        <div className={`annotation annotation--highlight${figureNote ? "" : " is-empty"}`} data-annotation-for={step.step_id}>
          <span className="annotation-text">{figureNote}</span>
        </div>
      )}
      {step.interaction?.kind === "tap_guess" && (
        <TapGuess interaction={step.interaction} picked={guess} onPick={(id) => onGuess(step.step_id, id)} />
      )}
      {hasNote(step.body, step.stat, step.annotation?.text, step.interaction?.prompt) && <p className="step-footnote">{NOTE_FOOT}</p>}
    </div>
  );
}

export default function Chapter({ card, chapterNum, chapterCount, activeStep, direction, figureState, onFigureState, reels = false, hero, tools, pageSteps, graded }) {
  const sectionRef = useRef(null);
  const d = card.card_data || {};
  const steps = d.steps || [];
  const figure = FIGURES[d.figure?.kind];
  const bigFigure = !!figure?.big;
  const big = reels && bigFigure;
  const landscape = useLandscapePhone(big);
  // Sideways, the chart fills the screen from CSS, so the per-step fit is off.
  useReelsFit(sectionRef, reels && !(big && landscape), activeStep);
  // The step whose text the reader toggled; any other step is at its default.
  // It is kept with the step being read and the phone's way up, and counts
  // only while both still match, so scrolling on (or turning) resets it.
  const [flip, setFlip] = useState(null);
  const toggled = flip && flip.at === activeStep && flip.landscape === landscape ? flip.step : null;
  const setToggled = (i) => setFlip(toggled === i ? null : { step: i, at: activeStep, landscape });
  const textOpen = (i) => {
    const byDefault = landscape ? !!steps[i]?.interaction : true;
    return toggled === i ? !byDefault : byDefault;
  };
  const Figure = figure?.component;
  const state = figureState || {};
  const notes = figure?.stepNotes ? figure.stepNotes(state) : {};
  const guesses = state.guesses || {};
  const onGuess = (stepId, optionId) => onFigureState((current) => ({ guesses: { ...(current.guesses || {}), [stepId]: optionId } }));

  return (
    <section className={`scrolly-section${bigFigure ? " is-bigchart" : ""}${big && landscape ? " is-landscape" : ""}${big && !landscape && toggled !== null && !textOpen(toggled) ? " has-text-closed" : ""}`} id={`section-${card.slug}`} data-part={card.slug} ref={sectionRef}>
      <header className="chapter-header">
        <div className="chapter-count">
          Chapter {chapterNum} <span>of {chapterCount}</span>
        </div>
        <h2 className="chapter-title">{d.title}</h2>
        {reels && (
          <p className="reel-chapter-hint">
            {steps.length} short steps · Swipe up to start <span aria-hidden="true">↑</span>
          </p>
        )}
      </header>

      <div className="scrolly-container">
        <article className="scrolly-article">
          {steps.map((step, i) => (
            <Step
              key={step.step_id || i}
              step={step}
              index={i}
              chapterNum={chapterNum}
              chapterSlug={card.slug}
              active={activeStep === i}
              figureNote={notes[i]}
              guess={guesses[step.step_id]}
              onGuess={onGuess}
              toggle={big ? { open: textOpen(i), landscape, onToggle: () => setToggled(i) } : undefined}
            />
          ))}
        </article>

        <figure className="scrolly-figure">
          <div className="chart-header">
            <div className="chart-title-tag">
              <NoteText text={d.figure?.title} />
            </div>
            <ol className="figure-steps" aria-label="Steps in this chapter">
              {steps.map((s, i) => (
                <li
                  key={s.step_id || i}
                  data-step-dot={s.step_id}
                  title={s.badge_label}
                  className={activeStep === i ? "is-current" : activeStep !== undefined && i < activeStep ? "is-done" : undefined}
                ></li>
              ))}
            </ol>
          </div>
          <div className="viz-content">
            {Figure && (
              <Suspense fallback={null}>
                <Figure step={activeStep} direction={direction} steps={steps} state={state} onState={onFigureState} config={figure.config} hero={hero} tools={tools} pageSteps={pageSteps} graded={graded} />
              </Suspense>
            )}
          </div>
        </figure>
      </div>
    </section>
  );
}
