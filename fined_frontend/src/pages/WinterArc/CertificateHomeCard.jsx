/* The WinterArc certificate on the home screen (dashboard), for members with
   at least one day done. Price and status come from the same wallet as the
   FinCoins Store, and the button opens the certificate there, so the two can't
   disagree. Shows nothing while loading or if the wallet can't be read. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PiArrowRightBold, PiCertificateBold } from "react-icons/pi";
import { getWinterArcWallet } from "../../services/api";
import { trackEvent } from "../../utils/analytics";
import CertificatePreview from "../../components/Certificate/CertificatePreview";
import { certCardState } from "./certificateHomeState";
import "./CertificateHomeCard.css";

function Price({ req }) {
  if (!(req.full_price > req.price)) return <>₹{req.price}</>;
  return (
    <>
      <s className="dh-cert-was"><span className="dh-sr-only">Usual price </span>₹{req.full_price}</s>{" "}
      <span className="dh-sr-only">Your price </span>₹{req.price}
    </>
  );
}

function copyFor(state, wallet) {
  const req = wallet.cert_request;
  const min = wallet.cert_min_days;
  const done = wallet.days_done;
  const left = min - done;
  const coins = wallet.redeem_open; // FinCoins stop working when the store closes
  switch (state) {
    case "unlocked":
      return { title: "Your WinterArc certificate is unlocked", sub: "Download it, share it or add it to LinkedIn.", cta: "Open your certificate" };
    case "contacted":
      return { title: "Waiting for your payment", sub: <>The FinEd team has contacted you with the payment QR for <Price req={req} />. Your certificate unlocks once we confirm it.</>, cta: "See your request" };
    case "requested":
      return { title: "Certificate request received", sub: <>The FinEd team will send you a payment QR for <Price req={req} /> within 48 hours{req.phone ? `, on your number ${req.phone}` : ""}.</>, cta: "See your request" };
    case "ready":
      return { title: "You can get your WinterArc certificate", sub: `You finished ${done} of 30 days. ${coins ? "Pay by UPI, or use 1,000 FinCoins." : "Pay by UPI and it's yours."}`, cta: <>Get it for <Price req={req} /></> };
    default:
      return { title: `${left} more ${left === 1 ? "day" : "days"} to your certificate`, sub: <>Finish {min} of the 30 days, then get it for <Price req={req} />{coins ? " or 1,000 FinCoins" : ""}.</>, cta: "Continue your days" };
  }
}

export default function CertificateHomeCard({ name }) {
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    let live = true;
    getWinterArcWallet().then((w) => live && setWallet(w)).catch(() => {});
    return () => { live = false; };
  }, []);

  const state = certCardState(wallet);
  if (!state) return null;
  const { title, sub, cta } = copyFor(state, wallet);
  const { discount } = wallet.cert_request || {};
  const pct = Math.min(100, Math.round((wallet.days_done / wallet.cert_min_days) * 100));

  return (
    <section className={`dh-panel dh-setup dh-cert is-${state}`} aria-labelledby="dh-cert-title">
      <div className="dh-cert-sheet" aria-hidden="true">
        <CertificatePreview name={name || "Your name"} courseTitle="WinterArc 2026" completedAt="2026-12-30T18:00:00+05:30" code="FINED-WNTR-2026" sample />
      </div>
      <div className="dh-cert-body">
        <p className="dh-cert-tags">
          <span className="dh-cert-tag"><PiCertificateBold aria-hidden="true" /> WinterArc certificate</span>
          {discount && state !== "unlocked" && <span className="dh-cert-deal">{discount}</span>}
        </p>
        <h2 id="dh-cert-title" className="dh-setup-title">{title}</h2>
        <p className="dh-setup-sub">{sub}</p>
        {state === "progress" && (
          <div className="dh-cert-bar" role="progressbar" aria-label="Days done towards the certificate" aria-valuemin={0} aria-valuemax={wallet.cert_min_days} aria-valuenow={wallet.days_done}>
            <span style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
      <div className="dh-setup-actions">
        <Link
          to={state === "progress" ? "/winterarc/challenge" : "/fincoins#certificate"}
          className="dh-btn dh-setup-btn dh-cert-btn"
          onClick={() => trackEvent("certificate_home_card", { state })}
        >
          <span>{cta}</span> <PiArrowRightBold aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
