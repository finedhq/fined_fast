/* Phase 2 welcome (owner, 15 Dec): the first time a WinterArc member opens
   the site after the joining bonus is released (with Day 16, 16 Dec 00:00), a
   confetti burst, then a popup with their bonus and a button to the FinCoins
   Store. Once per member per browser. Members who joined after 15 Dec get the
   same welcome without a bonus number. Mounted once in App.jsx. */
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { PiArrowRightBold, PiXBold } from "react-icons/pi";
import { getWinterArcWallet } from "../../services/api";
import { trackEvent } from "../../utils/analytics";
import FinCoin from "./FinCoin";
import { PHASE2, isPhase2 } from "./winterarcConfig";
import "./FinCoinsWelcome.css";

const SEEN_KEY = "fined_fincoins_welcome_v1";
const SHOW_AFTER_MS = 900;
// Pages where a popup would get in the way
const SKIP = [/^\/play/, /^\/admin/, /^\/fincoins/, /^\/onboarding/, /^\/cards\//, /^\/winterarc\/day\//];

const seenBy = (email) => {
  try { return (localStorage.getItem(SEEN_KEY) || "").split(",").includes(email); } catch { return false; }
};
const markSeen = (email) => {
  try {
    const list = (localStorage.getItem(SEEN_KEY) || "").split(",").filter(Boolean);
    if (!list.includes(email)) localStorage.setItem(SEEN_KEY, [...list, email].join(","));
  } catch { /* storage blocked: it may show again, which is fine */ }
};

/* A one-shot confetti burst on a full-window canvas (no library). */
function Confetti({ onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    const colors = ["#FFB600", "#FFD45C", "#4100BC", "#6D3BFF", "#4A3AFF", "#059669", "#FF6B9A"];
    const bits = [];
    const burst = (x, y, n, spread, power) => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * spread;
        const v = power * (0.55 + Math.random() * 0.6);
        bits.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          w: 6 + Math.random() * 7, h: 8 + Math.random() * 10,
          r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
          c: colors[(Math.random() * colors.length) | 0],
          coin: Math.random() < 0.22, life: 0,
        });
      }
    };
    burst(W * 0.5, H * 0.62, 150, Math.PI * 0.9, 17);
    burst(W * 0.12, H * 0.95, 60, Math.PI * 0.5, 19);
    burst(W * 0.88, H * 0.95, 60, Math.PI * 0.5, 19);
    let raf;
    const start = performance.now();
    const tick = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.life += 1;
        b.vy += 0.38; b.vx *= 0.992; b.vy *= 0.992;
        b.x += b.vx; b.y += b.vy; b.r += b.vr;
        const fade = Math.max(0, 1 - Math.max(0, t - start - 1800) / 900);
        ctx.globalAlpha = fade;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        if (b.coin) {
          ctx.scale(1, Math.abs(Math.cos(b.r * 2)) * 0.85 + 0.15);
          ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fillStyle = "#FFB600"; ctx.fill();
          ctx.lineWidth = 1.5; ctx.strokeStyle = "#171321"; ctx.stroke();
        } else {
          ctx.fillStyle = b.c;
          ctx.fillRect(-b.w / 2, -b.h / 2 * Math.abs(Math.cos(b.r)), b.w, b.h * Math.abs(Math.cos(b.r)) + 1);
        }
        ctx.restore();
      }
      if (t - start < 2700) raf = requestAnimationFrame(tick);
      else onDone();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return <canvas ref={ref} className="fcw-confetti" aria-hidden="true" />;
}

function CountUp({ value }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return undefined;
    const c = animate(0, value, { duration: 1.2, delay: 0.35, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { el.textContent = `+${Math.round(v)}`; } });
    return () => c.stop();
  }, [value, reduce]);
  return <span ref={ref}>+{value}</span>;
}

export default function FinCoinsWelcome() {
  const { isAuthenticated, isLoading, user } = useAuth0();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [wallet, setWallet] = useState(null);
  const [open, setOpen] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const ctaRef = useRef(null);
  const email = (user?.email || "").toLowerCase();
  const skip = SKIP.some((r) => r.test(pathname));

  useEffect(() => {
    if (isLoading || !isAuthenticated || !email || skip || !isPhase2() || seenBy(email)) return undefined;
    let live = true;
    let timer;
    getWinterArcWallet()
      .then((w) => {
        if (!live || !w?.enabled || !w.bonus_ready) return; // not a member, or no bonus yet
        timer = setTimeout(() => {
          if (!live) return;
          setWallet(w);
          setOpen(true);
          if (!reduce) setConfetti(true);
          markSeen(email);
          trackEvent("fincoins_welcome_view", { bonus: w.bonus || 0 });
        }, SHOW_AFTER_MS);
      })
      .catch(() => {}); // 403 for non-members: nothing to show
    return () => { live = false; clearTimeout(timer); };
  }, [isLoading, isAuthenticated, email, skip, reduce]);

  const close = useCallback(() => {
    setOpen(false);
    trackEvent("fincoins_welcome_close");
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => ctaRef.current?.focus({ preventScroll: true }), 60);
    return () => { document.removeEventListener("keydown", onKey); clearTimeout(t); };
  }, [open, close]);

  const go = () => {
    trackEvent("fincoins_welcome_click");
    setOpen(false);
    navigate("/fincoins");
  };

  const bonus = wallet?.bonus || 0;
  const doneConfetti = useCallback(() => setConfetti(false), []);

  return (
    <>
      {confetti && <Confetti onDone={doneConfetti} />}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fcw-backdrop"
            onClick={(e) => e.target === e.currentTarget && close()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <motion.div
              className="fcw-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="fcw-title"
              initial={reduce ? false : { opacity: 0, y: 40, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            >
              <button type="button" className="fcw-close" onClick={close} aria-label="Close">
                <PiXBold aria-hidden="true" />
              </button>
              <div className="fcw-glow" aria-hidden="true" />
              <motion.div
                className="fcw-coin"
                initial={reduce ? false : { scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.15 }}
              >
                <FinCoin size={88} />
              </motion.div>
              {bonus > 0 ? (
                <>
                  <p className="fcw-kicker">Your joining bonus</p>
                  <p className="fcw-amount" aria-label={`${bonus} ${PHASE2.coinName}`}>
                    <CountUp value={bonus} /> <small>{PHASE2.coinName}</small>
                  </p>
                  <h2 id="fcw-title">Welcome to Phase 2 of WinterArc</h2>
                  <p className="fcw-text">
                    They're already in your wallet. Every right answer from Day 16 earns more, and you can spend them on
                    Imagicaa passes, Aguafuel, cash and more.
                  </p>
                </>
              ) : (
                <>
                  <p className="fcw-kicker">New in WinterArc</p>
                  <h2 id="fcw-title">{PHASE2.coinName} are here</h2>
                  <p className="fcw-text">
                    Every right answer from Day 16 earns {PHASE2.coinName}. Spend them on Imagicaa passes, Aguafuel,
                    cash and more. You don't have to be first.
                  </p>
                </>
              )}
              <button type="button" ref={ctaRef} className="fcw-cta" onClick={go}>
                Explore the new {PHASE2.coinName} Store <PiArrowRightBold aria-hidden="true" />
              </button>
              <button type="button" className="fcw-later" onClick={close}>Maybe later</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
