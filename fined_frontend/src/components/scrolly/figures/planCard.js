// The Day 29 plan as a PNG, drawn on a canvas in the reader's browser.
// Nothing is uploaded. rows = [[label, value, small print?], …].
const INK = "#171321";
const SOFT_INK = "#3E3A4A";
const PURPLE = "#4100BC";
const JAKARTA = "'Plus Jakarta Sans', 'Segoe UI', sans-serif";
const NUNITO = "'Nunito', 'Segoe UI', sans-serif";

export async function drawPlanCard(rows) {
  try {
    await Promise.all([document.fonts?.load(`800 48px ${JAKARTA}`), document.fonts?.load(`700 32px ${NUNITO}`)]);
  } catch {
    // the fallback fonts are fine
  }
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1350;
  const g = c.getContext("2d");
  const box = (x, y, w, h, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  g.fillStyle = "#EEEBFF";
  g.fillRect(0, 0, 1080, 1350);
  box(72, 72, 952, 1222, 40, INK);
  box(56, 56, 952, 1222, 40, "#FFFFFF");
  g.textAlign = "left";
  g.fillStyle = PURPLE;
  g.font = `800 30px ${JAKARTA}`;
  g.fillText("FinEd · WinterArc Day 29", 110, 136);
  g.fillStyle = INK;
  g.font = `800 68px ${JAKARTA}`;
  g.fillText("My money plan", 110, 222);
  rows.forEach(([label, value, small], i) => {
    const y = 268 + i * 146;
    box(110, y, 844, 128, 24, i % 2 ? "#FFF6DE" : "#F4F1FF");
    g.fillStyle = SOFT_INK;
    g.font = `700 28px ${NUNITO}`;
    g.fillText(label, 142, y + 42);
    g.fillStyle = INK;
    let px = 38;
    do g.font = `800 ${px}px ${JAKARTA}`;
    while (g.measureText(value).width > 780 && (px -= 2) > 20);
    g.fillText(value, 142, y + (small ? 80 : 92));
    if (small) {
      g.fillStyle = SOFT_INK;
      g.font = `600 23px ${NUNITO}`;
      g.fillText(small, 142, y + 112);
    }
  });
  g.fillStyle = SOFT_INK;
  g.font = `600 24px ${NUNITO}`;
  g.fillText("Made for learning, not financial advice. * sample mix", 110, 1186);
  g.fillStyle = PURPLE;
  g.font = `800 28px ${JAKARTA}`;
  g.fillText("myfined.com/winterarc", 110, 1232);
  return new Promise((resolve) => c.toBlob(resolve, "image/png"));
}
