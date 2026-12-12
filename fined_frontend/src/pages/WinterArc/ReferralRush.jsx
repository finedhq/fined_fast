/* Referral Rush (9 Dec 09:00 to 13 Dec 23:59 IST, migrations 025 + 028): on the hub.
   Each friend who joins with your link during the Rush and finishes any one
   day by 13 Dec earns 10 Rush points once our team has checked it. Rush
   points are separate from the leaderboard. Two bars fill towards the
   vouchers; a full bar can be redeemed once, while vouchers last (stock is
   never sent here, only "all claimed"). The story bonus (+10 for posting one
   of our Instagram stories, RushStory.jsx) sits above the vouchers. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PiCheckBold, PiCopyBold, PiGiftBold, PiLightningBold, PiWhatsappLogoBold } from "react-icons/pi";
import { getWinterArcRush, redeemWinterArcVoucher } from "../../services/api";
import RushStory from "./RushStory";
import { winterarcLink } from "./winterarcConfig";
import "./ReferralRush.css";

export const RUSH_NAME = "Referral Rush";
export const RUSH_POINTS = "Rush points";

function timeLeft(ms) {
  const h = Math.floor(ms / 3600000);
  const d = Math.floor(h / 24);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d >= 1) return `${d}d ${h % 24}h left`;
  if (h >= 1) return `${h}h ${m}m left`;
  return `${Math.max(1, m)}m left`;
}

function useClock(on) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!on) return undefined;
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, [on]);
  return now;
}

/* The prize as the brand shows it: Aguafuel's two bottles from its own
   creative, Imagicaa's ride photo with its logo. Images in /sponsors/rush. */
function AguafuelArt() {
  return (
    <div className="rush-art rush-art-aguafuel">
      <div className="rush-bottles">
        <img src="/sponsors/rush/aguafuel-blueberry.webp" alt="Aguafuel protein water, blueberry" loading="lazy" />
        <img src="/sponsors/rush/aguafuel-lychee.webp" alt="Aguafuel protein water, lychee" loading="lazy" />
      </div>
      <div className="rush-art-side">
        <img className="rush-art-logo" src="/sponsors/aguafuel-logo-white.png" alt="Aguafuel" />
        <p className="rush-art-line"><strong>2 bottles</strong><span>worth ₹250</span></p>
      </div>
    </div>
  );
}

function ImagicaaArt() {
  return (
    <div className="rush-art rush-art-imagicaa">
      <img className="rush-art-photo" src="/sponsors/rush/imagicaa-park.webp" alt="Imagicaa theme park" loading="lazy" />
      <p className="rush-art-line"><strong>2 passes</strong><span>worth ₹3,000 each</span></p>
    </div>
  );
}

const ART = { aguafuel: AguafuelArt, imagicaa: ImagicaaArt };

function VoucherArt({ v }) {
  const Art = ART[v.key];
  if (!Art) return null;
  return (
    <div className="rush-art-wrap">
      <Art />
      {v.state === "redeemed" && <span className="rush-art-stamp is-done">Redeemed</span>}
      {v.state === "sold_out" && <span className="rush-art-stamp">All claimed</span>}
    </div>
  );
}

function VoucherBar({ v, onRedeem, busy }) {
  const [shown, setShown] = useState(0);
  const [asking, setAsking] = useState(false);
  // Fill from empty on first show, and slide to the new value after a change
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(v.progress));
    return () => cancelAnimationFrame(id);
  }, [v.progress]);
  const pct = Math.round((shown / v.cost) * 100);
  const full = v.state === "ready";
  const left = Math.max(0, v.cost - v.progress);

  return (
    <li className={`wa-rush-voucher is-${v.state}`}>
      <VoucherArt v={v} />

      <div
        className="wa-rush-bar"
        role="progressbar"
        aria-label={`${v.name} voucher`}
        aria-valuemin={0}
        aria-valuemax={v.cost}
        aria-valuenow={v.state === "redeemed" ? v.cost : v.progress}
      >
        <span className="wa-rush-fill" style={{ width: `${v.state === "redeemed" ? 100 : pct}%` }} />
      </div>
      <div className="wa-rush-voucher-foot">
        {v.state !== "redeemed" && !asking && (
          <p className="wa-rush-bar-label"><strong>{v.progress}</strong> / {v.cost} pts</p>
        )}
        {v.state === "redeemed" && (
          <p className="wa-rush-done"><PiCheckBold aria-hidden="true" /> Redeemed. <Link to="/winterarc/rewards">See your rewards</Link></p>
        )}
        {v.state === "sold_out" && <p className="wa-rush-gone">All claimed</p>}
        {v.state === "locked" && (
          <p className="wa-rush-left">{Math.ceil(left / 10)} more {Math.ceil(left / 10) === 1 ? "friend" : "friends"}</p>
        )}
        {full && !asking && (
          <button type="button" className="wa-btn wa-btn-primary wa-btn-small" onClick={() => setAsking(true)}>
            <PiGiftBold aria-hidden="true" /> Redeem
          </button>
        )}
        {full && asking && (
          <div className="wa-rush-confirm" role="group" aria-label={`Redeem ${v.name}`}>
            <p>Use {v.cost} points on {v.name}? Only once.</p>
            <div>
              <button type="button" className="wa-btn wa-btn-primary wa-btn-small" disabled={busy}
                onClick={() => onRedeem(v.key).finally(() => setAsking(false))}>
                {busy ? "Redeeming…" : "Yes, redeem"}
              </button>
              <button type="button" className="wa-btn wa-btn-ghost wa-btn-small" disabled={busy} onClick={() => setAsking(false)}>
                Not now
              </button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

/** me: what the story cards show (see RushStory); left out = no story bonus. */
export default function ReferralRush({ me }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    getWinterArcRush().then((d) => live && setData(d)).catch(() => {});
    return () => { live = false; };
  }, []);

  const open = !!data?.open;
  const now = useClock(open);
  if (!data) return null;
  const opens = Date.parse(data.opens_at);
  const closes = Date.parse(data.closes_at);
  const f = data.friends;
  const redeemed = data.vouchers.some((v) => v.state === "redeemed");
  // Before it starts: nothing. After it ends: only for people who took part.
  if (now < opens) return null;
  const over = now > closes;
  if (over && !f.joined && !data.earned && !redeemed) return null;

  const redeem = async (key) => {
    setBusy(true);
    setMsg(null);
    try {
      const d = await redeemWinterArcVoucher(key);
      setData(d);
      const v = d.vouchers.find((x) => x.key === key);
      setMsg({ ok: true, text: d.phone
        ? `${v.name} redeemed! Our team will call you on your number ${d.phone} to send it.`
        : `${v.name} redeemed! Leave your phone number on your rewards page so our team can send it.` });
    } catch (e) {
      setMsg({ ok: false, text: e.message || "Couldn't redeem. Please try again." });
      getWinterArcRush().then(setData).catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(winterarcLink({ code: data.code, source: "link", medium: "rush" }));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };
  const shareText = `I'm doing WinterArc: 30 Days of Money with FinEd. One short money task a day, free to join. Join with my link and finish a day: ${winterarcLink({ code: data.code, source: "whatsapp", medium: "rush" })}`;

  return (
    <section className="wa-rush" aria-labelledby="wa-rush-title">
      <div className="wa-rush-top">
        <div>
        <p className="wa-rush-kicker">
          <PiLightningBold aria-hidden="true" /> {over ? "Ended 13 Dec" : `Till 13 Dec, 11:59 PM · ${timeLeft(closes - now)}`}
        </p>
        <h2 id="wa-rush-title">{RUSH_NAME}</h2>
        <p className="wa-rush-lede">
          {over
            ? "The Rush is over. Redeem your points while vouchers last."
            : <>Each friend who joins with your link and finishes a day by 13 Dec: <strong>+{data.points_each} {RUSH_POINTS}</strong>.</>}
        </p>
        </div>
        <div className="wa-rush-score">
          <p className="wa-rush-points"><strong>{data.points}</strong> <span>{RUSH_POINTS}</span></p>
          <p className="wa-rush-friends">{f.joined} joined · {f.approved} counted · {f.waiting} being checked</p>
        </div>
      </div>

      {/* the story offer sits above the vouchers so it's seen first, on phones too */}
      {me && (data.story || !over) && (
        <RushStory rush={data} over={over} me={{ ...me, code: data.code }} onChange={setData} />
      )}

      <ul className="wa-rush-vouchers">
        {data.vouchers.map((v) => <VoucherBar key={v.key} v={v} onRedeem={redeem} busy={busy} />)}
      </ul>

      {msg && <p className={`wa-rush-msg${msg.ok ? "" : " is-error"}`} role="status">{msg.text}</p>}

      <div className="wa-rush-bottom">
      {!over && data.code && (
        <div className="wa-rush-share">
          <button type="button" className="wa-btn wa-btn-ghost wa-btn-small" onClick={copy}>
            <PiCopyBold aria-hidden="true" /> {copied ? "Copied" : "Copy your link"}
          </button>
          <a className="wa-btn wa-btn-ghost wa-btn-small" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank" rel="noopener noreferrer">
            <PiWhatsappLogoBold aria-hidden="true" /> WhatsApp
          </a>
        </div>
      )}

      <p className="wa-rush-fine">
        Points show after our check. Not leaderboard points; Rush friends don't count for the Avalanche Award. One of each voucher, while they last. <Link to="/winterarc/rules#rush">Rules</Link>
      </p>
      </div>
    </section>
  );
}
