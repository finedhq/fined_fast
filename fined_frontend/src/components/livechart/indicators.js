// Indicators computed on the client from closes. Each returns an array the
// same length as the input with null where there is not enough history.
const r2 = (v) => Math.round(v * 100) / 100;

export function sma(closes, n) {
  let sum = 0;
  return closes.map((c, i) => {
    sum += c;
    if (i >= n) sum -= closes[i - n];
    return i + 1 < n ? null : r2(sum / n);
  });
}

export function ema(closes, n) {
  const k = 2 / (n + 1);
  let prev = null;
  return closes.map((c, i) => {
    if (i + 1 < n) return null;
    if (prev == null) prev = closes.slice(0, n).reduce((s, v) => s + v, 0) / n;
    else prev = c * k + prev * (1 - k);
    return r2(prev);
  });
}

export function rsi(closes, n = 14) {
  const out = closes.map(() => null);
  let gain = 0;
  let loss = 0;
  for (let i = 1; i < closes.length; i += 1) {
    const d = closes[i] - closes[i - 1];
    const g = Math.max(0, d);
    const l = Math.max(0, -d);
    if (i <= n) {
      gain += g / n;
      loss += l / n;
    } else {
      gain = (gain * (n - 1) + g) / n;
      loss = (loss * (n - 1) + l) / n;
    }
    if (i >= n) out[i] = r2(loss === 0 ? 100 : 100 - 100 / (1 + gain / loss));
  }
  return out;
}

export function macd(closes, fast = 12, slow = 26, signal = 9) {
  const f = ema(closes, fast);
  const s = ema(closes, slow);
  const line = closes.map((_, i) => (f[i] == null || s[i] == null ? null : r2(f[i] - s[i])));
  const start = line.findIndex((v) => v != null);
  const sig = closes.map(() => null);
  if (start >= 0) {
    const e = ema(line.slice(start), signal);
    e.forEach((v, j) => (sig[start + j] = v));
  }
  const hist = line.map((v, i) => (v == null || sig[i] == null ? null : r2(v - sig[i])));
  return { line, signal: sig, hist };
}

/** Pairs values with bar times for a line series, dropping the nulls. */
export const toLine = (bars, values) =>
  bars.map((b, i) => ({ time: b.time, value: values[i] })).filter((p) => p.value != null);
