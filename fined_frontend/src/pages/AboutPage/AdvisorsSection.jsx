// "Guided by": FinEd's two advisors, on a dark band on the About page, between
// the founders and the experts. The two sit facing each other (portraits on
// the outer edges, a gold line drawn between them); on phones they stack.
// Who they are and their order: ADVISOR_SLUGS. Everything shown (photo, title,
// bio, LinkedIn) comes from their author records.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiLinkedinLogoFill } from "react-icons/pi";
import { ADVISOR_SLUGS, authorBlurb } from "../../lib/authorTitles";
import "./AdvisorsSection.css";

const EASE = [0.16, 1, 0.3, 1];

function fromAuthor(a) {
  const title = (a.title || "").trim();
  return {
    key: a.slug,
    name: a.name,
    title,
    image: a.image_url,
    linkedin: a.linkedin_url,
    bio: authorBlurb(a, title),
  };
}

function Advisor({ p, side, reduce }) {
  const [open, setOpen] = useState(false);
  const long = (p.bio || "").length > 260;
  const from = side === "left" ? -60 : 60;
  return (
    <motion.article
      className={`ab-adv-person ab-adv-person--${side}`}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.35 }}
    >
      <motion.div
        className="ab-adv-photo"
        variants={{ hidden: { opacity: 0, x: from }, shown: { opacity: 1, x: 0 } }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <span>{p.name[0]}</span>}
      </motion.div>
      <motion.div
        className="ab-adv-text"
        variants={{ hidden: { opacity: 0, y: 20 }, shown: { opacity: 1, y: 0 } }}
        transition={{ duration: 0.8, delay: reduce ? 0 : 0.3, ease: EASE }}
      >
        <h3>{p.name}</h3>
        {p.title && <p className="ab-adv-role">{p.title}</p>}
        {p.bio && (
          <p className={`ab-adv-bio${long && !open ? " ab-adv-bio--clamp" : ""}`}>{p.bio}</p>
        )}
        <div className="ab-adv-foot">
          {long && (
            <button type="button" className="ab-adv-more" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
              {open ? "Show less" : "Read more"}
            </button>
          )}
          {p.linkedin && (
            <a className="ab-adv-in" href={p.linkedin} target="_blank" rel="noopener" referrerPolicy="origin" aria-label={`${p.name} on LinkedIn`}>
              <PiLinkedinLogoFill aria-hidden="true" />
            </a>
          )}
        </div>
      </motion.div>
    </motion.article>
  );
}

export default function AdvisorsSection({ authors, loading }) {
  const reduce = useReducedMotion();
  const people = [...ADVISOR_SLUGS]
    .map((slug) => (authors || []).find((a) => a?.name && a.slug === slug))
    .filter(Boolean)
    .map(fromAuthor);

  if (loading || !people.length) return null;

  return (
    <section className="ab-adv" aria-labelledby="ab-adv-title">
      <div className="ab-adv-inner">
        <motion.div
          className="ab-adv-head"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <p className="ab-adv-kicker">Guided by</p>
          <h2 id="ab-adv-title" className="ab-adv-title">
            The people who <span>guide FinEd</span>
          </h2>
        </motion.div>

        <div className={`ab-adv-pair${people.length === 1 ? " ab-adv-pair--one" : ""}`}>
          {people[0] && <Advisor p={people[0]} side="left" reduce={reduce} />}
          {people.length > 1 && (
            <motion.span
              className="ab-adv-line"
              aria-hidden="true"
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 1.1, delay: reduce ? 0 : 0.4, ease: EASE }}
            />
          )}
          {people[1] && <Advisor p={people[1]} side="right" reduce={reduce} />}
        </div>
      </div>
    </section>
  );
}
