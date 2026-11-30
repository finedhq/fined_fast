// /winterarc/rewards: the signed-in person's WinterArc prizes. For each one
// they leave a phone number and agree to be contacted; someone from the
// FinEd team then calls them to arrange payment. We never ask for bank or
// UPI details here (backend routes/winterarc_rewards.py).
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { claimWinterArcReward, getMyWinterArcRewards } from "../../services/api";
import { WINTERARC as W } from "./winterarcConfig";
import WinterArcGate, { WinterArcMessage } from "./WinterArcGate";
import "./WinterArcRewards.css";

const PHONE_RE = /^(?:\+?91|0)?[6-9]\d{9}$/;
const day = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

function Safety() {
  return (
    <p className="wa-reward-safety">
      FinEd will never ask for your OTP, UPI PIN, card number or passwords, and you never have to pay anything to receive a
      prize. If anyone does, it isn't us: please <Link to="/contact">tell us</Link>.
    </p>
  );
}

function ClaimForm({ reward, savedPhone, onDone }) {
  // starts with the number they gave when joining, if any
  const [phone, setPhone] = useState(reward.phone ? "" : savedPhone || "");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!PHONE_RE.test(phone.replace(/[\s\-().]/g, ""))) return setError("Enter a 10-digit Indian mobile number.");
    if (!consent) return setError("Please tick the box so our team can contact you.");
    setBusy(true);
    try {
      await claimWinterArcReward(reward.id, phone, consent);
      onDone();
    } catch (err) {
      setError(err.message || "Couldn't save your number. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="wa-reward-form" onSubmit={submit} noValidate>
      <label className="wa-field">
        Your mobile number
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={16}
        />
      </label>
      <label className="wa-check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          I agree that someone from the FinEd team may call or WhatsApp me on this number about this prize. They'll ask for my
          payment details on that call.
        </span>
      </label>
      {error && <p className="wa-error" role="alert">{error}</p>}
      <button type="submit" className="wa-btn wa-btn-primary" disabled={busy}>
        {busy ? "Saving…" : reward.phone ? "Update my number" : "Claim my prize"}
      </button>
    </form>
  );
}

function Reward({ reward, savedPhone, onChanged }) {
  const [editing, setEditing] = useState(false);
  const done = () => {
    setEditing(false);
    onChanged();
  };
  return (
    <section className="wa-side-card wa-reward" aria-label={reward.prize}>
      <p className="wa-reward-when">Won {day(reward.created_at)}</p>
      <h2>{reward.prize}</h2>
      {reward.note && <p className="wa-reward-note">{reward.note}</p>}

      {reward.status === "paid" && <p className="wa-reward-state is-paid">Paid. Congratulations again!</p>}
      {reward.status === "contacted" && (
        <p className="wa-reward-state">Our team has contacted you on your number {reward.phone}. Payment is on its way.</p>
      )}
      {reward.status === "to_call" && !editing && (
        <>
          <p className="wa-reward-state is-ok">
            Thanks! We have your number {reward.phone}. Someone from the FinEd team will call or WhatsApp you soon to arrange
            payment.
          </p>
          <button type="button" className="wa-btn wa-btn-ghost wa-btn-small" onClick={() => setEditing(true)}>Change my number</button>
        </>
      )}
      {(reward.status === "waiting" || editing) && (
        <>
          {!editing && (
            <p className="wa-side-note">
              {savedPhone
                ? "Check the number we have from when you joined (change it if we should call another one) and someone from the FinEd team will contact you to arrange payment."
                : "Leave your mobile number and someone from the FinEd team will contact you to arrange payment."}
            </p>
          )}
          <ClaimForm reward={reward} savedPhone={savedPhone} onDone={done} />
        </>
      )}
    </section>
  );
}

function Rewards() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(() => getMyWinterArcRewards().then(setData).catch((e) => setError(e.message || "Couldn't load your prizes.")), []);
  useEffect(() => {
    document.title = `Your prizes | ${W.name} | FinEd`;
    load();
  }, [load]);

  if (error) return <WinterArcMessage icon="error" title="Something went wrong">{error}</WinterArcMessage>;
  if (!data) return <div className="wa wa-doc-page wa-app"><div className="wa-wrap"><div className="wa-skeleton" /></div></div>;
  if (!data.rewards.length) {
    return (
      <WinterArcMessage
        icon="wait"
        title="No prizes yet"
        actions={<Link className="wa-btn wa-btn-primary" to="/winterarc/challenge">Back to the challenge</Link>}
      >
        When you win a {W.name} prize, it shows up here and we'll tell you by notification and email. Make sure you're signed
        in with the email you joined with.
      </WinterArcMessage>
    );
  }
  return (
    <div className="wa wa-doc-page wa-app">
      <div className="wa-wrap wa-rewards">
        <header className="wa-app-head">
          <div>
            <h1>Your {W.name} prizes</h1>
            <p className="wa-app-sub">Leave your number for each prize and our team will be in touch.</p>
          </div>
          <Link className="wa-btn wa-btn-ghost" to="/winterarc/challenge">Back to the challenge</Link>
        </header>
        <div className="wa-reward-list">
          {data.rewards.map((r) => <Reward key={r.id} reward={r} savedPhone={data.saved_phone} onChanged={load} />)}
        </div>
        <Safety />
      </div>
    </div>
  );
}

export default function WinterArcRewards() {
  return (
    <WinterArcGate>
      <Rewards />
    </WinterArcGate>
  );
}
