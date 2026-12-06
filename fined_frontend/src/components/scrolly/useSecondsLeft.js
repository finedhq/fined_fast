import { useEffect, useState } from "react";

// WinterArc reading time: seconds left until `unlockAt` (a Date.now() time),
// ticking once a second; 0 once it has passed or when there is none.
export function useSecondsLeft(unlockAt) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!unlockAt) return undefined;
    const t = setInterval(() => {
      const at = Date.now();
      setNow(at);
      if (at >= unlockAt) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
  }, [unlockAt]);
  return unlockAt ? Math.max(0, Math.ceil((unlockAt - now) / 1000)) : 0;
}

export const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
