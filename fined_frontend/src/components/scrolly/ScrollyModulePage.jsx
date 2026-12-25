// The v2 module page: ONE long scroll that reproduces the prototype
// (fined-scrolly/module-1-market), drawn from the module's cards in order.
// Used for every new-course module — there is no per-module page code; a
// module is just its cards (plus a figure plug-in when it has a new visual).
//
//   hero card        -> top bar title + hero with warm-up
//   narrative cards  -> chapters (also the chapter bar in the top bar)
//   model cards      -> hands-on tool (tools/registry.js)
//   quiz cards       -> prototype-style quick checks
//   completion card  -> completion + confetti
//
// Each part is saved to the learner's account as it is finished (see
// savedAnswers.js for what and when); on return, saved answers are shown as
// answered (decision 7f). `preview` (admin): starts empty, saves nothing;
// `embedded` (admin card preview): no top bar, and the window isn't scrolled.
// `onSignup` (visitor trying a module, used with `preview`): the completion's
// "Up next" box asks them to sign up.
// `story` (the public /try story, pages/TryModule/TryStory.jsx, with `preview`):
// { tag, end, signupLabel, onProgress }: no module tour, points instead of
// FinCoins, `tag` in the top bar and `end` under the sign-up box; onProgress
// gets { reached, checks, points } as the visitor moves on (for analytics).
// `challenge` (a WinterArc day, pages/WinterArc/WinterArcDay.jsx): questions
// are marked by the server through challenge.onAnswer, nothing is saved
// through the course endpoint, the page counts points instead of FinCoins,
// and challenge.done replaces the completion screen.
// A graded course module (bundle.graded, useCourseMarking.js): the server marks
// each try at a quick check (FinCoins 10 / 5 / 2); everything else is saved as
// usual, and only the questions pay.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Topbar from "./Topbar";
import Hero from "./Hero";
import Chapter from "./Chapter";
import Checkpoint from "./Checkpoint";
import Completion from "./Completion";
import { arcCard } from "./arc";
import GlossaryTooltip from "./GlossaryTooltip";
import ModuleTour from "./ModuleTour";
import { tourSeen, tourSteps } from "./tourSteps";
import useStepObserver from "./useStepObserver";
import { EMPTY_PAGE_STATE, clearPageState, loadPageState, savePageState } from "./pageState";
import { mergePages, pageFromSaved } from "./savedAnswers";
import useSaveProgress from "./useSaveProgress";
import useCourseMarking, { COIN_UNIT } from "./useCourseMarking";
import { earnedStars, maxStars as moduleMaxStars, openParts, partDone, testScore } from "./progress";
import { retakeTest } from "../../services/api";
import { scrollToElement } from "./scroll";
import { TOOLS } from "./tools/registry";
import { FIGURES } from "./figures/registry";
import useReelsLayout from "./useReelsLayout";
import { BonusLine, BonusToast } from "../../pages/WinterArc/CrossSell";
import { useContentBonus } from "../../pages/WinterArc/crossSellUtils";
import "./scrolly.css";
import "./scrolly-app.css";
import "./scrolly-blocks.css";
import "./scrolly-winterarc.css";
import "./scrolly-winterarc-815.css";
import "./scrolly-winterarc-1630.css";
import "./scrolly-reels.css";
import "./scrolly-tour.css";
import "./scrolly-bigchart.css";
import "./scrolly-ta.css";

export default function ScrollyModulePage({ bundle, focusSlug, email, preview = false, embedded = false, backTo: backToOverride, onSignup, challenge, story }) {
  const rootRef = useRef(null);
  const moduleId = bundle.module_id;
  // Phones get the Reels layout (scrolly-reels.css): the whole page snaps a
  // screen at a time, so <html> carries a class while this page is open.
  const reels = useReelsLayout(embedded);
  useEffect(() => {
    if (!reels) return undefined;
    document.documentElement.classList.add("nc-snap-reels");
    return () => document.documentElement.classList.remove("nc-snap-reels");
  }, [reels]);

  // A graded module: once a question is finished, its answer goes into the
  // page state like any other answer, so it's saved and shown the usual way.
  const setPageRef = useRef(null);
  const onFinished = useCallback(
    (card, answer) => setPageRef.current?.((p) => ({ ...p, checks: { ...p.checks, [card.slug]: answer } })),
    []
  );
  const marking = useCourseMarking(bundle, !preview && !challenge && !onSignup && !!email, onFinished);
  const bundleCards = marking ? marking.cards : bundle.cards;
  const cards = useMemo(() => [...(bundleCards || [])].sort((a, b) => a.order_index - b.order_index), [bundleCards]);
  const hero = cards.find((c) => c.card_template === "hero");
  const chapters = useMemo(() => cards.filter((c) => c.card_template === "narrative"), [cards]);
  // A module whose chapters use a large-chart figure (the TA course) gets the
  // large-chart layout everywhere, its tap-the-chart questions included.
  const bigCharts = useMemo(() => chapters.some((c) => FIGURES[c.card_data?.figure?.kind]?.big), [chapters]);
  const chapterLinks = useMemo(() => chapters.map((c) => ({ slug: c.slug, title: c.card_data?.title || c.title })), [chapters]);
  const maxStars = challenge ? challenge.maxPoints : marking ? marking.maxCoins : moduleMaxStars(cards);
  const unit = challenge || story ? "points" : COIN_UNIT;

  // The learner's saved answers, with this tab's in-progress state on top.
  // (A WinterArc day never restores quick-check picks from this tab: only
  // the server says which questions are finished.)
  // (A graded module's quick-check picks only come from the server too.)
  const [page, setPage] = useState(() => {
    const start = preview
      ? { ...EMPTY_PAGE_STATE }
      : mergePages(pageFromSaved(cards), challenge || marking ? { ...loadPageState(moduleId), checks: {} } : loadPageState(moduleId));
    if (marking) {
      // Finished on the server but not saved to the course yet (a save that
      // failed): saved now through the usual route
      cards.forEach((c) => {
        const q = marking.questions[c.card_id];
        if (q?.finished && q.answer != null && start.checks[c.slug] == null) start.checks = { ...start.checks, [c.slug]: q.answer };
      });
    }
    return start;
  });
  useEffect(() => {
    setPageRef.current = setPage;
  }, []);
  useEffect(() => {
    if (!preview) savePageState(moduleId, page);
  }, [moduleId, page, preview]);

  // Parts the reader has reached: the hero once any chapter is being read, a
  // chapter once its last step is, the completion screen once it's in view.
  const [reached, setReached] = useState({});
  const markReached = (slug) => setReached((r) => (r[slug] ? r : { ...r, [slug]: true }));
  const lastStep = useMemo(() => Object.fromEntries(chapters.map((c) => [c.slug, (c.card_data?.steps || []).length - 1])), [chapters]);

  // Save each finished part; `saved` = the cards with this visit's saves applied.
  // With no chapters (the Module 12 test), the warm-up counts as reached once
  // the first question is answered.
  const heroByQuestion = !chapters.length && hero && Object.keys(page.checks || {}).length > 0;
  const heroSlug = heroByQuestion ? hero.slug : null;
  const reachedNow = useMemo(() => (heroSlug && !reached[heroSlug] ? { ...reached, [heroSlug]: true } : reached), [reached, heroSlug]);
  const saved = useSaveProgress({ cards, page, reached: reachedNow, email, enabled: !preview && !challenge });
  const stars = challenge ? challenge.points : marking ? marking.coins : earnedStars(saved, page);
  // WinterArc points for finishing a course module (not a WinterArc day, a
  // preview or a visitor's try): collected once the completion is reached
  const completionSlug = cards.find((c) => c.card_template === "completion")?.slug;
  const moduleFinished = !!completionSlug && !!reached[completionSlug];
  const bonus = useContentBonus("module", moduleId, moduleFinished, !preview && !onSignup && !challenge && !!email);
  const open = openParts(saved, page);
  const test = testScore(saved, page);

  const onStoryProgress = story?.onProgress;
  useEffect(() => {
    onStoryProgress?.({ reached, checks: page.checks, points: stars });
  }, [onStoryProgress, reached, page.checks, stars]);

  // Retake the course test: the server clears the answers (never paying stars
  // twice), then the page reloads from the top with the questions open again.
  const [retakeError, setRetakeError] = useState(null);
  const retake = async () => {
    setRetakeError(null);
    try {
      await retakeTest(moduleId);
      clearPageState(moduleId);
      window.location.reload();
    } catch (err) {
      setRetakeError(err?.response?.data?.detail || err?.message || "Couldn't start the test again. Please try again.");
    }
  };
  // WinterArc: quiz cards with a ticket_id are answered inside a figure (the
  // Day 7 complaint desk); the figure gets each one's card and server state.
  const graded = challenge
    ? {
        onAnswer: challenge.onAnswer,
        tickets: Object.fromEntries(
          cards.filter((c) => c.card_template === "quiz" && c.card_data?.ticket_id).map((c) => [c.card_data.ticket_id, { card: c, q: challenge.questions[c.card_id] }])
        ),
      }
    : null;
  // A module without chapters (the Module 12 test) shows progress by question.
  const questions = chapters.length ? [] : saved.filter((c) => c.card_template === "quiz").map((c) => ({ slug: c.slug, answered: partDone(c, page) }));

  // `patch` is an object, or a function of that part's latest state (so quick
  // repeated taps or slider moves never work from a stale value).
  const patchPart = (group, slug) => (patch) =>
    setPage((p) => {
      const current = p[group]?.[slug] || {};
      const next = typeof patch === "function" ? patch(current) : patch;
      return { ...p, [group]: { ...p[group], [slug]: { ...current, ...next } } };
    });

  // Which step is being read in each chapter: { [chapterSlug]: { step, direction } }
  const [active, setActive] = useState({});
  // In Reels each step is a full-screen panel, so a thin line just below the
  // middle of the screen says which one is showing.
  useStepObserver(
    rootRef,
    ({ chapter, step, direction }) => {
      setActive((a) => (a[chapter]?.step === step ? a : { ...a, [chapter]: { step, direction } }));
      if (hero) markReached(hero.slug);
      if (step === lastStep[chapter]) markReached(chapter);
    },
    `${moduleId}:${reels}`,
    reels ? { rootMargin: "-58% 0px -41% 0px", threshold: 0 } : undefined
  );

  // Open at the top (decision 7f); a link to a specific part jumps there.
  const focusRef = useRef(focusSlug);
  const embeddedRef = useRef(embedded);
  useEffect(() => {
    if (embeddedRef.current) return;
    // Instant, not smooth: the site sets smooth scrolling on <html>, which
    // would otherwise animate a deep link all the way down the page.
    window.scrollTo({ top: 0, behavior: "instant" });
    const slug = focusRef.current;
    if (slug && slug !== hero?.slug) {
      const el = rootRef.current?.querySelector(`[data-part="${CSS.escape(slug)}"]`);
      if (el) el.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [moduleId, hero?.slug]);

  // First-visit tour (ModuleTour.jsx): opens by itself once per browser when
  // the page opens at the top; the top bar's "?" replays it.
  // The open tour: its steps and the layout they were picked for (a phone
  // turned sideways into the desktop layout simply drops it).
  const [tour, setTour] = useState(null);
  const openTour = () => setTour({ reels, steps: tourSteps(rootRef.current, reels) });
  const openedAtTop = !focusSlug || focusSlug === hero?.slug;
  useEffect(() => {
    if (embedded || story || !openedAtTop || !hero || tourSeen()) return undefined;
    const t = setTimeout(() => setTour({ reels, steps: tourSteps(rootRef.current, reels) }), 900); // let the page settle first
    return () => clearTimeout(t);
  }, [embedded, story, openedAtTop, hero, moduleId, reels]);

  const backTo = backToOverride || (bundle.course_slug ? `/courses/${bundle.course_slug}` : "/courses");
  const firstSection = chapters[0] ? `#section-${CSS.escape(chapters[0].slug)}` : ".scrolly-section, .checkpoint-section";
  const nextSlug = bundle.nextModuleFirstCard?.cardSlug || bundle.nextModuleFirstCard?.cardId;
  const goToPart = (slug) => scrollToElement(rootRef.current?.querySelector(`[data-part="${CSS.escape(slug)}"]`));

  const part = (card) => {
    switch (card.card_template) {
      case "hero":
        return (
          <Hero
            key={card.card_id}
            card={card}
            maxStars={maxStars}
            answers={page.hero || {}}
            onAnswer={(a) => setPage((p) => ({ ...p, hero: { ...p.hero, ...a } }))}
            firstSectionSelector={firstSection}
            rootRef={rootRef}
            unit={unit}
          />
        );
      case "narrative":
        return (
          <Chapter
            key={card.card_id}
            card={card}
            chapterNum={chapters.indexOf(card) + 1}
            chapterCount={chapters.length}
            activeStep={active[card.slug]?.step}
            direction={active[card.slug]?.direction}
            figureState={page.steps[card.slug]}
            onFigureState={patchPart("steps", card.slug)}
            reels={reels}
            hero={{ answers: page.hero || {}, poll: hero?.card_data?.poll }}
            tools={page.tools}
            pageSteps={page.steps}
            graded={graded}
          />
        );
      case "model": {
        const Tool = TOOLS[card.card_data?.model_kind]?.component;
        return (
          <section key={card.card_id} className="tool-section" id={`tool-${card.slug}`} data-part={card.slug}>
            <div className="tool-mount">
              {Tool && <Tool card={card} state={page.tools[card.slug]} onState={patchPart("tools", card.slug)} heroAmount={page.hero?.amount} />}
            </div>
          </section>
        );
      }
      case "quiz":
        // a ticket answered inside the complaint desk figure, not on its own
        if (challenge && card.card_data?.ticket_id) return null;
        if (challenge) {
          return (
            <Checkpoint
              key={card.card_id}
              card={card}
              picked={card.status === "completed" ? card.userAnswer : null}
              onPick={(answer) => challenge.onAnswer(card, answer)}
              challenge={challenge.questions[card.card_id]}
            />
          );
        }
        if (marking && marking.questions[card.card_id]) {
          const q = marking.questions[card.card_id];
          return (
            <Checkpoint
              key={card.card_id}
              card={card}
              picked={q.finished ? card.userAnswer ?? page.checks[card.slug] ?? q.answer : null}
              onPick={(answer) => marking.onAnswer(card, answer)}
              challenge={{ ...q, unit: COIN_UNIT }}
            />
          );
        }
        return (
          <Checkpoint
            key={card.card_id}
            card={card}
            picked={page.checks[card.slug]}
            unit={unit}
            onPick={(optionId) => setPage((p) => ({ ...p, checks: { ...p.checks, [card.slug]: optionId } }))}
          />
        );
      case "completion":
        // A WinterArc day: the same completion screen, in points, with the
        // day's own end (challenge.done: progress, action, back links) inside.
        if (challenge) {
          return (
            <Completion
              key={card.card_id}
              card={card}
              moduleNumber={bundle.module_order_index}
              heroPoll={hero?.card_data?.poll}
              pollChoice={page.hero?.poll}
              chipAmount={page.hero?.amount}
              arc={arcCard(card, page)}
              stars={stars}
              maxStars={maxStars}
              unit="Points"
              open={[]}
              nextHref={null}
              comingSoon={false}
              certificate={null}
              onReached={() => markReached(card.slug)}
              onGoTo={goToPart}
              onReviewTop={() => scrollToElement(rootRef.current?.querySelector(".nc-hero"))}
            >
              {challenge.done}
            </Completion>
          );
        }
        return (
          <Completion
            key={card.card_id}
            card={card}
            moduleNumber={bundle.module_order_index}
            heroPoll={hero?.card_data?.poll}
            pollChoice={page.hero?.poll}
            arc={arcCard(card, page)}
            stars={stars}
            maxStars={maxStars}
            unit={story ? "Points" : undefined}
            open={story ? [] : open}
            nextHref={nextSlug && !preview ? `/cards/${nextSlug}` : null}
            comingSoon={!nextSlug && !preview && !bundle.is_final_module}
            certificate={bundle.is_final_module && !preview && !onSignup ? { courseSlug: bundle.course_slug, courseTitle: bundle.course_title } : null}
            onSignup={onSignup}
            signupLabel={story?.signupLabel}
            test={test}
            onRetake={preview ? null : retake}
            retakeError={retakeError}
            onReached={() => markReached(card.slug)}
            onGoTo={goToPart}
            onReviewTop={() => scrollToElement(rootRef.current?.querySelector(".nc-hero"))}
          >
            {story?.end}
          </Completion>
        );
      default:
        return null; // older card types never appear in a v2 module
    }
  };

  return (
    <div className={`nc-root${reels ? " layout-reels" : ""}${bigCharts ? " charts-big" : ""}`} ref={rootRef}>
      {!embedded && (
        <Topbar
          rootRef={rootRef}
          moduleNumber={bundle.module_order_index}
          title={hero?.card_data?.short_title || bundle.module_title}
          chapters={chapterLinks}
          questions={questions}
          stars={stars}
          backTo={backTo}
          onHelp={story ? undefined : openTour}
          tag={story?.tag}
          unit={unit}
        />
      )}
      <main>
        {cards.map(part)}
        {challenge && !cards.some((c) => c.card_template === "completion") && challenge.done}
        <BonusLine bonus={bonus} what="this module" />
      </main>
      <BonusToast bonus={bonus} />
      <GlossaryTooltip scopeRef={rootRef} />
      {tour?.reels === reels && <ModuleTour rootRef={rootRef} reels={reels} steps={tour.steps} onClose={() => setTour(null)} />}
    </div>
  );
}
