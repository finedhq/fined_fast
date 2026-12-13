// Helpers for CrossSell.jsx (kept apart so that file only exports components).
import { useEffect, useRef, useState } from "react";
import { CROSS_SELL as X, WINTERARC as W } from "./winterarcConfig";
import { claimWinterArcBonus, openWinterArcContent } from "../../services/api";
import { trackEvent } from "../../utils/analytics";

/** The milestone a person has reached and not hidden yet (hub). */
export function shareMilestone(bestStreak, finished) {
  if (finished) return W.totalDays;
  return [...X.shareMilestones].reverse().find((m) => m < W.totalDays && bestStreak >= m) || null;
}

const hiddenKey = (m) => `fined_wa_share_hidden_${m}`;
export const shareHidden = (m) => {
  try {
    return !!localStorage.getItem(hiddenKey(m));
  } catch {
    return false;
  }
};
export const hideShare = (m) => {
  try {
    localStorage.setItem(hiddenKey(m), "1");
  } catch {
    // ignore
  }
};

// --- Content points ---------------------------------------------------------

const inChallenge = () => {
  const now = Date.now();
  return now >= Date.parse(W.startsAt) && now < Date.parse(W.startsAt) + W.totalDays * 86400000;
};

/**
 * WinterArc points for an article or course module page.
 * On load it tells the server the page was opened (that starts the item's
 * minimum time, checked on the server) and learns what the item pays. Once
 * `ready` is true (read to the end / module finished) it collects them:
 *   - too early: tries again when the minimum time is up (while the page is open)
 *   - module not saved yet: tries again a few times
 *   - hourly limit: says so, and tries again when there's room
 * Silent for anyone not on WinterArc. Returns
 *   { info, awarded, limit, readyAt }: info = { per_item, points, earned } or
 *   null, awarded = points just paid (0 if none), limit = { retryAt, cap } or
 *   null, readyAt = when the minimum time is up (ms), for a countdown.
 */
export function useContentBonus(kind, ref, ready, enabled = true) {
  const [info, setInfo] = useState(null);
  const [awarded, setAwarded] = useState(0);
  const [limit, setLimit] = useState(null);
  // When the item's minimum time is up (from the server's first opening), for
  // the countdown. Kept apart from `info` so updating it doesn't re-collect.
  const [readyAt, setReadyAt] = useState(null);
  const timer = useRef(null);
  const tries = useRef(0);
  const busy = useRef(false);

  // Opening: starts the minimum time (a new item should mount afresh, e.g.
  // with key={slug}, so nothing from the last one is kept)
  useEffect(() => {
    tries.current = 0;
    if (!enabled || !ref || !inChallenge()) return undefined;
    let live = true;
    openWinterArcContent(kind, ref)
      .then((res) => {
        if (!live || !res?.open) return;
        setInfo(res);
        const wait = res.ready_in ?? res.min_seconds;
        if (res.per_item && wait != null) setReadyAt(Date.now() + wait * 1000);
      })
      .catch(() => {});
    return () => {
      live = false;
      clearTimeout(timer.current);
    };
  }, [kind, ref, enabled]);

  // Collecting, once read
  useEffect(() => {
    if (!enabled || !ready || !info || info.earned || awarded) return undefined;
    let live = true;
    const later = (ms) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(claim, Math.min(Math.max(ms, 1000), 3600000));
    };
    function claim() {
      if (!live || busy.current || !inChallenge()) return;
      busy.current = true;
      tries.current += 1;
      claimWinterArcBonus(kind, ref)
        .then((res) => {
          if (!live) return;
          if (res?.awarded) {
            setLimit(null);
            setAwarded(res.points || X.bonusPoints);
            setInfo((i) => (i ? { ...i, earned: true } : i));
            trackEvent("winterarc_content_bonus", { kind, ref, points: res.points });
          } else if (res?.already) {
            setInfo((i) => (i ? { ...i, earned: true } : i)); // nothing more to collect here
          } else if (tries.current > 20) {
            // give up quietly; reopening the page starts over
          } else if (res?.reason === "too_early") {
            setReadyAt(Date.now() + (res.wait || 5) * 1000);
            later((res.wait || 5) * 1000 + 500);
          } else if (res?.reason === "not_finished" && tries.current <= 4) {
            later(3000); // the module's last save may still be on its way
          } else if (res?.reason === "not_opened") {
            openWinterArcContent(kind, ref).then((o) => live && o?.open && later((o.min_seconds || 60) * 1000 + 500)).catch(() => {});
          } else if (res?.reason === "hourly_limit") {
            const at = Date.parse(res.retry_at);
            setLimit({ retryAt: at, cap: res.limit });
            later(at - Date.now() + 1000);
          }
        })
        .catch(() => {})
        .finally(() => {
          busy.current = false;
        });
    }
    claim();
    return () => {
      live = false;
      clearTimeout(timer.current);
    };
  }, [kind, ref, ready, enabled, info, awarded]);

  return { info, awarded, limit, readyAt };
}
