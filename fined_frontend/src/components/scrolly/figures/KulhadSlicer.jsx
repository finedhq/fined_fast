// WinterArc Day 10 v2 Chapter 1 — "What is a share?" (Kulhad Co.*), drawn
// as an illustrated chai shop and animated with motion (springs + motion values).
//   1.1 a knife cuts the shop into 4×4 / 7×7 / 10×10 slices, the pieces spring
//       apart and one slice lifts out with its price ("1 share = ₹50");
//   1.2 "Sell new shares": three investors throw coins into the shop, a new
//       gold column of shares springs in, the founder's ring eases 100% → 80%,
//       ₹12.5 crore and 40 outlets count up;
//   1.3 a balance scale with Kulhad (many ₹50 coins) and Chai Tapri (a few
//       ₹400 coins): after the reader's guess it tips to Kulhad, ₹62.5 crore
//       vs ₹40 crore;
//   1.4 "Buy 1 share": a coin travels order → broker → NSE/BSE → demat, each
//       stop lights up and a share certificate drops into the vault.
// Saved as state.kulhad = {pick, sold, bought}. Company and numbers made up.
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Num, ShopArt } from "./waArt";
import { SOFT, SPRING } from "./waMotion";
import { PiBankFill, PiCertificateFill, PiCoinsFill, PiDeviceMobileFill, PiReceiptFill, PiStorefrontFill, PiUserFill, PiVaultFill } from "react-icons/pi";
import { Seg } from "./WaKit";
import { saver, stepAt } from "./waState";
import { inr, inrBig, raise } from "./winterarcDays815Math";

const count = (n) => (n >= 1e7 ? `${(n / 1e7).toLocaleString("en-IN")} crore` : `${(n / 1e5).toLocaleString("en-IN")} lakh`);
/* 1.1 · cut the shop into slices */
function Slicer({ n, priceText }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const cell = 200 / n;
  const gap = Math.max(2, 14 / n);
  const lift = { r: 0, c: n - 1 };
  const cells = [];
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) cells.push({ r, c });
  const cut = (k) => (reduce ? { duration: 0 } : { duration: 0.35, delay: k * 0.03, ease: "easeOut" });
  return (
    <svg className="wk10v-slicer" viewBox="-24 -30 248 254" role="img" aria-label={`Kulhad Co. cut into ${n * n} equal slices`}>
      <defs>
        <symbol id={`shop-${id}`} viewBox="0 0 200 200">
          <ShopArt />
        </symbol>
        {cells.map(({ r, c }) => (
          <clipPath key={`${r}-${c}`} id={`cl-${id}-${r}-${c}`}>
            <rect x={c * cell} y={r * cell} width={cell} height={cell} />
          </clipPath>
        ))}
      </defs>
      {cells.map(({ r, c }) => {
        const isLift = r === lift.r && c === lift.c;
        const dx = (c - (n - 1) / 2) * gap;
        const dy = (r - (n - 1) / 2) * gap;
        return (
          <motion.g
            key={`${r}-${c}`}
            initial={{ x: 0, y: 0 }}
            animate={{ x: dx + (isLift ? 8 : 0), y: dy + (isLift ? -16 : 0) }}
            transition={reduce ? { duration: 0 } : { ...SPRING, delay: 0.55 + (isLift ? 0.35 : 0) }}
          >
            <use href={`#shop-${id}`} width="200" height="200" clipPath={`url(#cl-${id}-${r}-${c})`} />
            {isLift && (
              <motion.rect
                x={c * cell}
                y={r * cell}
                width={cell}
                height={cell}
                className="wk10v-lift"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={reduce ? { duration: 0 } : { delay: 0.9 }}
              />
            )}
          </motion.g>
        );
      })}
      {Array.from({ length: n - 1 }, (_, k) => (
        <g key={`k${k}`}>
          <motion.line x1={(k + 1) * cell} x2={(k + 1) * cell} y1="0" y2="200" className="wk10v-cut" initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: 0 }} transition={{ pathLength: cut(k), opacity: reduce ? { duration: 0 } : { delay: 0.55, duration: 0.2 } }} />
          <motion.line y1={(k + 1) * cell} y2={(k + 1) * cell} x1="0" x2="200" className="wk10v-cut" initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: 0 }} transition={{ pathLength: cut(k + n), opacity: reduce ? { duration: 0 } : { delay: 0.55, duration: 0.2 } }} />
        </g>
      ))}
      <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { delay: 1.1, ...SPRING }}>
        <rect x="118" y="-28" width="104" height="22" rx="11" className="wk10v-tag" />
        <text x="170" y="-13" textAnchor="middle" className="wk10v-tag-text">
          1 share = {priceText}
        </text>
      </motion.g>
    </svg>
  );
}

/* 1.2 · investors pay in, new shares join */
function Raise({ sold, runKey, newCount, cols, rows }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const cw = 160 / cols;
  const rh = 160 / rows;
  const investors = [40, 95, 150];
  return (
    <svg className="wk10v-raise" viewBox="0 0 320 200" role="img" aria-label={sold ? "Investors paid in and 25 lakh new shares joined the company" : "The founder owns every share"}>
      <defs>
        <symbol id={`rs-${id}`} viewBox="0 0 200 200">
          <ShopArt />
        </symbol>
      </defs>
      <motion.g animate={{ x: sold ? -10 : 10 }} transition={reduce ? { duration: 0 } : { ...SOFT, delay: sold ? 0.7 : 0 }}>
        <use href={`#rs-${id}`} x="20" y="20" width="160" height="160" />
        {Array.from({ length: cols - 1 }, (_, k) => (
          <line key={`v${k}`} x1={20 + (k + 1) * cw} x2={20 + (k + 1) * cw} y1="20" y2="180" className="wk10v-seam" />
        ))}
        {Array.from({ length: rows - 1 }, (_, k) => (
          <line key={`h${k}`} y1={20 + (k + 1) * rh} y2={20 + (k + 1) * rh} x1="20" x2="180" className="wk10v-seam" />
        ))}
        <rect x="20" y="20" width="160" height="160" rx="4" className="wk10v-outline" />
        {Array.from({ length: newCount }, (_, k) =>
          sold ? (
            <motion.g
              key={`${runKey}-n${k}`}
              initial={reduce ? false : { x: 120, y: -30, opacity: 0, rotate: 25 }}
              animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              transition={reduce ? { duration: 0 } : { ...SPRING, delay: 0.75 + k * 0.1 }}
            >
              <rect x="183" y={20 + k * rh + 1} width={cw - 3} height={rh - 2} rx="4" className="wk10v-newshare" />
              <text x={183 + (cw - 3) / 2} y={20 + k * rh + rh / 2 + 4} textAnchor="middle" className="wk10v-newshare-t">
                ₹
              </text>
            </motion.g>
          ) : (
            <rect key={`e${k}`} x="183" y={20 + k * rh + 1} width={cw - 3} height={rh - 2} rx="4" className="wk10v-slot" />
          ),
        )}
      </motion.g>
      {investors.map((y, i) => (
        <g key={y}>
          <g transform={`translate(${272} ${y - 14})`} className="wk10v-investor">
            <PiUserFill size={28} />
          </g>
          {sold &&
            !reduce &&
            [0, 1].map((j) => (
              <motion.g
                key={`${runKey}-${j}`}
                initial={{ x: 270, y: y - 4, opacity: 0, scale: 0.6 }}
                animate={{ x: [270, 215, 110], y: [y - 4, y - 50, 150], opacity: [0, 1, 0], scale: [0.6, 1, 0.8] }}
                transition={{ duration: 0.8, delay: i * 0.12 + j * 0.18, ease: "easeInOut" }}
              >
                <circle r="8" className="wk10v-coin" />
                <text y="3.5" textAnchor="middle" className="wk10v-coin-t">
                  ₹
                </text>
              </motion.g>
            ))}
        </g>
      ))}
    </svg>
  );
}

function Ring({ share }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk10v-ring" role="img" aria-label={`Founder owns ${Math.round(share * 100)}%`}>
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" className="wk10v-ring-new" />
        <motion.circle cx="50" cy="50" r="40" className="wk10v-ring-own" initial={false} animate={{ pathLength: share }} transition={reduce ? { duration: 0 } : { ...SOFT, delay: share < 1 ? 1 : 0 }} />
      </svg>
      <span>
        <strong>
          <Num value={share * 100} format={(v) => `${Math.round(v)}%`} />
        </strong>
        <small>Founder</small>
      </span>
    </div>
  );
}

/* 1.3 · weigh the two companies */
function Balance({ guessed, rows }) {
  const reduce = useReducedMotion();
  const angle = useSpring(0, { stiffness: 60, damping: 9 });
  useEffect(() => {
    const target = guessed ? -9 : 0;
    if (reduce) angle.jump(target);
    else angle.set(target);
  }, [guessed, reduce, angle]);
  const L = 108;
  const rad = (a) => (a * Math.PI) / 180;
  const lx = useTransform(angle, (a) => 160 - L * Math.cos(rad(a)));
  const ly = useTransform(angle, (a) => 58 - L * Math.sin(rad(a)));
  const rx = useTransform(angle, (a) => 160 + L * Math.cos(rad(a)));
  const ry = useTransform(angle, (a) => 58 + L * Math.sin(rad(a)));
  const pans = [
    { x: lx, y: ly, r: rows[0], coins: 10, size: 6.5 },
    { x: rx, y: ry, r: rows[1], coins: 3, size: 12 },
  ];
  return (
    <svg className="wk10v-balance" viewBox="0 0 320 210" role="img" aria-label={guessed ? `${rows[0].name} ${inrBig(rows[0].cap)}, ${rows[1].name} ${inrBig(rows[1].cap)}` : "A balance with both companies"}>
      <rect x="152" y="58" width="16" height="132" rx="4" className="wk10v-post" />
      <rect x="112" y="186" width="96" height="12" rx="6" className="wk10v-post" />
      <motion.line x1={lx} y1={ly} x2={rx} y2={ry} className="wk10v-beam" />
      <circle cx="160" cy="58" r="8" className="wk10v-pivot" />
      <AnimatePresence>
        {!guessed && (
          <motion.text x="160" y="34" textAnchor="middle" className="wk10v-q" initial={{ opacity: 0 }} animate={{ opacity: 1, scale: [1, 1.15, 1] }} exit={{ opacity: 0 }} transition={{ scale: { repeat: reduce ? 0 : Infinity, duration: 1.6 } }}>
            ?
          </motion.text>
        )}
      </AnimatePresence>
      {pans.map((p, i) => (
        <motion.g key={p.r.id} style={{ x: p.x, y: p.y }}>
          <line x1="0" y1="0" x2="-34" y2="46" className="wk10v-string" />
          <line x1="0" y1="0" x2="34" y2="46" className="wk10v-string" />
          <path d="M-44 46 Q0 70 44 46 Z" className="wk10v-pan" />
          {Array.from({ length: p.coins }, (_, k) => {
            const perRow = i ? 3 : 5;
            const cx = (k % perRow - (perRow - 1) / 2) * p.size * 2.1;
            const cy = 40 - Math.floor(k / perRow) * p.size * 1.5;
            return (
              <g key={k}>
                <ellipse cx={cx} cy={cy} rx={p.size} ry={p.size * 0.55} className="wk10v-pcoin" />
                {i === 1 && (
                  <text x={cx} y={cy + 3} textAnchor="middle" className="wk10v-pcoin-t">
                    ₹400
                  </text>
                )}
              </g>
            );
          })}
          <text y="86" textAnchor="middle" className="wk10v-pan-name">
            {p.r.name}
          </text>
          <AnimatePresence>
            {guessed && (
              <motion.g initial={{ opacity: 0, y: -8, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={reduce ? { duration: 0 } : { ...SPRING, delay: 0.5 }}>
                <rect x="-46" y="-34" width="92" height="22" rx="11" className={i ? "wk10v-cap" : "wk10v-cap is-win"} />
                <text y="-19" textAnchor="middle" className="wk10v-cap-t">
                  {inrBig(p.r.cap)}
                </text>
              </motion.g>
            )}
          </AnimatePresence>
        </motion.g>
      ))}
    </svg>
  );
}

/* 1.4 · the trip to the demat account */
const STOPS = [
  { x: 40, y: 112, Icon: PiDeviceMobileFill },
  { x: 125, y: 58, Icon: PiReceiptFill },
  { x: 205, y: 112, Icon: PiBankFill },
  { x: 284, y: 58, Icon: PiVaultFill },
];
const TRIP = 2.6;

function Route({ runKey, route, done }) {
  const reduce = useReducedMotion();
  const d = `M${STOPS.map((s) => `${s.x} ${s.y}`).join(" L")}`;
  const at = (i) => (i / (STOPS.length - 1)) * TRIP;
  return (
    <svg className="wk10v-route" viewBox="0 0 320 184" role="img" aria-label={route.map((r) => r.label).join(", then ")}>
      <path d={d} className="wk10v-path" />
      {runKey > 0 && !reduce && <motion.path key={runKey} d={d} className="wk10v-path-live" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: TRIP, ease: "linear" }} />}
      <g transform="translate(176 164)">
        <rect width="58" height="18" rx="5" className="wk10v-ticker" />
        <text x="29" y="12.5" textAnchor="middle" className="wk10v-ticker-t">
          KULHAD ₹50
        </text>
      </g>
      {STOPS.map((s, i) => {
        const lit = done || runKey > 0;
        return (
          <g key={s.x}>
            <motion.circle
              key={`${runKey}-${i}`}
              cx={s.x}
              cy={s.y}
              r="22"
              className="wk10v-stop"
              initial={false}
              animate={lit ? { scale: reduce ? 1 : [1, 1.18, 1], fill: "#e6fcf5", stroke: "#12b886" } : { scale: 1 }}
              transition={reduce || !runKey ? { duration: 0 } : { delay: at(i), duration: 0.45 }}
              style={{ transformOrigin: `${s.x}px ${s.y}px` }}
            />
            <g transform={`translate(${s.x - 12} ${s.y - 12})`} className="wk10v-stop-icon">
              <s.Icon size={24} />
            </g>
            <text x={s.x} y={s.y + 38} textAnchor="middle" className="wk10v-stop-label">
              {route[i].label}
            </text>
          </g>
        );
      })}
      {runKey > 0 && !reduce && (
        <motion.g
          key={`coin-${runKey}`}
          initial={{ x: STOPS[0].x, y: STOPS[0].y }}
          animate={{ x: STOPS.map((s) => s.x), y: STOPS.map((s) => s.y), opacity: [1, 1, 1, 0] }}
          transition={{ duration: TRIP, ease: "easeInOut", times: [0, 0.33, 0.66, 1] }}
        >
          <circle r="11" className="wk10v-coin" />
          <text y="4" textAnchor="middle" className="wk10v-coin-t">
            ₹
          </text>
        </motion.g>
      )}
      <AnimatePresence>
        {done && (
          <motion.g key={`cert-${runKey}`} initial={reduce ? false : { y: -40, opacity: 0, rotate: -20 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={SPRING}>
            <g transform="translate(296 14)" className="wk10v-cert">
              <PiCertificateFill size={22} />
            </g>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

export default function KulhadSlicer({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.kulhad || {};
  const save = saver(onState, "kulhad");
  const r = raise(c.raise);
  const pick = s.pick ?? c.pick;
  const opt = c.options[pick];
  const [raiseKey, setRaiseKey] = useState(0);
  const [tripKey, setTripKey] = useState(0);
  const [arrivedKey, setArrivedKey] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!tripKey) return undefined;
    const t = setTimeout(() => setArrivedKey(tripKey), reduce ? 0 : TRIP * 1000);
    return () => clearTimeout(t);
  }, [tripKey, reduce]);

  if (at === 0) {
    const n = Math.round(Math.sqrt(opt.tiles));
    const price = c.value / opt.shares;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage">
          <Slicer key={n} n={n} priceText={inr(price)} />
        </div>
        <Seg label="Number of shares" value={pick} onPick={(v) => save({ pick: v })} options={c.options.map((o, i) => ({ id: i, label: count(o.shares) }))} />
        <div className="wk10-price" aria-live="polite">
          <small>One share</small>
          <strong>
            <Num value={price} format={(v) => inr(v)} />
          </strong>
          <span>
            {count(opt.shares)} shares × {inr(price)} = {inrBig(c.value)}
          </span>
        </div>
        <p className="wf-out">{c.texts.slice}</p>
      </div>
    );
  }

  if (at === 1) {
    const share = s.sold ? r.stake : 1;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage">
          <Raise sold={!!s.sold} runKey={raiseKey} newCount={5} cols={4} rows={5} />
        </div>
        <div className="wk10v-row" aria-live="polite">
          <Ring share={share} />
          <div className="wk10v-stat">
            <small>Into Kulhad</small>
            <strong>
              <Num value={s.sold ? r.raised : 0} format={(v) => inrBig(v)} />
            </strong>
          </div>
          <div className="wk10v-stat">
            <small>New outlets</small>
            <strong>
              <Num value={s.sold ? c.raise.outlets : 0} format={(v) => String(Math.round(v))} />
            </strong>
            <span className="wk10v-shops" aria-hidden="true">
              {s.sold &&
                Array.from({ length: 8 }, (_, i) => (
                  <motion.i key={`${raiseKey}-${i}`} initial={reduce ? false : { scale: 0, y: 6 }} animate={{ scale: 1, y: 0 }} transition={{ ...SPRING, delay: 1.2 + i * 0.07 }}>
                    <PiStorefrontFill />
                  </motion.i>
                ))}
            </span>
          </div>
        </div>
        <div className="wk10v-legend">
          <span className="is-own">{c.texts.founder}: {count(c.raise.shares)} shares</span>
          <span className="is-new">{c.texts.newbies}: {count(c.raise.newShares)} shares</span>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setRaiseKey((k) => k + 1);
            save({ sold: true });
          }}
        >
          {s.sold ? "Play it again" : c.texts.sell}
        </motion.button>
        {s.sold && <p className="wf-out">{c.texts.sold}</p>}
      </div>
    );
  }

  if (at === 2) {
    const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
    const rows = [
      { id: "kulhad", name: c.name, price: c.raise.price, shares: r.total, cap: c.raise.price * r.total },
      { id: "tapri", name: c.rival.name, price: c.rival.price, shares: c.rival.shares, cap: c.rival.price * c.rival.shares },
    ];
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[2]}</p>
        <div className="wk10v-stage">
          <Balance guessed={guessed} rows={rows} />
        </div>
        <div className="wk10v-pair">
          {rows.map((x) => (
            <div key={x.id} className="wk10v-pair-card">
              <strong>{x.name}</strong>
              <span>{inr(x.price)} a share</span>
              {guessed ? (
                <small>
                  {count(x.shares)} × {inr(x.price)}
                </small>
              ) : (
                <small>? shares</small>
              )}
            </div>
          ))}
        </div>
        <p className="wf-out" aria-live="polite">{guessed ? c.texts.cap : c.texts.guess_first}</p>
      </div>
    );
  }

  const done = (tripKey > 0 && arrivedKey === tripKey) || (s.bought && !tripKey);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[3]}</p>
      <div className="wk10v-stage">
        <Route runKey={tripKey} route={c.route} done={done} />
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        disabled={tripKey > 0 && !done}
        onClick={() => {
          setTripKey((k) => k + 1);
          save({ bought: true });
        }}
      >
        <PiCoinsFill aria-hidden="true" /> {s.bought ? c.texts.again : c.texts.buy}
      </motion.button>
      {done && (
        <p className="wf-out" aria-live="polite">
          {c.texts.route_done}
        </p>
      )}
    </div>
  );
}
