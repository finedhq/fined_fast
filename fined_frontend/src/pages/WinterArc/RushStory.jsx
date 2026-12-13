/* Referral Rush story bonus (migration 026, owner 2026-12-10): inside the
   Referral Rush card on the hub. Pitched as our help to bring in friends
   (a ready-made story with their code), with +10 as a thank-you on top. Pick one of our ready-made Instagram stories
   (days done, day winner if you topped a day, prize and dare), or make their
   own (last tile, owner 2026-12-10: any story of theirs counts), post it with
   the link sticker and a tag of @fined.personalfinance, then send us your
   Instagram username. Once our team sees the tag: +10 Rush points. Once per
   person, till the Rush ends. Cards are drawn in rushStoryCards.js. */
import { useEffect, useMemo, useState } from "react";
import {
  PiArrowLeftBold, PiArrowRightBold, PiCheckBold, PiCopyBold, PiDownloadSimpleBold, PiInstagramLogoBold, PiPencilSimpleLineBold,
  PiShareNetworkBold,
} from "react-icons/pi";
import { sendWinterArcRushStory } from "../../services/api";
import { trackEvent } from "../../utils/analytics";
import { drawRushStory } from "./rushStoryCards";
import { WINTERARC as W, winterarcLink } from "./winterarcConfig";

const LABELS = { days: "My days", winner: "Day winner", prize: "Prize dare", own: "Make your own" };
const OWN = "own";

/** Copy to the clipboard; where that's blocked, `manual` names the row whose
    text is shown in a box to copy by hand. */
function useCopy() {
  const [copied, setCopied] = useState(null);
  const [manual, setManual] = useState(null);
  const copy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setManual(null);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setManual(key);
    }
  };
  return [copied, copy, manual];
}

function ManualCopy({ text }) {
  return (
    <input
      className="wa-story-manual"
      readOnly
      value={text}
      aria-label="Copy this"
      onFocus={(e) => e.target.select()}
    />
  );
}

/** Draws each card once and keeps the PNG blobs + preview URLs. */
function useCards(cards, me) {
  const [made, setMade] = useState({});
  const key = JSON.stringify([cards, me]);
  useEffect(() => {
    let live = true;
    const urls = [];
    Promise.all(cards.map((card) => drawRushStory({ card, ...me }).then((blob) => [card, blob])))
      .then((pairs) => {
        if (!live) return;
        const out = {};
        pairs.forEach(([card, blob]) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          out[card] = { blob, url };
        });
        setMade(out);
      })
      .catch(() => {});
    return () => {
      live = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return made;
}

function Picker({ me, story, onSent, onClose }) {
  const cards = me.winDay ? ["days", "winner", "prize"] : ["days", "prize"];
  const tiles = [...cards, OWN]; // "Make your own" always last, on the right
  const made = useCards(cards, me);
  const [card, setCard] = useState(me.winDay ? "winner" : "days");
  const [handle, setHandle] = useState(story?.handle ? `@${story.handle}` : "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [copied, copy, manual] = useCopy();
  const tag = W.rushStory.tag;
  const link = winterarcLink({ code: me.code, source: "instagram", medium: "rush_story" });
  const current = made[card];

  // Phones that can hand the picture straight to Instagram get a Share button
  const canShare = useMemo(() => {
    if (!current) return false;
    try {
      return !!navigator.canShare?.({ files: [new File([current.blob], "winterarc-story.png", { type: "image/png" })] });
    } catch {
      return false;
    }
  }, [current]);

  const track = (method) => trackEvent("share", { method, content_type: "winterarc_rush_story", card });
  const share = async () => {
    track("native");
    try {
      await navigator.share({ files: [new File([current.blob], `winterarc-${card}.png`, { type: "image/png" })] });
    } catch {
      // cancelled
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!handle.trim()) {
      setErr("Type your Instagram username.");
      return;
    }
    setBusy(true);
    try {
      const d = await sendWinterArcRushStory(handle, card);
      trackEvent("winterarc_rush_story", { card });
      onSent(d);
    } catch (e2) {
      setErr(e2.message || "Couldn't send it. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wa-story-pick">
      <button type="button" className="wa-story-back" onClick={onClose}>
        <PiArrowLeftBold aria-hidden="true" /> Back
      </button>

      <p className="wa-story-step"><span>1</span> Pick the story your friends will see</p>
      <div className="wa-story-cards" role="radiogroup" aria-label="Story cards" style={{ "--n": tiles.length }}>
        {tiles.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={card === c}
            className={`wa-story-card${card === c ? " is-on" : ""}`}
            onClick={() => setCard(c)}
          >
            {c === OWN ? (
              <span className="wa-story-own">
                <PiPencilSimpleLineBold aria-hidden="true" />
                <span>Your own story</span>
                <small>+ tag {tag}</small>
              </span>
            ) : made[c] ? <img src={made[c].url} alt={`${LABELS[c]} story`} /> : <span className="wa-story-wait" />}
            <span className="wa-story-label">{LABELS[c]}</span>
          </button>
        ))}
      </div>

      {card === OWN ? (
        <p className="wa-story-own-note">
          Make any story you like on Instagram: a selfie, your day's score, a screenshot of WinterArc, in your own words.
          Just add the two things below so friends can join and we can see it.
        </p>
      ) : (
      <div className="wa-story-actions">
        {canShare && current && (
          <button type="button" className="wa-btn wa-btn-primary wa-btn-small" onClick={share}>
            <PiShareNetworkBold aria-hidden="true" /> Share to Instagram
          </button>
        )}
        {current ? (
          <a className={`wa-btn ${canShare ? "wa-btn-ghost" : "wa-btn-primary"} wa-btn-small`}
            href={current.url} download={`winterarc-${card}.png`} onClick={() => track("download")}>
            <PiDownloadSimpleBold aria-hidden="true" /> Download
          </a>
        ) : (
          <span className="wa-story-note">Drawing your stories…</span>
        )}
      </div>
      )}

      <p className="wa-story-step"><span>2</span> {card === OWN ? "Post your story with these two, so friends can join from it:" : "Post it as your Instagram story with these two, so friends can join from it:"}</p>
      <ul className="wa-story-must">
        <li>
          <span><strong>Link sticker</strong> with your link (friends tap it to join)</span>
          <button type="button" className="wa-btn wa-btn-ghost wa-btn-small" onClick={() => copy("link", link)}>
            <PiCopyBold aria-hidden="true" /> {copied === "link" ? "Copied" : "Copy link"}
          </button>
          {manual === "link" && <ManualCopy text={link} />}
        </li>
        <li>
          <span><strong>Tag {tag}</strong> (so we can give you the bonus)</span>
          <button type="button" className="wa-btn wa-btn-ghost wa-btn-small" onClick={() => copy("tag", tag)}>
            <PiCopyBold aria-hidden="true" /> {copied === "tag" ? "Copied" : "Copy tag"}
          </button>
          {manual === "tag" && <ManualCopy text={tag} />}
        </li>
      </ul>

      <form className="wa-story-form" onSubmit={submit}>
        <label className="wa-story-step" htmlFor="wa-story-handle"><span>3</span> Tell us your Instagram username</label>
        <div className="wa-story-row">
          <input
            id="wa-story-handle"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={60}
            placeholder="@yourname"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
          />
          <button type="submit" className="wa-btn wa-btn-primary wa-btn-small" disabled={busy}>
            <PiCheckBold aria-hidden="true" /> {busy ? "Sending…" : "I've posted"}
          </button>
        </div>
        {err && <p className="wa-story-err" role="alert">{err}</p>}
        <p className="wa-story-note">
          Every friend who joins from your story and finishes a day counts for Rush points as usual. Keep it up for 24 hours: once we see the tag, you also get +10 Rush points from us. Once per person.
        </p>
      </form>
    </div>
  );
}

/**
 * props: rush (GET /winterarc/rush), over (the Rush has ended), me (what the
 * cards show: name, college, code, doneDays, points, streak, winDay), onChange.
 */
export default function RushStory({ rush, over, me, onChange }) {
  const [open, setOpen] = useState(false);
  const story = rush.story;
  const each = rush.points_each;

  if (story?.status === "approved") {
    return (
      <div className="wa-story is-done" role="status">
        <PiInstagramLogoBold aria-hidden="true" />
        <p><strong>+{each} story bonus added.</strong> Every friend who joins from your story still counts. Keep sharing your link!</p>
      </div>
    );
  }
  if (story?.status === "waiting") {
    return (
      <div className="wa-story is-wait" role="status">
        <PiInstagramLogoBold aria-hidden="true" />
        <p><strong>Your story is up (@{story.handle}).</strong> Friends who join from it count as usual. Once we see the tag, +{each} bonus shows here.</p>
      </div>
    );
  }
  if (over) return null;

  if (!open && story?.status === "rejected") {
    return (
      <div className="wa-story is-rejected">
        <PiInstagramLogoBold aria-hidden="true" />
        <p><strong>We couldn't find your story:</strong> {story.reason} Post it again and resend.</p>
        <button type="button" className="wa-btn wa-btn-primary wa-btn-small" onClick={() => setOpen(true)}>
          Try again
        </button>
      </div>
    );
  }

  // The offer itself: made to stand out inside the Rush card (owner 2026-12-10)
  if (!open) {
    return (
      <div className="wa-story-offer">
        <span className="wa-story-offer-badge">Free · made for you</span>
        <span className="wa-story-offer-icon" aria-hidden="true"><PiInstagramLogoBold /></span>
        <div className="wa-story-offer-text">
          <p className="wa-story-offer-title">Need more friends for a voucher?</p>
          <p>
            We made you a ready-to-post Instagram story with your code on it. Post it, tag {W.rushStory.tag},
            and get <strong>+{each} Rush points</strong> from us too.
          </p>
        </div>
        <button type="button" className="wa-btn wa-btn-primary wa-story-offer-btn" onClick={() => setOpen(true)}>
          Get my story <PiArrowRightBold aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <Picker
      me={me}
      story={story}
      onClose={() => setOpen(false)}
      onSent={(d) => {
        setOpen(false);
        onChange(d);
      }}
    />
  );
}
