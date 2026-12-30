import { describe, expect, it } from "vitest";
import { certCardState } from "./certificateHomeState";

const wallet = (over = {}, req = {}, item = {}) => ({
  enabled: true, cert_min_days: 18, days_done: 18,
  items: [{ key: "certificate", redeemed: false, ...item }],
  cert_request: { enabled: true, status: null, price: 99, full_price: 199, ...req },
  ...over,
});

describe("certCardState", () => {
  it("shows nothing without a wallet, a certificate, a way to buy it, or a finished day", () => {
    expect(certCardState(null)).toBeNull();
    expect(certCardState({ enabled: false })).toBeNull();
    expect(certCardState(wallet({ items: [] }))).toBeNull();
    expect(certCardState(wallet({}, { enabled: false }))).toBeNull();
    expect(certCardState(wallet({ days_done: 0 }))).toBeNull();
  });
  it("follows the days, then the request", () => {
    expect(certCardState(wallet({ days_done: 17 }))).toBe("progress");
    expect(certCardState(wallet())).toBe("ready");
    expect(certCardState(wallet({}, { status: "requested" }))).toBe("requested");
    expect(certCardState(wallet({}, { status: "contacted" }))).toBe("contacted");
  });
  it("is unlocked once paid or redeemed with coins, even if buying is off", () => {
    expect(certCardState(wallet({}, { status: "paid" }, { redeemed: true }))).toBe("unlocked");
    expect(certCardState(wallet({}, { enabled: false }, { redeemed: true }))).toBe("unlocked");
  });
});
