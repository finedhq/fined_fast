// Modules A and B: the site's own lesson page parts (Topbar, Hero, Chapter,
// Checkpoint), fed from the JSON card files. Nothing is sent to a server.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PiCheckCircleFill } from "react-icons/pi";
import { Arjun } from "../../components/scrolly/figures/cc6Art";
import Topbar from "../../components/scrolly/Topbar";
import Hero from "../../components/scrolly/Hero";
import Chapter from "../../components/scrolly/Chapter";
import Checkpoint from "../../components/scrolly/Checkpoint";
import GlossaryTooltip from "../../components/scrolly/GlossaryTooltip";
import useStepObserver from "../../components/scrolly/useStepObserver";
import useReelsLayout from "../../components/scrolly/useReelsLayout";
import { scrollToElement } from "../../components/scrolly/scroll";
import moduleA from "./content/moduleA.json";
import moduleB from "./content/moduleB.json";
import { useTaskTimer } from "./store";
import "../../components/scrolly/scrolly-reels.css";

const MODULES = {
  a: { bundle: moduleA, tag: "Module A", next: ["module-b", "Go to Module B"], opener: { q: "Arjun paid for a year and never claimed. Did he waste the money?", said: { wasted: ["Yes, he got nothing back", "He got no money back, that is true. But he had cover for a ₹2,00,000 bill on every day of that year, and nobody could tell him in January that he would stay well."], not_wasted: ["No, he was protected all year", "That is how this module sees it too. For ₹7,500, his worst possible year cost ₹7,500. Without it, his worst year could have cost ₹2,00,000."], unsure: ["Depends on the policy", "Fair point. The cover was worth having only if the policy would have paid the bill he feared. That is why Module B reads the policy line by line."] }, none: "He got no money back, but he had cover for a ₹2,00,000 bill on every day of that year." }, learned: ["A pool turns one huge bill into a small, known price for everyone.", "You pay a little more than an equal split. In return, your worst year stays small.", "Unpaid items, a room limit and a co-pay can cut a claim. Anything above the cover limit is yours too.", "Insure what you could not pay for yourself. Save for the rest."] },
  b: { bundle: moduleB, tag: "Module B", next: ["quiz", "Take the quiz"], opener: { q: "A form asks Arjun about past illnesses. He had asthma at 15. What should he do?", said: { write: ["Write it down", "Yes. The insurer may charge more, add a wait or say no, and Arjun will know that before he pays. Four years later, his claim has nothing hidden in it."], skip: ["Leave it out", "It feels harmless, and it may even keep the price low. But old records can show it, and then the insurer can refuse the very claim he bought the policy for."], ask: ["Ask the agent", "An agent can explain the question. But Arjun signs the form, so if something is left out, it is his claim that gets refused. He should write it down."] }, none: "He should write it down. If old records show it later, the insurer can refuse his claim." }, learned: ["The policy sheet answers most questions before you buy.", "Write down past illnesses. A hidden one can cost you the claim.", "Name a nominee, and change the name when your life changes.", "After a refusal: ask why, complain to the insurer, then go to the Ombudsman."] },
};

export default function ModulePage({ id, data, patch, base }) {
  useTaskTimer(id, patch);
  const rootRef = useRef(null);
  const { bundle, tag, next, learned, opener } = MODULES[id];
  const cards = bundle.cards;
  const hero = cards.find((c) => c.card_type === "hero");
  const chapters = cards.filter((c) => c.card_type === "narrative");
  const quizzes = cards.filter((c) => c.card_type === "quiz");
  const key = `module-${id}`;
  const saved = data[key] || {};
  const checks = saved.checks || {};
  const left = quizzes.filter((c) => checks[c.slug] == null);
  const done = !!data.done?.[id];
  const reels = useReelsLayout(false);
  useEffect(() => {
    if (!reels) return undefined;
    document.documentElement.classList.add("nc-snap-reels");
    return () => document.documentElement.classList.remove("nc-snap-reels");
  }, [reels]);
  const [active, setActive] = useState({});
  useStepObserver(
    rootRef,
    ({ chapter, step, direction }) => setActive((a) => (a[chapter]?.step === step ? a : { ...a, [chapter]: { step, direction } })),
    `cc6-${id}:${reels}`,
    reels ? { rootMargin: "-58% 0px -41% 0px", threshold: 0 } : undefined,
  );
  const said = opener.said[Object.values(saved.hero || {})[0]];
  const onFigure = (slug) => (p) =>
    patch(key, (s) => {
      const now = s.figs?.[slug] || {};
      return { figs: { ...(s.figs || {}), [slug]: { ...now, ...(typeof p === "function" ? p(now) : p) } } };
    });
  const goTo = (slug) => scrollToElement(rootRef.current?.querySelector(`[data-part="${CSS.escape(slug)}"]`));

  return (
    <div className={`nc-root cc-module${reels ? " layout-reels" : ""}`} ref={rootRef}>
      <Topbar rootRef={rootRef} tag={tag} title={bundle.module.title} chapters={chapters.map((c) => ({ slug: c.slug, title: c.title }))} questions={[]} stars={0} backTo={base} />
      <main>
        <Hero card={hero} maxStars={0} answers={saved.hero || {}} onAnswer={(a) => patch(key, (s) => ({ hero: { ...(s.hero || {}), ...a } }))} firstSectionSelector=".scrolly-section" rootRef={rootRef} />
        {cards.map((card) => {
          if (card.card_type === "narrative") {
            const n = chapters.indexOf(card);
            return <Chapter key={card.slug} card={card} chapterNum={n + 1} chapterCount={chapters.length} activeStep={active[card.slug]?.step} direction={active[card.slug]?.direction} figureState={saved.figs?.[card.slug]} onFigureState={onFigure(card.slug)} reels={reels} />;
          }
          if (card.card_type === "quiz") return <Checkpoint key={card.slug} card={card} picked={checks[card.slug]} onPick={(v) => patch(key, (s) => ({ checks: { ...(s.checks || {}), [card.slug]: v } }))} />;
          return null;
        })}
        <section className="completion-section cc-finish">
          <div>
            <div className="cc-opener"><svg viewBox="-60 -232 120 236" aria-hidden="true"><Arjun mood="happy" /></svg><div><h2>Back to the first question</h2><p className="cc-opener-q">{opener.q}</p>{said && <p className="cc-opener-you">You said: <strong>{said[0]}</strong></p>}<p>{said ? said[1] : opener.none}</p></div></div>
            <h2>{done ? "Module finished" : "What to remember"}</h2>
            <ul>{learned.map((l) => <li key={l}><PiCheckCircleFill aria-hidden="true" /> {l}</li>)}</ul>
            {left.length > 0 ? (
              <div className="cc-row"><p>{left.length === 1 ? "One question is" : `${left.length} questions are`} still open.</p><button type="button" className="cc-btn" onClick={() => goTo(left[0].slug)}>Go to the question</button></div>
            ) : done ? (
              <div className="cc-row"><Link className="cc-btn" to={`${base}/${next[0]}`}>{next[1]}</Link><Link className="cc-btn is-ghost" to={base}>Back to Week 6</Link></div>
            ) : (
              <div className="cc-row"><button type="button" className="cc-btn" onClick={() => patch("done", { [id]: true })}>Finish this module</button></div>
            )}
          </div>
        </section>
      </main>
      <GlossaryTooltip scopeRef={rootRef} />
    </div>
  );
}
