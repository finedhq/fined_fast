// The WinterArc completion certificate, using the site's real certificate
// design. Visitors type their name and see it on the sheet. Wording avoids
// "certified" and "accredited" (it records completion, nothing more).
import { useState } from "react";
import { Link } from "react-router-dom";
import { PiCalendarCheckBold, PiHourglassMediumBold } from "react-icons/pi";
import CertificatePreview from "../../components/Certificate/CertificatePreview";
import { PHASE2, WINTERARC as W, isPhase2 } from "./winterarcConfig";

const CERT_COINS = (PHASE2.rewards.find((r) => r.key === "certificate")?.cost || 1000).toLocaleString("en-IN");

export default function CertificateShowcase() {
  const [name, setName] = useState("");

  const when = isPhase2()
    ? `Redeem it for ${CERT_COINS} ${PHASE2.coinName} and it unlocks straight away.${W.show.certificatePrice ? ` Or get it for ${W.certificatePrice} (${W.certificatePartnerPrice} for E-Cell RBU, FCC VJTI and FinEd community members): ask in the store and our team sends you a UPI QR.` : ""}`
    : W.show.certificatePrice
    ? `Optional, ${W.certificatePrice}. You only decide after the challenge ends on ${W.endDate}, never before you start.`
    : `Available once the challenge ends on ${W.endDate}.`;

  const facts = [
    { Icon: PiCalendarCheckBold, tone: "purple", title: `Finish ${W.certificateMinDays} of ${W.totalDays} days`, body: "Only days you actually complete count towards it." },
    { Icon: PiHourglassMediumBold, tone: "gold", title: isPhase2() ? "Ready when you are" : "After the finale", body: when, link: isPhase2() ? "/fincoins#certificate" : null },
  ];

  return (
    <div className="wa-cert">
      <div className="wa-cert-stage">
        <div className="wa-cert-sheet">
          <CertificatePreview
            name={name}
            courseTitle="Personal Finance & Stock Market Basics"
            completedAt="2026-12-30T18:00:00+05:30"
            code="FINED-WNTR-2026"
            sample
            leadText="This is to record that"
            actionText={`completed ${W.name}, FinEd's ${W.totalDays}-day challenge in`}
            bandLabel="Challenge complete"
            bandStat={`${W.certificateMinDays}+ of ${W.totalDays} days`}
          />
        </div>
        <label className="wa-cert-name">
          <span>Try it with your name</span>
          <input
            type="text"
            maxLength={40}
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </label>
      </div>

      <div className="wa-cert-facts">
        {facts.map(({ Icon, tone, title, body, link }) => (
          <div key={title} className="wa-cert-fact">
            <span className={`wa-icon wa-icon-${tone}`}><Icon aria-hidden="true" /></span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
              {link && <Link to={link}>Get your certificate</Link>}
            </div>
          </div>
        ))}
      </div>
      <p className="wa-small wa-center">
        A completion certificate records that you finished WinterArc. It is not an accredited qualification.
      </p>
    </div>
  );
}
