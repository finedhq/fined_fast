// The daily winner card (owner's design, 2026-12-03): a 1080 x 1080 square
// with the FinEd logo, "Presented by" + the partner logos, "Congratulations, <name>!",
// the college, and the two prizes (cash + Aguafuel voucher) on tilted cards
// over the home page's hills. Drawn on a canvas so it downloads as a PNG.
// Used by the winner's own hub card (CrossSell ShareCard) and the admin
// Daily winners tab. Prize wording lives in WINTERARC.dailyWinner.
// The drawing helpers are shared with the Rush story cards (rushStoryCards.js).
import { WINTERARC as W } from "./winterarcConfig";
import sceneImg from "../../assets/newnewbg-imgofhomepg.webp";
import markImg from "../../assets/fined-mark.png";

export const INK = "#171321";
export const INK_2 = "#3E3A4A";
export const PURPLE = "#4100BC";
export const AMBER = "#FFB600";
export const LAVENDER = "#D9D4F5";
export const JAKARTA = "'Plus Jakarta Sans', 'Segoe UI', sans-serif";
export const NUNITO = "'Nunito', 'Segoe UI', sans-serif";

// Phosphor icons (bold), 256 x 256 viewBox
export const TROPHY = "M232,60H212V48a12,12,0,0,0-12-12H56A12,12,0,0,0,44,48V60H24A20,20,0,0,0,4,80V96a44.05,44.05,0,0,0,44,44h.77A84.18,84.18,0,0,0,116,195.15V212H96a12,12,0,0,0,0,24h64a12,12,0,0,0,0-24H140V195.11c30.94-4.51,56.53-26.2,67-55.11h1a44.05,44.05,0,0,0,44-44V80A20,20,0,0,0,232,60ZM28,96V84H44v28c0,1.21,0,2.41.09,3.61A20,20,0,0,1,28,96Zm160,15.1c0,33.330-26.71,60.65-59.54,60.9A60,60,0,0,1,68,112V60H188ZM228,96a20,20,0,0,1-16.12,19.62c.08-1.5.12-3,.12-4.52V84h16Z";
export const CAP = "M249.8,85.49l-116-64a12,12,0,0,0-11.6,0l-116,64a12,12,0,0,0,0,21l21.8,12v47.76a19.89,19.89,0,0,0,5.09,13.32C46.63,194.7,77,220,128,220a136.88,136.88,0,0,0,40-5.75V240a12,12,0,0,0,24,0V204.12a119.53,119.53,0,0,0,30.910-24.51A19.89,19.89,0,0,0,228,166.29V118.53l21.8-12a12,12,0,0,0,0-21ZM128,45.71,219.16,96,186,114.3a1.88,1.88,0,0,1-.18-.12l-52-28.69a12,12,0,0,0-11.6,21l39,21.49L128,146.3,36.84,96ZM128,196c-40.42,0-64.65-19.07-76-31.27v-33l70.2,38.74a12,12,0,0,0,11.6,0L168,151.64v37.23A110.46,110.46,0,0,1,128,196Zm76-31.27a93.21,93.21,0,0,1-12,10.81V138.39l12-6.62Z";

export const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Filled box with an ink border and a solid offset shadow (the brand's card look). */
export function inkBox(g, x, y, w, h, r, { fill = "#FFFFFF", off = 8, border = 4, stroke = INK } = {}) {
  if (off) {
    g.fillStyle = INK;
    rr(g, x + off, y + off, w, h, r);
    g.fill();
  }
  g.fillStyle = fill;
  rr(g, x, y, w, h, r);
  g.fill();
  if (border) {
    g.lineWidth = border;
    g.strokeStyle = stroke;
    g.stroke();
  }
}

export function spaced(g, text, x, y, px) {
  if ("letterSpacing" in g) {
    g.letterSpacing = `${px}px`;
    g.fillText(text, x, y);
    g.letterSpacing = "0px";
  } else {
    g.fillText(text, x, y);
  }
}

/**
 * "SOCIAL MEDIA PARTNER [logo]": the social media partner's own line, kept
 * apart from the "presented by" partners (owner 2026-12-14). `align` is where
 * x sits: "center", "right" or "left". y is the line's middle.
 */
export function socialPartnerLine(g, img, { x, y, h, px, align = "center", color = INK_2 }) {
  if (!img) return;
  const label = "SOCIAL MEDIA PARTNER";
  const sp = Math.round(px * 0.16);
  g.font = `800 ${px}px ${JAKARTA}`;
  const tw = textW(g, label, sp);
  const lw = (img.naturalWidth / img.naturalHeight) * h;
  const gap = Math.round(px * 0.9);
  const total = tw + gap + lw;
  const sx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  g.save();
  g.textAlign = "left";
  g.fillStyle = color;
  spaced(g, label, sx, y + px * 0.36, sp);
  rr(g, sx + tw + gap, y - h / 2, lw, h, h * 0.2);
  g.clip();
  g.drawImage(img, sx + tw + gap, y - h / 2, lw, h);
  g.restore();
}

export const textW = (g, text, px) => g.measureText(text).width + ("letterSpacing" in g ? px * text.length : 0);

/** Largest font (down to `min`) that keeps `text` within `maxW`. */
export function fit(g, text, weight, size, min, maxW, family = JAKARTA) {
  let px = size;
  g.font = `${weight} ${px}px ${family}`;
  while (px > min && g.measureText(text).width > maxW) {
    px -= 2;
    g.font = `${weight} ${px}px ${family}`;
  }
  return px;
}

export function icon(g, d, x, y, size, color) {
  g.save();
  g.translate(x, y);
  g.scale(size / 256, size / 256);
  g.fillStyle = color;
  g.fill(new Path2D(d));
  g.restore();
}

/** One tilted prize card, drawn around its centre. */
export function tilted(g, cx, cy, w, h, deg, draw) {
  g.save();
  g.translate(cx, cy);
  g.rotate((deg * Math.PI) / 180);
  g.translate(-w / 2, -h / 2);
  draw();
  g.restore();
}

/**
 * Draws the winner card and resolves a PNG blob.
 * name: the winner's full name; college: optional; day: 1-30.
 */
export async function drawWinnerCard({ name, college, day }) {
  const P = W.dailyWinner;
  try {
    await Promise.all([
      document.fonts?.load(`800 48px 'Plus Jakarta Sans'`),
      document.fonts?.load(`700 48px 'Plus Jakarta Sans'`),
      document.fonts?.load(`700 48px 'Nunito'`),
      document.fonts?.load(`800 48px 'Nunito'`),
    ]);
    await document.fonts?.ready;
  } catch {
    // fallbacks are fine
  }
  const partners = W.show.sponsor ? W.sponsors || [] : [];
  const [scene, mark, social, ...partnerImgs] = await Promise.all([
    loadImage(sceneImg),
    loadImage(markImg),
    W.socialPartner ? loadImage(W.socialPartner.logo) : null,
    ...partners.map((p) => loadImage(p.logo)),
  ]);
  const logos = partners
    .map((p, i) => ({ img: partnerImgs[i], h: 30 * (p.logoScale || 1) }))
    .filter((l) => l.img);

  const S = 1080;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d");

  // Background: soft lavender sky, the hills and temple along the bottom, snow
  // (the scene's own background colour, so its top edge doesn't show)
  g.fillStyle = "#F8F8F9";
  g.fillRect(0, 0, S, S);
  if (scene) {
    const w = 1180;
    const h = (w * scene.naturalHeight) / scene.naturalWidth;
    g.drawImage(scene, -70, S - h + 150, w, h);
  }
  // a lavender tint over the top, fading out above the hills
  const sky = g.createLinearGradient(0, 0, 0, 780);
  sky.addColorStop(0, "rgba(232, 235, 252, 0.9)");
  sky.addColorStop(1, "rgba(232, 235, 252, 0)");
  g.fillStyle = sky;
  g.fillRect(0, 0, S, 780);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#C9D1FF";
  for (let i = 0; i < 60; i += 1) {
    const x = rnd() * S;
    const y = rnd() * S * 0.8;
    g.globalAlpha = 0.3 + rnd() * 0.4;
    g.beginPath();
    g.arc(x, y, 3 + rnd() * 6, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;

  // Top row: FinEd logo left, "Presented by" + partner logos right
  if (mark) g.drawImage(mark, 58, 50, 62, 54);
  g.textAlign = "left";
  g.fillStyle = PURPLE;
  g.font = `800 44px ${JAKARTA}`;
  g.fillText("FinEd", 130, 94);
  if (logos.length) {
    const GAP = 28;
    let lx = S - 60;
    // right to left, so the first partner ends up nearest the label
    [...logos].reverse().forEach((l, i) => {
      const lw = (l.img.naturalWidth / l.img.naturalHeight) * l.h;
      if (i > 0) {
        g.fillStyle = "rgba(98, 93, 109, 0.35)";
        g.fillRect(lx + GAP / 2 - 1, 61, 2, 32);
      }
      lx -= lw;
      g.drawImage(l.img, lx, 77 - l.h / 2, lw, l.h);
      lx -= GAP;
    });
    lx += GAP;
    g.font = `800 15px ${JAKARTA}`;
    g.fillStyle = INK_2;
    const label = "PRESENTED BY";
    spaced(g, label, lx - 18 - textW(g, label, 2.5), 83, 2.5);
  }
  // the social media partner on its own line under them
  socialPartnerLine(g, social, { x: S - 60, y: 126, h: 36, px: 13, align: "right" });

  // "WinterArc · Day N winner" pill
  g.textAlign = "center";
  const pill = `${W.name} · Day ${day} winner`;
  g.font = `700 24px ${NUNITO}`;
  const pw = g.measureText(pill).width + 92;
  inkBox(g, S / 2 - pw / 2, 136, pw, 48, 24, { off: 0, border: 2.5, stroke: LAVENDER });
  icon(g, TROPHY, S / 2 - pw / 2 + 24, 148, 24, PURPLE);
  g.fillStyle = PURPLE;
  g.fillText(pill, S / 2 + 16, 168);

  // "Congratulations," then the name in purple over a gold doodle
  g.fillStyle = INK;
  fit(g, "Congratulations,", 800, 74, 56, 900);
  g.fillText("Congratulations,", S / 2, 270);
  const who = `${(name || "WinterArc winner").trim()}!`;
  fit(g, who, 800, 74, 44, 900);
  const nw = Math.min(g.measureText(who).width, 900);
  g.strokeStyle = AMBER;
  g.lineWidth = 8;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(S / 2 - nw / 2 - 6, 356);
  g.bezierCurveTo(S / 2 - nw / 4, 344, S / 2 + nw / 4, 342, S / 2 + nw / 2 + 6, 352);
  g.stroke();
  g.fillStyle = PURPLE;
  g.fillText(who, S / 2, 346);

  // College in a gold pill (left out when we don't have one)
  let y = 380;
  if (college && college.trim()) {
    g.font = `800 27px ${NUNITO}`;
    const t = college.trim();
    fit(g, t, 800, 27, 18, 640, NUNITO);
    const cw = g.measureText(t).width + 100;
    inkBox(g, S / 2 - cw / 2, y, cw, 52, 26, { fill: AMBER, off: 5, border: 3 });
    icon(g, CAP, S / 2 - cw / 2 + 30, y + 13, 26, INK);
    g.fillStyle = INK;
    g.fillText(t, S / 2 + 18, y + 36);
    y += 90;
  } else {
    y += 30;
  }
  g.font = `700 27px ${NUNITO}`;
  g.fillStyle = INK_2;
  g.fillText(`Topped the Day ${day} leaderboard and wins:`, S / 2, y);

  // The two prizes, tilted slightly apart, with a "+" between them
  const top = y + 48;
  const cw = 420;
  const ch = 305;
  tilted(g, 312, top + ch / 2, cw, ch, -2, () => {
    inkBox(g, 0, 0, cw, ch, 24, { fill: AMBER, off: 10, border: 5 });
    g.textAlign = "left";
    g.fillStyle = INK_2;
    g.font = `800 20px ${JAKARTA}`;
    spaced(g, "CASH PRIZE", 32, 60, 2.5);
    // rupee coin
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.arc(352, 66, 36, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = PURPLE;
    g.textAlign = "center";
    g.font = `800 38px ${JAKARTA}`;
    g.fillText("₹", 352, 80);
    g.textAlign = "left";
    g.fillStyle = INK;
    fit(g, P.cash, 800, 124, 70, 360);
    spaced(g, P.cash, 30, 180, -4);
    g.font = `800 34px ${JAKARTA}`;
    spaced(g, P.cashLabel, 34, 225, -1);
    g.fillStyle = INK_2;
    g.font = `800 21px ${NUNITO}`;
    g.fillText(P.cashNote, 36, 280);
  });
  tilted(g, 770, top + ch / 2, cw, ch, 2, () => {
    inkBox(g, 0, 0, cw, ch, 24, { fill: PURPLE, off: 10, border: 5 });
    g.textAlign = "left";
    g.fillStyle = AMBER;
    g.font = `800 20px ${JAKARTA}`;
    spaced(g, "VOUCHER", 34, 56, 2.5);
    g.fillStyle = "#FFFFFF";
    fit(g, P.voucher, 800, 124, 70, 360);
    spaced(g, P.voucher, 30, 172, -4);
    fit(g, P.voucherLabel, 800, 34, 22, 370);
    spaced(g, P.voucherLabel, 32, 222, -1);
    g.font = `800 24px ${NUNITO}`;
    const vw = g.measureText(P.voucherNote).width + 44;
    inkBox(g, 30, 244, vw, 46, 23, { fill: AMBER, off: 0, border: 3 });
    g.fillStyle = INK;
    g.fillText(P.voucherNote, 52, 276);
  });
  g.textAlign = "center";
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.arc(S / 2, top + ch / 2 + 8, 38, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = PURPLE;
  g.font = `800 46px ${JAKARTA}`;
  g.fillText("+", S / 2, top + ch / 2 + 24);

  // Link pill, then the "new winner every day" line
  const ly = Math.max(top + ch + 52, 890);
  const link = "myfined.com/winterarc";
  g.font = `800 34px ${JAKARTA}`;
  const lw = g.measureText(link).width + 76;
  inkBox(g, S / 2 - lw / 2, ly, lw, 66, 33, { off: 4, border: 3 });
  g.fillStyle = PURPLE;
  g.fillText(link, S / 2, ly + 45);
  g.font = `800 22px ${NUNITO}`;
  const foot = P.footer;
  const fw = g.measureText(foot).width + 40;
  g.fillStyle = "rgba(255, 255, 255, 0.85)";
  rr(g, S / 2 - fw / 2, ly + 80, fw, 38, 19);
  g.fill();
  g.fillStyle = INK;
  g.fillText(foot, S / 2, ly + 107);

  return new Promise((resolve) => c.toBlob(resolve, "image/png"));
}
