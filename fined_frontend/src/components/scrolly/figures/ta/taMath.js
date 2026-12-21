// Plain helpers for the TA scenes (no components, so fast refresh stays happy).
/** Seeded made-up wiggle, for small illustrative lines only. */
export function wiggle(n, seed, start, step, drift = 0) {
  let x = seed;
  let v = start;
  const out = [];
  for (let i = 0; i < n; i += 1) {
    x = (x * 16807) % 2147483647;
    v += ((x / 2147483647) - 0.5) * step + drift;
    out.push(v);
  }
  return out;
}

/** Points for a polyline through `values` inside a w×h box. */
export function pointsFor(values, w, h, pad = 6, lo, hi) {
  const min = lo ?? Math.min(...values);
  const max = hi ?? Math.max(...values);
  const span = max - min || 1;
  return values.map((v, i) => [pad + (i / Math.max(1, values.length - 1)) * (w - 2 * pad), pad + (1 - (v - min) / span) * (h - 2 * pad)]);
}

