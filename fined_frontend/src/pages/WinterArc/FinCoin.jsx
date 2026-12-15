/* The FinCoins mark: a gold coin with an "F" (owner's pick, 15 Dec). One
   component so every place shows the same coin. `size` in px. `simple` is
   kept for callers; the coin looks the same at every size. Decorative by
   default; pass `title` to give it a name. */
export default function FinCoin({ size = 40, title, className = "" }) {
  const label = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  return (
    <span
      className={`fin-coin ${className}`}
      {...label}
      style={{
        display: "inline-grid",
        placeItems: "center",
        flex: "none",
        width: size,
        height: size,
        borderRadius: "50%",
        background: "radial-gradient(circle at 35% 30%, #FFE08A, #FFB600 55%, #D98E00)",
        color: "#171321",
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        fontWeight: 800,
        fontSize: Math.round(size * 0.45),
        lineHeight: 1,
        boxShadow: `inset 0 ${-Math.max(1, Math.round(size / 18))}px 0 rgba(0, 0, 0, 0.18), 0 ${Math.max(1, Math.round(size / 18))}px 0 #171321`,
      }}
    >
      F
    </span>
  );
}
