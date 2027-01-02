// Everything a student does in the sample is kept in this browser only.
import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "fined-college-w6-v2"; // v2: the saved shape changed with the redesign
export const TASKS = [
  { id: "a", path: "module-a", title: "What insurance does", kind: "Module A", minutes: 30, mark: "Not marked", note: "How many small payments cover one huge bill." },
  { id: "b", path: "module-b", title: "Read it, name someone, claim it", kind: "Module B", minutes: 30, mark: "Not marked", note: "A policy sheet, a form, a claim and a refusal." },
  { id: "quiz", path: "quiz", title: "Weekly quiz", kind: "Quiz", minutes: 10, mark: "10 marks", note: "Ten situations. Two attempts, your best one counts." },
  { id: "game", path: "game", title: "Kismat ka Pahiya", kind: "Game and worksheet", minutes: 90, mark: "10 marks", note: "Two rounds as the buyer, one as the insurer. Marks are for the worksheet, not your savings." },
  { id: "forum", path: "forum", title: "Buy now, or save first?", kind: "Forum", minutes: 20, mark: "Not marked", note: "Pick a side, then answer someone on the other one." },
  { id: "plan", path: "money-plan", title: "Money notebook, page 6", kind: "Money plan", minutes: 30, mark: "Counts in the final plan", note: "Your gap, your nominee and your next step." },
];

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

export function useStore() {
  const [data, setData] = useState(read);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* private window: the week still works, it just isn't kept */
    }
  }, [data]);
  const patch = useCallback((key, p) => setData((d) => ({ ...d, [key]: { ...(d[key] || {}), ...(typeof p === "function" ? p(d[key] || {}) : p) } })), []);
  const reset = useCallback(() => setData({}), []);
  return { data, patch, reset };
}

/** Counts seconds on a task while the tab is visible and used in the last 2 minutes. */
export function useTaskTimer(id, patch) {
  const last = useRef(0);
  useEffect(() => {
    last.current = Date.now();
    const seen = () => { last.current = Date.now(); };
    const names = ["pointerdown", "keydown", "scroll", "pointermove"];
    names.forEach((n) => window.addEventListener(n, seen, { passive: true }));
    const t = setInterval(() => {
      if (!document.hidden && Date.now() - last.current < 120000) patch("time", (x) => ({ [id]: (x[id] || 0) + 5 }));
    }, 5000);
    return () => {
      clearInterval(t);
      names.forEach((n) => window.removeEventListener(n, seen));
    };
  }, [id, patch]);
}
