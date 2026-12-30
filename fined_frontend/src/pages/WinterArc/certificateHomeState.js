// Which certificate card the home screen shows, from the /winterarc/wallet
// answer: unlocked | contacted | requested | ready | progress, or null (none).
export function certCardState(wallet) {
  if (!wallet?.enabled) return null;
  const item = (wallet.items || []).find((i) => i.key === "certificate");
  if (!item) return null;
  if (item.redeemed) return "unlocked";
  const req = wallet.cert_request;
  if (!req?.enabled) return null; // buying isn't available
  if (req.status) return req.status === "contacted" ? "contacted" : "requested";
  if (wallet.days_done >= wallet.cert_min_days) return "ready";
  return wallet.days_done > 0 ? "progress" : null;
}
