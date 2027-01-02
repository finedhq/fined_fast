// Figures that play by themselves. A tap takes over; reduced motion never moves.
import { useEffect, useState } from "react";
import { reduced } from "./waMotion";

/** Steps 0..n-1 in a loop while `auto` is on. Returns [index, choose, auto, restart]. */
export function useLoop(n, ms) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(() => !reduced());
  useEffect(() => {
    if (!auto) return undefined;
    const t = setInterval(() => !document.hidden && setI((k) => (k + 1) % n), ms);
    return () => clearInterval(t);
  }, [auto, n, ms]);
  return [i, (k) => { setAuto(false); setI(k); }, auto, () => { setI(0); setAuto(true); }];
}
