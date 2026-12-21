// Whether a phone is held sideways (short and wide), for the large-chart
// chapters of the TA course: the chart then fills the screen and the step's
// text becomes a pull-up drawer (scrolly-bigchart.css).
import { useEffect, useState } from "react";

export const LANDSCAPE_QUERY = "(orientation: landscape) and (max-height: 520px)";

export default function useLandscapePhone(enabled = true) {
  const [on, setOn] = useState(() => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(LANDSCAPE_QUERY).matches);
  useEffect(() => {
    if (!enabled || !window.matchMedia) return undefined;
    const mq = window.matchMedia(LANDSCAPE_QUERY);
    const onChange = () => setOn(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [enabled]);
  return enabled && on;
}
