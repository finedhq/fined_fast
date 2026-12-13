// The day's article: a tab on the side of a WinterArc day page opens a small
// card for the article an admin picked for that day (picture, title, author,
// reading time). Tapping the card opens the normal article page, where reading
// it to the end earns WinterArc points (ArticleReadBonus): the once-a-day +3
// until Day 10, then the article's own points, once (per_item).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PiBookOpenTextBold, PiCheckCircleFill, PiXBold, PiArrowRightBold } from "react-icons/pi";
import "./BonusArticle.css";

export default function BonusArticle({ day, bonus }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const a = bonus?.article;
  if (!a) return null;
  // From Day 11 each article pays its own points once (per_item), any day;
  // before that the +3 was once a day, by any article or module.
  const per = !!bonus.per_item;
  const offer = per ? !bonus.earned : bonus.today && !bonus.earned;
  const tab = bonus.earned ? `+${bonus.points} earned${per ? "" : " today"}` : offer ? `Earn +${bonus.points} points` : `Day ${day}'s read`;
  const note = bonus.earned
    ? per
      ? `You've earned this article's +${bonus.points}. Still worth a read again.`
      : `You've already earned today's +${bonus.points}. Still worth a read.`
    : offer
      ? `Read it to the end for +${bonus.points} points${per ? "" : " (once a day)"}.`
      : `Day ${day}'s suggested read.`;

  return (
    <>
      <button type="button" className={`wab-tab${bonus.earned ? " is-done" : ""}`} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="wab-card">
        {bonus.earned ? <PiCheckCircleFill aria-hidden="true" /> : <PiBookOpenTextBold aria-hidden="true" />}
        <span>{tab}</span>
      </button>
      {open && (
        <>
          <div className="wab-scrim" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="wab-pop" id="wab-card" role="dialog" aria-label="Today's article">
            <div className="wab-pop-head">
              <p className="wab-kicker">{offer ? `+${bonus.points} points` : bonus.earned ? "Points earned" : "Suggested read"}</p>
              <button type="button" className="wab-close" onClick={() => setOpen(false)} aria-label="Close">
                <PiXBold />
              </button>
            </div>
            <Link className="wab-card" to={`/articles/${a.slug}`}>
              {a.image_url && <img className="wab-thumb" src={a.image_url} alt="" loading="lazy" />}
              <span className="wab-title">{a.title}</span>
              <span className="wab-meta">
                {a.author?.image_url && <img className="wab-avatar" src={a.author.image_url} alt="" />}
                {a.author?.name && <span>{a.author.name}</span>}
                {a.author?.name && a.minutes ? <span aria-hidden="true">·</span> : null}
                {a.minutes ? <span>{a.minutes} min read</span> : null}
              </span>
              {a.description && <span className="wab-desc">{a.description}</span>}
              <span className="wab-go">
                Read the article <PiArrowRightBold aria-hidden="true" />
              </span>
            </Link>
            <p className={`wab-note${bonus.earned ? " is-done" : ""}`}>{note}</p>
          </div>
        </>
      )}
    </>
  );
}
