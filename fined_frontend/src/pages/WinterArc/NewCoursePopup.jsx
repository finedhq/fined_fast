// "New course launched" popup on the WinterArc hub and day pages (owner 2026-12-21): the
// Technical Analysis 1: Reading Charts course, with its thumbnail and
// description from the courses list, free for a limited time. WinterArc look
// (purple + gold, snow, chunky gold button). Shows once a day (IST) until the
// member opens the course. Stays hidden if the course isn't published.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiXBold, PiArrowRightBold, PiSnowflakeBold, PiRocketLaunchFill, PiBooksFill, PiClockFill, PiGiftFill } from "react-icons/pi";
import { getCourses } from "../../services/api";
import { trackEvent } from "../../utils/analytics";
import SnowField from "./SnowField";
import "./NewCoursePopup.css";

const COURSE_SLUG = "technical-analysis-1";
const KEY_CLOSED = "wa_newcourse_closed_on";
const KEY_OPENED = "wa_newcourse_opened";

const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

// little candles that grow in, up-trend, across the thumbnail's foot
const CANDLES = [
  { h: 22, up: true }, { h: 14, up: false }, { h: 30, up: true }, { h: 26, up: true },
  { h: 16, up: false }, { h: 38, up: true }, { h: 46, up: true }, { h: 58, up: true },
];

export default function NewCoursePopup({ delay = 1500, hold = false }) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [course, setCourse] = useState(null);
  const [open, setOpen] = useState(false);
  const cardRef = useRef(null);
  const ctaRef = useRef(null);

  useEffect(() => {
    if (hold || read(KEY_OPENED) || read(KEY_CLOSED) === todayIST()) return undefined;
    let alive = true;
    let t;
    getCourses()
      .then((list) => {
        const c = (Array.isArray(list) ? list : list?.courses || []).find((x) => x.slug === COURSE_SLUG);
        if (!alive || !c) return;
        setCourse(c);
        // wait while another popup (e.g. the phone prompt) is open, so they never stack
        const show = () => {
          if (!alive) return;
          if (document.querySelector('[role="dialog"][aria-modal="true"]')) { t = setTimeout(show, 1500); return; }
          if (read(KEY_CLOSED) === todayIST() || read(KEY_OPENED)) return;
          setOpen(true);
          trackEvent("new_course_popup_view", { course: COURSE_SLUG });
        };
        t = setTimeout(show, delay);
      })
      .catch(() => {});
    return () => { alive = false; clearTimeout(t); };
  }, [hold, delay]);

  const close = () => {
    setOpen(false);
    write(KEY_CLOSED, todayIST());
    trackEvent("new_course_popup_close", { course: COURSE_SLUG });
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => ctaRef.current?.focus({ preventScroll: true }), 50);
    return () => { document.removeEventListener("keydown", onKey); clearTimeout(t); };
  }, [open]);

  const go = () => {
    write(KEY_OPENED, "1");
    trackEvent("new_course_popup_click", { course: COURSE_SLUG });
    setOpen(false);
    navigate(`/courses/${course.slug}`);
  };

  const ease = [0.16, 1, 0.3, 1];
  const rise = (i) => (reduce ? {} : {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.25 + i * 0.07, duration: 0.45, ease },
  });

  return createPortal(
    <AnimatePresence>
      {open && course && (
        <motion.div
          className="ncp-backdrop"
          onClick={(e) => e.target === e.currentTarget && close()}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
        >
          <motion.div
            ref={cardRef}
            className="ncp-card"
            role="dialog" aria-modal="true" aria-labelledby="ncp-title"
            initial={reduce ? false : { opacity: 0, y: 50, scale: 0.94, rotate: -1.5 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.97 }}
            transition={{ duration: 0.55, ease }}
          >
            <button type="button" className="ncp-x" onClick={close} aria-label="Close"><PiXBold /></button>

            <div className={`ncp-thumb${course.thumbnail_url ? " has-img" : ""}`}>
              {course.thumbnail_url && <img src={course.thumbnail_url} alt="" />}
              {!course.thumbnail_url && <div className="ncp-candles" aria-hidden="true">
                {CANDLES.map((c, i) => (
                  <motion.span
                    key={i}
                    className={c.up ? "up" : "down"}
                    style={{ height: c.h }}
                    initial={reduce ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.35 + i * 0.08, duration: 0.4, ease }}
                  />
                ))}
              </div>}
              <motion.span
                className="ncp-stamp"
                initial={reduce ? false : { scale: 2.4, rotate: -30, opacity: 0 }}
                animate={{ scale: 1, rotate: -12, opacity: 1 }}
                transition={{ delay: 0.9, type: "spring", stiffness: 380, damping: 14 }}
              >
                FREE<small>for now</small>
              </motion.span>
            </div>

            <div className="ncp-body">
              <motion.p className="ncp-eyebrow" {...rise(0)}>
                <PiRocketLaunchFill aria-hidden="true" /> New course just dropped
              </motion.p>
              <motion.h2 id="ncp-title" {...rise(1)}>
                {course.title.includes(":")
                  ? <>{course.title.split(":")[0]}: <span className="ncp-hl">{course.title.split(":").slice(1).join(":").trim()}</span></>
                  : course.title}
              </motion.h2>
              {course.description && <motion.p className="ncp-desc" {...rise(2)}>{course.description}</motion.p>}

              <motion.ul className="ncp-chips" {...rise(3)}>
                {course.modules_count > 0 && <li><PiBooksFill aria-hidden="true" /> {course.modules_count} modules</li>}
                <li><PiGiftFill aria-hidden="true" /> Free, limited time</li>
                <li><PiClockFill aria-hidden="true" /> Learn at your pace</li>
              </motion.ul>

              <motion.div className="ncp-actions" {...rise(4)}>
                <button ref={ctaRef} type="button" className="ncp-cta" data-snow-ledge="10" onClick={go}>
                  Start learning free <PiArrowRightBold aria-hidden="true" />
                </button>
                <button type="button" className="ncp-later" onClick={close}>Maybe later</button>
              </motion.div>
              <p className="ncp-foot"><PiSnowflakeBold aria-hidden="true" /> A WinterArc special</p>
            </div>
            <SnowField hostRef={cardRef} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
