// Small animation hooks for the WinterArc v2 figures (Day 10 on). Every hook
// jumps straight to the end when the reader prefers reduced motion, and only
// calls setState from timer / animation-frame callbacks.
import { useEffect, useRef, useState } from "react";

export const SPRING = { type: "spring", stiffness: 170, damping: 18 };
export const SOFT = { type: "spring", stiffness: 90, damping: 20 };
export const NONE = { duration: 0 };

export const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Counts 0 → total, one tick per `ms`, restarting when runKey changes. */
export function useTicker(total, ms, runKey, done) {
  const [p, setP] = useState(done ? total : 0);
  useEffect(() => {
    if (!runKey) return undefined;
    const instant = reduced();
    let k = 0;
    let timer = 0;
    const reset = setTimeout(() => setP(instant ? total : 0), 0);
    if (!instant) {
      timer = setInterval(() => {
        k += 1;
        setP(k);
        if (k >= total) clearInterval(timer);
      }, ms);
    }
    return () => {
      clearTimeout(reset);
      clearInterval(timer);
    };
  }, [runKey, total, ms]);
  return p;
}

/** Eases a number toward `target` over `ms`. */
export function useRoll(target, ms = 800) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const instant = reduced();
    const start = from.current;
    let raf;
    let t0;
    const tick = (now) => {
      t0 ??= now;
      const k = instant ? 1 : Math.min(1, (now - t0) / ms);
      const val = start + (target - start) * (1 - (1 - k) ** 3);
      setV(val);
      from.current = val;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/** True `ms` after runKey changes (false again on the next run); instant when reduced. */
export function useAfter(runKey, ms) {
  const [doneKey, setDoneKey] = useState(0);
  useEffect(() => {
    if (!runKey) return undefined;
    const t = setTimeout(() => setDoneKey(runKey), reduced() ? 0 : ms);
    return () => clearTimeout(t);
  }, [runKey, ms]);
  return runKey > 0 && doneKey === runKey;
}
