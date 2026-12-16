// Cross-selling the FinEd course and articles from WinterArc (owner 2026-11-21):
//   GoDeeper      after a day is finished, on the days listed in CROSS_SELL.goDeeper
//   FinaleNext    Day 30 finish: "you definitely have a finance spark" + courses
//   ShareCard     a shareable image at 7/14/21-day streaks and at the finish
//   ArticleReadBonus / BonusToast / BonusLine  WinterArc points for an article / module
//   (hooks and helpers live in crossSellUtils.js)
// Every link click is tagged for GTM through trackCrossSell.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { PiArrowRightBold, PiBookOpenTextBold, PiDownloadSimpleBold, PiShareNetworkBold, PiSparkleBold, PiWhatsappLogoBold, PiXBold } from "react-icons/pi";
import { CROSS_SELL as X, PHASE2, WINTERARC as W, isPhase2, winterarcLink } from "./winterarcConfig";
import { socialPartnerLine } from "./winnerCard";
import { useContentBonus } from "./crossSellUtils";
import FinCoin from "./FinCoin";
import { drawWinnerCard } from "./winnerCard";
import { trackCrossSell, trackEvent } from "../../utils/analytics";
import sceneImg from "../../assets/newnewbg-imgofhomepg.webp";
import planeImg from "../../assets/newnewplane.webp";
import markImg from "../../assets/fined-mark.png";
import "./CrossSell.css";

function TrackedLink({ to, source, className, children }) {
  return (
    <Link to={to} className={className} onClick={() => trackCrossSell(source, to)}>
      {children}
    </Link>
  );
}

export function GoDeeper({ day }) {
  const link = X.goDeeper[day];
  if (!link) return null;
  const unit = isPhase2() ? PHASE2.coinName : "points";
  return (
    <TrackedLink to={link.href} source={`winterarc_day_${day}`} className="wax wax-deeper">
      <span className="wax-deeper-coin" aria-hidden="true">
        <FinCoin size={54} />
        <strong>+{X.bonusPoints}</strong>
      </span>
      <span className="wax-deeper-text">
        <span className="wax-deeper-label"><PiBookOpenTextBold aria-hidden="true" /> Read next, if you like</span>
        <span className="wax-deeper-title">{link.title}</span>
        <span className="wax-deeper-note">Read any article or course module today for +{X.bonusPoints} {unit}. Once a day.</span>
      </span>
      <span className="wax-deeper-go" aria-hidden="true"><PiArrowRightBold /></span>
    </TrackedLink>
  );
}

export function FinaleNext() {
  const f = X.finale;
  return (
    <div className="wax wax-finale">
      <p className="wax-spark" aria-hidden="true"><PiSparkleBold /></p>
      <h3>{f.title}</h3>
      <p className="wax-text">{f.text}</p>
      <ul className="wax-cards">
        {f.links.map((l) => (
          <li key={l.href}>
            <TrackedLink to={l.href} source="winterarc_finale" className="wax-card">
              <strong>{l.title}</strong>
              <span>{l.note}</span>
              <PiArrowRightBold aria-hidden="true" className="wax-row-go" />
            </TrackedLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- Share card -----------------------------------------------------------

const headline = (milestone) => (milestone >= W.totalDays ? "I finished WinterArc" : `${milestone}-day streak`);

/** What the streak / finish card says. */
function cardText({ name, milestone }) {
  const finished = milestone >= W.totalDays;
  return {
    kicker: finished ? "CHALLENGE COMPLETE" : `${milestone}-DAY STREAK`,
    who: finished ? `${name || "I"} finished` : `${name || "I"} hit`,
    big: finished ? "all 30 days" : `${milestone} days`,
    bigPx: finished ? 126 : 150,
    line: finished ? "of WinterArc" : "in a row",
    gold: (d) => d <= milestone,
  };
}

/** Loads a same-site image for the canvas; resolves null if it fails. */
const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

// Brand colours, as on the WinterArc landing page
const INK = "#171321";
const INK_2 = "#3E3A4A";
const INK_3 = "#625D6D";
const PURPLE = "#4100BC";
const AMBER = "#FFB600";
const DISPLAY = "'Plus Jakarta Sans', 'Segoe UI', sans-serif";

/** Rounded rectangle path (canvas roundRect is missing on older Safari). */
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** A filled box with an ink border and a solid offset shadow (the brand's card look). */
function inkBox(g, x, y, w, h, r, { fill = "#FFFFFF", shadow = INK, off = 8, border = 5 } = {}) {
  if (off) {
    g.fillStyle = shadow;
    rr(g, x + off, y + off, w, h, r);
    g.fill();
  }
  g.fillStyle = fill;
  rr(g, x, y, w, h, r);
  g.fill();
  if (border) {
    g.lineWidth = border;
    g.strokeStyle = INK;
    g.stroke();
  }
}

/** Sets the largest font (down to `min`) that keeps `text` within `maxW`. */
function fitFont(g, text, weight, size, min, maxW) {
  let px = size;
  g.font = `${weight} ${px}px ${DISPLAY}`;
  while (px > min && g.measureText(text).width > maxW) {
    px -= 4;
    g.font = `${weight} ${px}px ${DISPLAY}`;
  }
}

/** Text with letter spacing where the browser supports it. */
function spaced(g, text, x, y, px) {
  if ("letterSpacing" in g) {
    g.letterSpacing = `${px}px`;
    g.fillText(text, x, y);
    g.letterSpacing = "0px";
  } else {
    g.fillText(text, x, y);
  }
}

/**
 * Draws the share image (1080 x 1350) and returns it as a PNG blob: the
 * landing page's winter scene, a ticket card with the 30 calendar doors (the
 * days done in gold), the points on a gold sticker, and the sponsor strip.
 */
async function drawCard({ name, milestone, points }) {
  const t = cardText({ name, milestone });
  try {
    // The canvas only uses fonts the page has loaded, so ask for these weights first
    await Promise.all(["700 48px", "800 48px"].map((f) => document.fonts?.load(`${f} 'Plus Jakarta Sans'`)));
    await document.fonts?.ready;
  } catch {
    // fonts not ready: the fallbacks are fine
  }
  const partners = W.show.sponsor ? W.sponsors || [] : [];
  const [scene, plane, mark, social, ...partnerImgs] = await Promise.all([
    loadImage(sceneImg),
    loadImage(planeImg),
    loadImage(markImg),
    W.socialPartner ? loadImage(W.socialPartner.logo) : null,
    ...partners.map((p) => loadImage(p.logo)),
  ]);
  // each partner logo that loaded, with its height on the card
  const logos = partners
    .map((p, i) => ({ img: partnerImgs[i], h: 38 * (p.logoScale || 1) }))
    .filter((l) => l.img);

  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1350;
  const g = c.getContext("2d");

  // Sky, then the home page's hills along the bottom
  const sky = g.createLinearGradient(0, 0, 0, 1350);
  sky.addColorStop(0, "#EEF1FF");
  sky.addColorStop(0.45, "#F9F7F9");
  sky.addColorStop(1, "#F9F7F9");
  g.fillStyle = sky;
  g.fillRect(0, 0, 1080, 1350);
  if (scene) {
    g.save();
    // mirrored, like the landing hero, so the temple sits on the left
    g.translate(1080, 0);
    g.scale(-1, 1);
    g.drawImage(scene, -80, 1350 - 700, 1240, (1240 * scene.naturalHeight) / scene.naturalWidth);
    g.restore();
  }
  // Snow (a fixed pattern, so every card looks the same)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#C9D1FF";
  for (let i = 0; i < 70; i += 1) {
    const x = rnd() * 1080;
    const y = rnd() * 1350;
    const r = 3 + rnd() * 7;
    g.globalAlpha = 0.35 + rnd() * 0.45;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;

  // Header: a big WinterArc wordmark (the largest brand on the card), then "by FinEd"
  g.textAlign = "left";
  g.fillStyle = PURPLE;
  g.font = `800 88px ${DISPLAY}`;
  const wordW = g.measureText("WinterArc").width;
  g.fillText("WinterArc", 76, 134);
  let bx = 76 + wordW + 26;
  g.fillStyle = INK_3;
  g.font = `700 32px ${DISPLAY}`;
  g.fillText("by", bx, 132);
  bx += g.measureText("by").width + 12;
  if (mark) {
    g.drawImage(mark, bx, 96, 46, 40);
    bx += 46 + 8;
  }
  g.fillStyle = PURPLE;
  g.font = `800 34px ${DISPLAY}`;
  g.fillText("FinEd", bx, 132);

  // The ticket card, with the paper plane flying over its corner
  inkBox(g, 80, 210, 920, 800, 40, { shadow: PURPLE, off: 16, border: 5 });
  if (plane) {
    // the same crop of the plane artwork the banners use
    g.save();
    g.translate(92, 196);
    g.rotate((-10 * Math.PI) / 180);
    g.drawImage(plane, 541, 331, 443, 307, -66, -45, 132, 92);
    g.restore();
  }

  g.textAlign = "center";
  g.fillStyle = PURPLE;
  g.font = `800 34px ${DISPLAY}`;
  spaced(g, t.kicker, 540, 300, 5);

  const { who, big } = t;
  g.fillStyle = INK_3;
  fitFont(g, who, 700, 48, 30, 600);
  g.fillText(who, 540, 376);

  g.font = `800 ${t.bigPx}px ${DISPLAY}`;
  // gold underline doodle behind the number, like the landing headline
  const bw = Math.min(g.measureText(big).width, 640);
  g.strokeStyle = AMBER;
  g.lineWidth = 16;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(540 - bw / 2, 560);
  g.bezierCurveTo(540 - bw / 4, 540, 540 + bw / 6, 538, 540 + bw / 2, 552);
  g.stroke();
  g.fillStyle = INK;
  g.fillText(big, 540, 520);

  g.fillStyle = INK_2;
  g.font = `700 50px ${DISPLAY}`;
  g.fillText(t.line, 540, 636);

  // The 30 calendar doors, the days done in gold
  const door = 68;
  const gap = 13;
  const perRow = 10;
  const gx = 540 - (perRow * door + (perRow - 1) * gap) / 2;
  const gy = 686;
  for (let d = 1; d <= W.totalDays; d += 1) {
    const i = d - 1;
    const x = gx + (i % perRow) * (door + gap);
    const y = gy + Math.floor(i / perRow) * (door + gap);
    if (t.gold(d)) {
      inkBox(g, x, y, door, door, 14, { fill: AMBER, off: 4, border: 3 });
      g.fillStyle = INK;
    } else if (d === W.totalDays) {
      inkBox(g, x, y, door, door, 14, { fill: PURPLE, off: 0, border: 0 });
      g.fillStyle = "#FFFFFF";
    } else {
      const ice = g.createLinearGradient(x, y, x + door, y + door);
      ice.addColorStop(0, "#FFFFFF");
      ice.addColorStop(1, "#EEF1FF");
      g.fillStyle = ice;
      rr(g, x, y, door, door, 14);
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = "#DDE2FF";
      g.stroke();
      g.fillStyle = "#8F86C9";
    }
    g.font = `800 28px ${DISPLAY}`;
    g.fillText(String(d), x + door / 2, y + door / 2 + 10);
  }

  // Points on a round gold sticker over the card's corner
  g.save();
  g.translate(925, 205);
  g.rotate((10 * Math.PI) / 180);
  g.fillStyle = INK;
  g.beginPath();
  g.arc(7, 7, 108, 0, Math.PI * 2);
  g.fill();
  const gold = g.createLinearGradient(-108, -108, 108, 108);
  gold.addColorStop(0, "#FFD15C");
  gold.addColorStop(1, AMBER);
  g.fillStyle = gold;
  g.beginPath();
  g.arc(0, 0, 108, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = INK;
  fitFont(g, String(points), 800, 70, 40, 170);
  g.fillText(String(points), 0, 14);
  g.font = `800 22px ${DISPLAY}`;
  spaced(g, "POINTS", 0, 50, 3);
  g.restore();

  // Sponsor strip (kept smaller than the WinterArc wordmark), then the link
  if (logos.length) {
    const GAP = 36; // between two logos (a thin line sits in the middle)
    logos.forEach((l) => { l.w = (l.img.naturalWidth / l.img.naturalHeight) * l.h; });
    const logosW = logos.reduce((t, l) => t + l.w, 0) + GAP * (logos.length - 1);
    const label = "PRESENTED BY";
    g.font = `800 21px ${DISPLAY}`;
    const labelW = g.measureText(label).width + 3 * label.length;
    const sw = labelW + 18 + logosW + 72;
    const sx = 540 - sw / 2;
    inkBox(g, sx, 1080, sw, 76, 38, { off: 5, border: 3.5 });
    g.textAlign = "left";
    g.fillStyle = INK_3;
    spaced(g, label, sx + 36, 1126, 3);
    let lx = sx + 36 + labelW + 18;
    logos.forEach((l, i) => {
      if (i > 0) {
        g.fillStyle = "rgba(98, 93, 109, 0.35)";
        g.fillRect(lx - GAP / 2 - 1, 1098, 2, 40);
      }
      g.drawImage(l.img, lx, 1118 - l.h / 2, l.w, l.h);
      lx += l.w + GAP;
    });
    g.textAlign = "center";
  }
  // The link, in a pill sized to the text
  const link = "Join free · myfined.com/winterarc";
  g.font = `800 38px ${DISPLAY}`;
  const linkW = g.measureText(link).width + 72;
  g.fillStyle = "rgba(255, 255, 255, 0.9)";
  rr(g, 540 - linkW / 2, 1206, linkW, 76, 38);
  g.fill();
  g.fillStyle = INK;
  g.fillText(link, 540, 1257);
  // the social media partner on its own line, under the link
  socialPartnerLine(g, social, { x: 540, y: 1314, h: 44, px: 16 });

  return new Promise((resolve) => c.toBlob(resolve, "image/png"));
}

/**
 * The share card for one streak milestone, the finish, or a daily win
 * (`winDay` = the day this person topped). A daily win uses the square
 * winner card (winnerCard.js) with `fullName` and `college`.
 * `onClose` hides it (the hub remembers that).
 * `code`: the person's invite code, so the shared link counts as a referral.
 */
export function ShareCard({ milestone, points, name, code, winDay, fullName, college, onClose }) {
  const [url, setUrl] = useState(null);
  const [canShare, setCanShare] = useState(false);
  const blobRef = useRef(null);
  const id = winDay ? `day${winDay}` : String(milestone);
  const content = winDay ? "winterarc_day_win" : "winterarc_milestone";
  const title = winDay ? `I topped Day ${winDay}` : headline(milestone);
  const textFor = (source) => {
    const link = winterarcLink({ code, source, medium: winDay ? "day_win_share" : "streak_share" });
    if (winDay) return `I topped Day ${winDay} of WinterArc with FinEd and won ${W.dailyWinner.cash} plus an Aguafuel voucher. A new winner every day, free to join: ${link}`;
    return milestone >= W.totalDays
      ? `I finished all 30 days of WinterArc with FinEd and scored ${points} points. Learn money one short task a day: ${link}`
      : `${milestone} days in a row on WinterArc with FinEd, ${points} points so far. Learn money one short task a day: ${link}`;
  };
  useEffect(() => {
    let live = true;
    let made = null;
    const draw = winDay
      ? drawWinnerCard({ name: fullName || name, college, day: winDay })
      : drawCard({ name, milestone, points });
    draw.then((blob) => {
      if (!live || !blob) return;
      blobRef.current = blob;
      made = URL.createObjectURL(blob);
      setUrl(made);
      try {
        setCanShare(!!navigator.canShare?.({ files: [new File([blob], "winterarc.png", { type: "image/png" })] }));
      } catch {
        setCanShare(false);
      }
    });
    return () => {
      live = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [name, milestone, points, winDay, fullName, college]);

  const track = (method) => trackEvent("share", { method, content_type: content, ...(winDay ? { day: winDay } : { milestone }) });
  const file = () => new File([blobRef.current], `winterarc-${id}.png`, { type: "image/png" });
  const share = async () => {
    track("native");
    try {
      await navigator.share({ files: [file()], text: textFor("native") });
    } catch {
      // cancelled
    }
  };

  return (
    <section className={`wax wax-share${winDay ? " wax-share-win" : ""}`} aria-labelledby={`wax-share-${id}`}>
      {onClose && (
        <button type="button" className="wax-close" onClick={onClose} aria-label="Hide this card">
          <PiXBold aria-hidden="true" />
        </button>
      )}
      <p className="wax-kicker"><PiSparkleBold aria-hidden="true" /> {winDay ? `Day ${winDay} top scorer` : headline(milestone)}</p>
      <h3 id={`wax-share-${id}`}>{winDay ? "You won! Share it" : milestone >= W.totalDays ? "Show off your finish" : "Share your streak"}</h3>
      {url ? <img className="wax-share-img" src={url} alt={`Share card: ${title}, ${points} points`} /> : <div className="wax-share-img wax-share-wait" />}
      <div className="wax-share-actions">
        {canShare && (
          <button type="button" className="wax-btn" onClick={share}>
            <PiShareNetworkBold aria-hidden="true" /> Share
          </button>
        )}
        <a
          className="wax-btn wax-btn-wa"
          href={`https://wa.me/?text=${encodeURIComponent(textFor("whatsapp"))}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("whatsapp")}
        >
          <PiWhatsappLogoBold aria-hidden="true" /> WhatsApp
        </a>
        {url && (
          <a className="wax-btn wax-btn-ghost" href={url} download={`winterarc-${id}.png`} onClick={() => track("download")}>
            <PiDownloadSimpleBold aria-hidden="true" /> Save image
          </a>
        )}
      </div>
    </section>
  );
}

const clock = (ms) => new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

const mmss = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/** A toast when an unpaid item opens (how long to stay), when its points are
 *  paid, or when the hourly limit holds them back. bonus: what
 *  useContentBonus returns. */
export function BonusToast({ bonus }) {
  const [closed, setClosed] = useState(null); // which message was closed
  const info = bonus?.info;
  // On opening an unpaid item: how long to stay, so nobody leaves too early
  const hint = !!info?.per_item && !info.earned && (info.ready_in ?? info.min_seconds ?? 0) > 5;
  const key = bonus?.awarded ? `paid-${bonus.awarded}` : bonus?.limit ? `limit-${bonus.limit.retryAt}` : hint ? "hint" : null;
  useEffect(() => {
    if (!key) return undefined;
    const id = setTimeout(() => setClosed(key), 8000);
    return () => clearTimeout(id);
  }, [key]);
  if (!key || closed === key) return null;
  if (key === "hint") {
    return (
      <div className="wax wax-toast" role="status">
        <PiSparkleBold aria-hidden="true" /> Earn +{info.points} {W.name} points: stay at least {mmss((info.ready_in ?? info.min_seconds) * 1000)} and read to the end.
      </div>
    );
  }
  if (bonus.awarded) {
    return (
      <div className="wax wax-toast" role="status">
        <PiSparkleBold aria-hidden="true" /> +{bonus.awarded} {W.name} points{bonus.info?.per_item ? "" : " for today"}.{" "}
        <Link to="/winterarc/challenge" onClick={() => trackCrossSell("winterarc_bonus_toast", "/winterarc/challenge")}>See your hub</Link>
      </div>
    );
  }
  return (
    <div className="wax wax-toast" role="status">
      <PiSparkleBold aria-hidden="true" /> Hourly limit reached ({bonus.limit.cap || X.contentPoints.hourlyCap} points an hour). Keep this page open or come back after {clock(bonus.limit.retryAt)} to collect these points.
    </div>
  );
}

/** One line on an article / module page: what it pays, a countdown to when it
 *  can be collected (so nobody leaves too early), or that it's paid. */
export function BonusLine({ bonus, what = "this" }) {
  const info = bonus?.info;
  const readyAt = bonus?.readyAt;
  const [now, setNow] = useState(() => Date.now());
  const counting = !!info?.per_item && !info.earned && !bonus.awarded && readyAt && readyAt > now;
  useEffect(() => {
    if (!counting) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [counting]);
  if (!info?.per_item) return null;
  let text;
  if (info.earned || bonus.awarded) text = `✓ +${info.points} ${W.name} points collected for ${what}.`;
  else if (bonus.limit) text = `Hourly limit reached. Your +${info.points} for ${what} is collected after ${clock(bonus.limit.retryAt)} if you keep this page open, or come back and reach the end again then.`;
  else if (counting) text = `Keep reading: your +${info.points} ${W.name} points unlock in ${mmss(readyAt - now)}. Stay on this page and reach the end to collect them.`;
  else text = `Reach the end of ${what} to collect +${info.points} ${W.name} points.`;
  return (
    <p className={`wax-bonus-line${counting ? " is-counting" : ""}${info.earned || bonus.awarded ? " is-done" : ""}`} role="status">
      <PiSparkleBold aria-hidden="true" /> <span>{text}</span>
    </p>
  );
}

/**
 * Put at the end of an article: once it scrolls into view (and the reader has
 * been on the page at least 30 seconds), its WinterArc points are collected.
 * The server also checks the article's own minimum reading time.
 * Give it key={slug} so a new article starts fresh.
 */
export function ArticleReadBonus({ slug }) {
  const { isAuthenticated } = useAuth0();
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [openedAt] = useState(() => Date.now());
  useEffect(() => {
    const el = ref.current;
    if (!el || seen || !isAuthenticated) return undefined;
    let timer;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const wait = Math.max(0, 30000 - (Date.now() - openedAt));
      clearTimeout(timer);
      timer = setTimeout(() => setSeen(true), wait);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [seen, isAuthenticated, openedAt, slug]);
  const bonus = useContentBonus("article", slug, seen, isAuthenticated);
  return (
    <>
      <span ref={ref} aria-hidden="true" style={{ display: "block", height: 1 }} />
      <BonusLine bonus={bonus} what="this article" />
      <BonusToast bonus={bonus} />
    </>
  );
}
