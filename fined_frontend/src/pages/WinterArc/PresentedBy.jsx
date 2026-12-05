// "presented by Imagicaa | Aguafuel": the presenting partners' line, used on
// the landing hero, prize box, hub, join page, popup and dashboard cards.
// Partner details and the on/off switch live in winterarcConfig.js.
import { Fragment } from "react";
import { WINTERARC as W } from "./winterarcConfig";
import { trackEvent } from "../../utils/analytics";
import "./PresentedBy.css";

/** The partner's site, tagged so they can see the visit came from WinterArc. */
const sponsorHref = (url, placement) => {
  const u = new URL(url);
  u.searchParams.set("utm_source", "fined");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", "winterarc");
  u.searchParams.set("utm_content", placement);
  return u.toString();
};

/**
 * size: "sm" | "md" | "lg" (base logo height 15 / 20 / 26 px, times each
 * partner's logoScale).
 * onDark: use the logos made for dark backgrounds.
 * placement: where it sits (UTM utm_content + GTM sponsor_click). Without it
 * the logos are not links (e.g. the popup, whose job is to send people to WinterArc).
 */
export default function PresentedBy({
  size = "md",
  onDark = false,
  className = "",
  placement = null,
}) {
  const list = W.show.sponsor ? W.sponsors || [] : [];
  if (!list.length) return null;
  return (
    <p
      className={`wa-presented wa-presented-${size}${onDark ? " is-dark" : ""} ${className}`.trim()}
    >
      <span className="wa-presented-label">presented by</span>
      {/* the logos wrap as one group, so they always stay side by side */}
      <span className="wa-presented-logos">
        {list.map((s, i) => {
          const img = (
            <img
              src={onDark ? s.logoOnDark : s.logo}
              alt={s.name}
              style={{ "--logo-scale": s.logoScale || 1 }}
              loading="lazy"
              decoding="async"
            />
          );
          return (
            <Fragment key={s.name}>
              {i > 0 && (
                <span className="wa-presented-sep" aria-hidden="true" />
              )}
              {s.url && placement ? (
                <a
                  className="wa-presented-link"
                  href={sponsorHref(s.url, placement)}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  aria-label={`${s.name} (opens in a new tab)`}
                  onClick={() =>
                    trackEvent("sponsor_click", { sponsor: s.name, placement })
                  }
                >
                  {img}
                </a>
              ) : (
                img
              )}
            </Fragment>
          );
        })}
      </span>
    </p>
  );
}
