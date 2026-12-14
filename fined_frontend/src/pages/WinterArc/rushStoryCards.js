// Referral Rush story bonus (owner 2026-12-10): ready-made Instagram stories,
// 1080 x 1920, drawn on a canvas for each member so they download as a PNG.
// Three cards, every one led by the rewards (owner's rule):
//   days    the doors of the days they've done
//   winner  only for someone who topped a day: their name and what they won
//   prize   Imagicaa + Aguafuel prizes and a dare: "Bet you can't finish Day 1"
// Days and winner also say what WinterArc is (owner 2026-12-10: no ₹100
// anywhere, "Winners every day" instead). Each carries their referral code, a gap for Instagram's link sticker and the
// "Presented by" partners. Instagram covers roughly the top 250 px and the
// bottom 350 px with its own buttons, so everything that matters sits between.
// Wording lives in WINTERARC.rushStory; drawing helpers come from winnerCard.js.
import { WINTERARC as W } from "./winterarcConfig";
import {
  AMBER, CAP, INK, INK_2, JAKARTA, LAVENDER, NUNITO, PURPLE, TROPHY,
  fit, icon, inkBox, loadImage, rr, socialPartnerLine, spaced, textW, tilted,
} from "./winnerCard";
import sceneImg from "../../assets/newnewbg-imgofhomepg.webp";
import markImg from "../../assets/fined-mark.png";

const WIDTH = 1080;
const HEIGHT = 1920;
const CX = WIDTH / 2;

// Phosphor icons (bold), 256 x 256 viewBox
const LINK = "M137.54,186.36a8,8,0,0,1,0,11.31l-9.94,10A56,56,0,0,1,48.38,128.4L72.5,104.28A56,56,0,0,1,149.31,102a8,8,0,1,1-10.64,12,40,40,0,0,0-54.85,1.63L59.7,139.72a40,40,0,0,0,56.58,56.58l9.94-9.94A8,8,0,0,1,137.54,186.36Zm70.08-138a56.08,56.08,0,0,0-79.22,0l-9.94,9.95a8,8,0,0,0,11.32,11.31l9.94-9.94a40,40,0,0,1,56.58,56.58L172.18,140.4A40,40,0,0,1,117.33,142,8,8,0,1,0,106.69,154a56,56,0,0,0,76.81-2.26l24.12-24.12A56.08,56.08,0,0,0,207.62,48.38Z";

async function fonts() {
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
}

/** Draws img to fill the box (cropped, centred). */
function cover(g, img, x, y, w, h) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / s;
  const sh = h / s;
  g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}

function background(g, scene) {
  g.fillStyle = "#F8F8F9";
  g.fillRect(0, 0, WIDTH, HEIGHT);
  if (scene) {
    const w = 1500;
    const h = (w * scene.naturalHeight) / scene.naturalWidth;
    g.drawImage(scene, -210, HEIGHT - h + 120, w, h);
  }
  const sky = g.createLinearGradient(0, 0, 0, 1500);
  sky.addColorStop(0, "rgba(232, 235, 252, 0.95)");
  sky.addColorStop(1, "rgba(232, 235, 252, 0)");
  g.fillStyle = sky;
  g.fillRect(0, 0, WIDTH, 1500);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#C9D1FF";
  for (let i = 0; i < 90; i += 1) {
    g.globalAlpha = 0.3 + rnd() * 0.4;
    g.beginPath();
    g.arc(rnd() * WIDTH, rnd() * HEIGHT * 0.85, 3 + rnd() * 7, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** FinEd logo on the left, the WinterArc pill on the right. */
function header(g, mark, y) {
  if (mark) g.drawImage(mark, 70, y - 44, 62, 54);
  g.textAlign = "left";
  g.fillStyle = PURPLE;
  g.font = `800 44px ${JAKARTA}`;
  g.fillText("FinEd", 142, y);
  const pill = W.rushStory.pill;
  g.font = `800 26px ${NUNITO}`;
  const pw = g.measureText(pill).width + 52;
  inkBox(g, WIDTH - 70 - pw, y - 40, pw, 54, 27, { fill: "#FFFFFF", off: 4, border: 3 });
  g.fillStyle = INK;
  g.textAlign = "center";
  g.fillText(pill, WIDTH - 70 - pw / 2, y - 4);
}

/** Small white chips in a centred row (wraps onto a second row if needed). */
function chips(g, items, y, { fill = "#FFFFFF", color = INK, size = 27, maxW = 940 } = {}) {
  g.font = `800 ${size}px ${NUNITO}`;
  const pad = 24;
  const gap = 14;
  const h = size + 28;
  const widths = items.map((t) => g.measureText(t).width + pad * 2);
  const rows = [[]];
  let w = 0;
  widths.forEach((cw, i) => {
    if (w && w + gap + cw > maxW) {
      rows.push([]);
      w = 0;
    }
    rows[rows.length - 1].push(i);
    w += (w ? gap : 0) + cw;
  });
  rows.forEach((row, r) => {
    const total = row.reduce((s, i) => s + widths[i], 0) + gap * (row.length - 1);
    let x = CX - total / 2;
    const ry = y + r * (h + 12);
    row.forEach((i) => {
      inkBox(g, x, ry, widths[i], h, h / 2, { fill, off: 0, border: 3 });
      g.fillStyle = color;
      g.textAlign = "center";
      g.fillText(items[i], x + widths[i] / 2, ry + h / 2 + size * 0.36);
      x += widths[i] + gap;
    });
  });
  return rows.length * (h + 12) - 12;
}

/** The rewards: purple box, "₹55,000 prize pool", then each prize as a chip. */
function rewards(g, y, h = 250) {
  const R = W.rushStory;
  const tight = h < 230;
  inkBox(g, 70, y, WIDTH - 140, h, 32, { fill: PURPLE, off: 10, border: 5 });
  g.textAlign = "center";
  g.fillStyle = AMBER;
  g.font = `800 24px ${JAKARTA}`;
  spaced(g, R.rewardsKicker, CX + 3, y + (tight ? 46 : 54), 4);
  g.fillStyle = "#FFFFFF";
  fit(g, R.rewardsTitle, 800, tight ? 66 : 72, 50, 880);
  g.fillText(R.rewardsTitle, CX, y + (tight ? 112 : 132));
  chips(g, R.rewards, y + (tight ? 132 : 160), { fill: AMBER, size: 25 });
}

/** "What is WinterArc?": a white box with three short lines. */
function about(g, y) {
  const R = W.rushStory;
  const h = 196;
  inkBox(g, 70, y, WIDTH - 140, h, 28, { fill: "#FFFFFF", off: 8, border: 4 });
  g.textAlign = "left";
  g.fillStyle = PURPLE;
  g.font = `800 36px ${JAKARTA}`;
  g.fillText(R.aboutTitle, 110, y + 54);
  R.aboutLines.forEach((line, i) => {
    const ly = y + 100 + i * 38;
    g.fillStyle = AMBER;
    g.beginPath();
    g.arc(122, ly - 10, 9, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = INK;
    fit(g, line, 700, 29, 22, 820, NUNITO);
    g.fillText(line, 148, ly);
  });
}

/** "Join with my code ABC123", the link-sticker gap, then the partners. */
async function footer(g, code, partnerImgs, social) {
  const R = W.rushStory;
  // the code
  const y = 1300;
  const label = R.codeLabel;
  g.font = `800 30px ${NUNITO}`;
  const lw = g.measureText(label).width;
  g.font = `800 44px ${JAKARTA}`;
  const value = (code || "").toUpperCase();
  const vw = value ? textW(g, value, 3) : 0;
  const total = value ? lw + 24 + vw + 80 : g.measureText("myfined.com/winterarc").width + 80;
  inkBox(g, CX - total / 2, y, total, 80, 40, { fill: AMBER, off: 6, border: 4 });
  g.textAlign = "left";
  g.fillStyle = INK;
  if (value) {
    g.font = `800 30px ${NUNITO}`;
    g.fillText(label, CX - total / 2 + 40, y + 51);
    g.font = `800 44px ${JAKARTA}`;
    spaced(g, value, CX - total / 2 + 40 + lw + 24, y + 56, 3);
  } else {
    g.font = `800 44px ${JAKARTA}`;
    g.textAlign = "center";
    g.fillText("myfined.com/winterarc", CX, y + 56);
  }

  // the gap for Instagram's link sticker (the sticker sits on top of it)
  const ly = 1410;
  g.save();
  g.setLineDash([16, 12]);
  g.lineWidth = 4;
  g.strokeStyle = "rgba(65, 0, 188, 0.45)";
  g.fillStyle = "rgba(255, 255, 255, 0.7)";
  rr(g, CX - 260, ly, 520, 96, 48);
  g.fill();
  g.stroke();
  g.restore();
  icon(g, LINK, CX - 150, ly + 30, 36, PURPLE);
  g.textAlign = "left";
  g.fillStyle = PURPLE;
  g.font = `800 32px ${NUNITO}`;
  g.fillText(R.linkHint, CX - 104, ly + 60);

  // presented by
  const partners = W.show.sponsor ? W.sponsors || [] : [];
  const logos = partners
    .map((p, i) => ({ img: partnerImgs[i], h: 40 * (p.logoScale || 1) }))
    .filter((l) => l.img)
    .map((l) => ({ ...l, w: (l.img.naturalWidth / l.img.naturalHeight) * l.h }));
  // the social media partner on its own line, under the presented-by pill
  socialPartnerLine(g, social, { x: CX, y: 1664, h: 56, px: 19 });
  if (!logos.length) return;
  const GAP = 36;
  g.font = `800 19px ${JAKARTA}`;
  const tag = "PRESENTED BY";
  const tw = textW(g, tag, 3);
  const all = tw + 30 + logos.reduce((s, l) => s + l.w, 0) + GAP * (logos.length - 1);
  const py = 1570;
  g.fillStyle = "rgba(255, 255, 255, 0.92)";
  rr(g, CX - all / 2 - 34, py - 44, all + 68, 88, 44);
  g.fill();
  let x = CX - all / 2;
  g.fillStyle = INK_2;
  g.textAlign = "left";
  spaced(g, tag, x, py + 7, 3);
  x += tw + 30;
  logos.forEach((l, i) => {
    if (i > 0) {
      g.fillStyle = "rgba(98, 93, 109, 0.35)";
      g.fillRect(x - GAP / 2 - 1, py - 20, 2, 40);
    }
    g.drawImage(l.img, x, py - l.h / 2, l.w, l.h);
    x += l.w + GAP;
  });
}

// --- The three cards ------------------------------------------------------------

function daysCard(g, { name, doneDays = [] }) {
  const R = W.rushStory;
  const done = new Set(doneDays);

  g.textAlign = "center";
  g.fillStyle = INK_2;
  g.font = `800 26px ${JAKARTA}`;
  const kicker = name ? `${name.trim().split(" ")[0].toUpperCase()}'S WINTERARC` : "MY WINTERARC";
  spaced(g, kicker, CX + 3, 350, 4);
  const title = `${done.size} ${done.size === 1 ? "day" : "days"} done`;
  g.fillStyle = PURPLE;
  fit(g, title, 800, 100, 60, 900);
  const tw = Math.min(g.measureText(title).width, 900);
  g.strokeStyle = AMBER;
  g.lineWidth = 10;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(CX - tw / 2, 462);
  g.bezierCurveTo(CX - tw / 4, 448, CX + tw / 4, 446, CX + tw / 2, 456);
  g.stroke();
  g.fillText(title, CX, 444);
  g.fillStyle = INK;
  g.font = `700 30px ${NUNITO}`;
  g.fillText(R.daysLine, CX, 512);

  // the 30 doors: 6 a row, gold with a tick when done
  const cols = 6;
  const cw = 124;
  const ch = 46;
  const gap = 10;
  const gx = CX - (cols * cw + (cols - 1) * gap) / 2;
  const gy = 548;
  for (let d = 1; d <= W.totalDays; d += 1) {
    const i = d - 1;
    const x = gx + (i % cols) * (cw + gap);
    const y = gy + Math.floor(i / cols) * (ch + gap);
    const isDone = done.has(d);
    inkBox(g, x, y, cw, ch, 12, { fill: isDone ? AMBER : "rgba(255, 255, 255, 0.85)", off: isDone ? 3 : 0, border: 3, stroke: isDone ? INK : LAVENDER });
    g.fillStyle = isDone ? INK : "#8C88A0";
    g.font = `800 25px ${JAKARTA}`;
    g.textAlign = "center";
    g.fillText(isDone ? `✓ ${d}` : String(d), x + cw / 2, y + 32);
  }

  about(g, 845);
  rewards(g, 1064, 200);
}

function winnerCard(g, { name, college, winDay }) {
  const R = W.rushStory;
  g.textAlign = "center";

  const pill = `${W.name} · Day ${winDay} winner`;
  g.font = `700 28px ${NUNITO}`;
  const pw = g.measureText(pill).width + 100;
  inkBox(g, CX - pw / 2, 322, pw, 58, 29, { fill: "#FFFFFF", off: 0, border: 3, stroke: LAVENDER });
  icon(g, TROPHY, CX - pw / 2 + 26, 336, 30, PURPLE);
  g.fillStyle = PURPLE;
  g.fillText(pill, CX + 18, 361);

  const who = (name || "").trim() || "WinterArc winner";
  fit(g, who, 800, 92, 50, 920);
  const nw = Math.min(g.measureText(who).width, 920);
  g.strokeStyle = AMBER;
  g.lineWidth = 10;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(CX - nw / 2, 484);
  g.bezierCurveTo(CX - nw / 4, 470, CX + nw / 4, 468, CX + nw / 2, 478);
  g.stroke();
  g.fillStyle = PURPLE;
  g.fillText(who, CX, 466);

  let y = 512;
  if (college && college.trim()) {
    const t = college.trim();
    fit(g, t, 800, 30, 20, 700, NUNITO);
    const cw = g.measureText(t).width + 110;
    inkBox(g, CX - cw / 2, y, cw, 58, 29, { fill: AMBER, off: 5, border: 3 });
    icon(g, CAP, CX - cw / 2 + 32, y + 14, 30, INK);
    g.fillStyle = INK;
    g.fillText(t, CX + 20, y + 40);
    y += 86;
  } else {
    y += 20;
  }
  g.fillStyle = INK;
  g.font = `800 34px ${JAKARTA}`;
  g.fillText(`Topped Day ${winDay} and won`, CX, y + 28);

  // what they won, as two pills: cash + Aguafuel voucher (no amounts)
  const py = y + 54;
  const a = R.winnerPrizes[0];
  const b = R.winnerPrizes[1];
  g.font = `800 34px ${JAKARTA}`;
  const aw = g.measureText(a).width + 60;
  const bw = g.measureText(b).width + 60;
  const total = aw + 64 + bw;
  let x = CX - total / 2;
  inkBox(g, x, py, aw, 76, 38, { fill: AMBER, off: 6, border: 4 });
  g.fillStyle = INK;
  g.fillText(a, x + aw / 2, py + 50);
  x += aw;
  g.fillStyle = PURPLE;
  g.font = `800 46px ${JAKARTA}`;
  g.fillText("+", x + 32, py + 54);
  x += 64;
  inkBox(g, x, py, bw, 76, 38, { fill: PURPLE, off: 6, border: 4 });
  g.fillStyle = "#FFFFFF";
  g.font = `800 34px ${JAKARTA}`;
  g.fillText(b, x + bw / 2, py + 50);

  about(g, 845);
  rewards(g, 1064, 200);
}

function prizeCard(g, { imagicaa, bottles }) {
  const R = W.rushStory;
  g.textAlign = "center";
  g.fillStyle = INK;
  fit(g, R.dareTop, 800, 104, 70, 920);
  g.fillText(R.dareTop, CX, 420);
  fit(g, R.dareBottom, 800, 104, 70, 920);
  const dw = Math.min(g.measureText(R.dareBottom).width, 920);
  g.strokeStyle = AMBER;
  g.lineWidth = 12;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(CX - dw / 2, 548);
  g.bezierCurveTo(CX - dw / 4, 532, CX + dw / 4, 530, CX + dw / 2, 542);
  g.stroke();
  g.fillStyle = PURPLE;
  g.fillText(R.dareBottom, CX, 530);

  // the prizes as pictures: Imagicaa's park, Aguafuel's bottles
  const py = 600;
  tilted(g, 400, py + 190, 600, 360, -3, () => {
    inkBox(g, 0, 0, 600, 360, 26, { fill: "#FFFFFF", off: 10, border: 5 });
    if (imagicaa) {
      g.save();
      rr(g, 12, 12, 576, 336, 18);
      g.clip();
      cover(g, imagicaa, 12, 12, 576, 336);
      g.restore();
    }
    g.font = `800 30px ${NUNITO}`;
    const t = R.imagicaaTag;
    const w = g.measureText(t).width + 44;
    inkBox(g, 24, 280, w, 52, 26, { fill: AMBER, off: 0, border: 3 });
    g.fillStyle = INK;
    g.textAlign = "left";
    g.fillText(t, 46, 316);
  });
  tilted(g, 830, py + 230, 300, 380, 4, () => {
    inkBox(g, 0, 0, 300, 380, 26, { fill: "#1E1A2E", off: 10, border: 5 });
    bottles.forEach((b, i) => {
      if (!b) return;
      const h = 262;
      const w = (b.naturalWidth / b.naturalHeight) * h;
      g.drawImage(b, 95 + i * 110 - w / 2, 26, w, h);
    });
    g.font = `800 26px ${NUNITO}`;
    const t = R.aguafuelTag;
    const w = g.measureText(t).width + 40;
    inkBox(g, 150 - w / 2, 306, w, 50, 25, { fill: AMBER, off: 0, border: 3 });
    g.fillStyle = INK;
    g.textAlign = "center";
    g.fillText(t, 150, 341);
  });

  rewards(g, 1010, 250);
}

/**
 * Draws one story card and resolves a PNG blob.
 * card: 'days' | 'winner' | 'prize'. name: full name. code: referral code.
 * days: doneDays (day numbers). winner: winDay, college.
 */
export async function drawRushStory({ card, name, college, code, doneDays, points, streak, winDay }) {
  await fonts();
  const partners = W.show.sponsor ? W.sponsors || [] : [];
  const [scene, mark, imagicaa, blue, lychee, social, ...partnerImgs] = await Promise.all([
    loadImage(sceneImg),
    loadImage(markImg),
    card === "prize" ? loadImage("/sponsors/rush/imagicaa-park.webp") : null,
    card === "prize" ? loadImage("/sponsors/rush/aguafuel-blueberry.webp") : null,
    card === "prize" ? loadImage("/sponsors/rush/aguafuel-lychee.webp") : null,
    W.socialPartner ? loadImage(W.socialPartner.logo) : null,
    ...partners.map((p) => loadImage(p.logo)),
  ]);

  const c = document.createElement("canvas");
  c.width = WIDTH;
  c.height = HEIGHT;
  const g = c.getContext("2d");
  background(g, scene);
  header(g, mark, 262);
  if (card === "winner") winnerCard(g, { name, college, winDay });
  else if (card === "prize") prizeCard(g, { imagicaa, bottles: [blue, lychee] });
  else daysCard(g, { name, doneDays, points, streak });
  await footer(g, code, partnerImgs, social);

  return new Promise((resolve) => c.toBlob(resolve, "image/png"));
}
