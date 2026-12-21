// The WinterArc hub (/winterarc/challenge). Two columns on desktop:
//   main  today's task, then the month as five leaderboard-week strips
//         (each with its day chips and that week's points)
//   side  your rank (overall + today), streak ladder, resets as tokens,
//         the invite card; a share card for a streak milestone or a day won
// Phones stack them: today, streak, resets, month, invite.
// Missed days can be repaired with a reset from the Resets card.
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import {
  PiArrowCounterClockwiseBold, PiArrowRightBold, PiCheckBold, PiClockBold, PiCopyBold, PiLockSimpleBold, PiTrophyBold,
  PiUserBold, PiUserPlusBold, PiWhatsappLogoBold, PiXBold,
} from "react-icons/pi";
import { WINTERARC as W, PHASE2, dayInfo, isBeforeStart, isPhase2, winterarcLink } from "./winterarcConfig";
import FinCoin from "./FinCoin";
import ContestCard from "./ContestCard";
import ReferralRush, { RUSH_NAME, RUSH_POINTS } from "./ReferralRush";
import GameClaim from "./GameClaim";
import { getMyWinterArcRewards, getWinterArcMe, getWinterArcStanding, getWinterArcWallet, spendWinterArcReset } from "../../services/api";
import "./WinterArcRewards.css";
import WinterArcGate, { JoinFirst, WinterArcMessage } from "./WinterArcGate";
import { Countdown } from "./WinterArcSignup";
import { ShareCard } from "./CrossSell";
import PresentedBy from "./PresentedBy";
import ReadingDayBanner from "./ReadingDayBanner";
import PhonePrompt from "./PhonePrompt";
import NewCoursePopup from "./NewCoursePopup";
import WhatsAppGroup from "./WhatsAppGroup";
import { trackEvent } from "../../utils/analytics";
import { WinnersBanner } from "./WinnersWall";
import { hideShare, shareHidden, shareMilestone } from "./crossSellUtils";

const SITE = "https://myfined.com";
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FULL_HOURS = 36;

const at = (iso, opts) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...opts });
const timeOf = (d) => at(d, { hour: "numeric", minute: "2-digit" });

/** What a chip on the month shows: done, started, missed, repaired, open, locked. */
function chipState(d) {
  if (!d.open) return "locked";
  if (d.status === "done") return "done";
  if (d.repaired) return "repaired";
  if (d.streak === "missed") return "missed";
  if (d.status === "started") return "started";
  return "open";
}

const CHIP_LABEL = {
  done: "done",
  started: "started",
  missed: "missed",
  repaired: "repaired with a reset",
  open: "open",
  locked: "not open yet",
};

function Today({ day, now }) {
  const info = dayInfo(day.day);
  const opens = new Date(day.opens_at);
  const fullUntil = new Date(opens.getTime() + FULL_HOURS * 3600 * 1000);
  const pips = Array.from({ length: day.questions || 0 }, (_, i) => i < day.finished_questions);
  let timing;
  if (isPhase2()) {
    // Phase 2: no daily prize; every point is a FinCoin until the end of 30 Dec
    timing = day.status === "done"
      ? `Done. Your ${PHASE2.coinName} are in your wallet.`
      : now < fullUntil
        ? `Full ${PHASE2.coinName} until ${timeOf(fullUntil)} ${at(fullUntil, { day: "numeric" }) === at(now, { day: "numeric" }) ? "today" : "tomorrow"}, half after that.`
        : `Half ${PHASE2.coinName} now. Still open until the end of ${W.endDate}.`;
  } else if (day.status === "done") timing = `Done. You earned ${day.points} points.`;
  else if (now < fullUntil) {
    const sameDay = at(fullUntil, { day: "numeric" }) === at(now, { day: "numeric" });
    timing = `Counts for today's prize until ${timeOf(fullUntil)} ${sameDay ? "today" : "tomorrow"}.`;
  }
  else timing = `Still open for full points until the end of ${W.endDate}.`;

  return (
    <section className="wa-today" aria-labelledby="wa-today-title">
      <span className="wa-today-bignum" aria-hidden="true">{String(day.day).padStart(2, "0")}</span>
      <p className="wa-today-kicker">Day {day.day} · {info.weekday} {info.label}</p>
      <h2 id="wa-today-title">{day.title}</h2>
      {pips.length > 0 && (
        <div className="wa-pips" aria-label={`${day.finished_questions} of ${day.questions} questions done`}>
          {pips.map((on, i) => <span key={i} className={`wa-pip${on ? " is-on" : ""}`} />)}
        </div>
      )}
      <p className={`wa-today-timing${day.status === "done" ? " is-done" : ""}`}>
        {day.status === "done" ? <PiCheckBold aria-hidden="true" /> : <PiClockBold aria-hidden="true" />} {timing}
      </p>
      <Link className="wa-btn wa-btn-primary" to={`/winterarc/day/${day.day}`}>
        {day.status === "done" ? "Review today" : day.status === "started" ? "Carry on" : "Start today's task"}
        <PiArrowRightBold aria-hidden="true" />
      </Link>
    </section>
  );
}

function BeforeStart({ opensAt }) {
  return (
    <section className="wa-today wa-today-wait">
      <span className="wa-today-bignum" aria-hidden="true">01</span>
      <p className="wa-today-kicker">Day 1 · {at(opensAt, { weekday: "short", day: "numeric", month: "short" })}</p>
      <h2>Your first task opens soon</h2>
      <p className="wa-today-timing"><PiClockBold aria-hidden="true" /> Opens at {timeOf(opensAt)} IST.</p>
      <Countdown />
    </section>
  );
}

// Phase 2: the way into the FinCoins Store. Only the coin count and the next
// reward; everything else about rewards lives on /fincoins.
function StoreCard({ wallet }) {
  const fmt = (n) => Number(n || 0).toLocaleString("en-IN");
  const next = wallet?.enabled ? wallet.next : null;
  const pct = next ? Math.round((100 * next.progress) / Math.max(next.cost, 1)) : 100;
  return (
    <Link className="wa-store" to="/fincoins">
      <FinCoin size={60} className="wa-store-coin" />
      <span className="wa-store-main">
        <span className="wa-store-label">Your {PHASE2.coinName}</span>
        <span className="wa-store-num">{!wallet ? "..." : wallet.enabled ? fmt(wallet.balance) : "0"}</span>
        {next && (
          <span className="wa-store-next">
            <span className="wa-store-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
            {fmt(next.to_go)} to your next reward
          </span>
        )}
      </span>
      <span className="wa-store-cta">
        Open the {PHASE2.coinName} Store <PiArrowRightBold aria-hidden="true" />
      </span>
    </Link>
  );
}

function Month({ days, weekPoints, today }) {
  const byDay = Object.fromEntries(days.map((d) => [d.day, d]));
  return (
    <section className="wa-month" aria-labelledby="wa-month-title">
      <div className="wa-month-head">
        <h2 id="wa-month-title">Your month</h2>
        <p>{isPhase2() ? `Missed a day from Day 16 on? Play it any time for half ${PHASE2.coinName}.` : "Each row is one leaderboard week."}</p>
      </div>
      <div className="wa-weeks">
        <div className="wa-week is-head" aria-hidden="true">
          <ol className="wa-week-days">
            {WEEKDAYS.map((d) => <li key={d} className={d === "Sun" ? "is-sun" : ""}>{d}</li>)}
          </ol>
        </div>
        {W.weeks.map((w, i) => {
          const first = WEEKDAYS.indexOf(dayInfo(w.from).weekday);
          const slots = [
            ...Array.from({ length: first }, () => null),
            ...Array.from({ length: w.to - w.from + 1 }, (_, k) => w.from + k),
          ];
          while (slots.length < 7) slots.push(null);
          return (
            <div key={w.label} className="wa-week">
              <div className="wa-week-label">
                <strong>{w.label}</strong>
                <span>{w.from}-{w.to} Dec</span>
              </div>
              <ol className="wa-week-days">
                {slots.map((n, k) => {
                  if (!n) return <li key={`b${k}`} className="wa-chip is-blank" aria-hidden="true" />;
                  const d = byDay[n] || { day: n, open: false };
                  const state = chipState(d);
                  const label = `Day ${n}, ${CHIP_LABEL[state]}${d.points ? `, ${d.points} points` : ""}`;
                  const inner = (
                    <>
                      <span className="wa-chip-num">{n}</span>
                      {state === "done" && <PiCheckBold className="wa-chip-mark" aria-hidden="true" />}
                      {state === "repaired" && <PiArrowCounterClockwiseBold className="wa-chip-mark" aria-hidden="true" />}
                      {state === "locked" && <PiLockSimpleBold className="wa-chip-mark" aria-hidden="true" />}
                    </>
                  );
                  return (
                    <li key={n} className={`wa-chip is-${state}${n === today ? " is-today" : ""}`}>
                      {d.open ? <Link to={`/winterarc/day/${n}`} aria-label={label}>{inner}</Link> : <span aria-label={label}>{inner}</span>}
                    </li>
                  );
                })}
              </ol>
              <div className="wa-week-points">
                <strong>{weekPoints[i + 1] || 0}</strong>
                <span>pts</span>
              </div>
            </div>
          );
        })}
      </div>
      <ul className="wa-legend" aria-label="What the colours mean">
        <li><span className="wa-chip-key is-done" /> Done</li>
        <li><span className="wa-chip-key is-started" /> Started</li>
        <li><span className="wa-chip-key is-missed" /> Missed</li>
        <li><span className="wa-chip-key is-repaired" /> Repaired</li>
        <li><span className="wa-chip-key is-locked" /> Not open yet</li>
      </ul>
    </section>
  );
}

// Your place on the overall board, today's board, and the gap to the next
// person up (GET /winterarc/standing). Hidden until it loads; optional.
function RankCard({ s }) {
  if (!s) return null;
  const o = s.overall;
  const t = s.today;
  let note;
  if (!o) note = "Finish a question to get on the board.";
  else if (o.rank === 1) note = "You're top of the overall board. Keep it up.";
  else if (o.gap_to_next === 0) note = `Level on points with #${o.next_rank}. Tie-breaks decide the order.`;
  else if (o.gap_to_next != null) note = `${o.gap_to_next} ${o.gap_to_next === 1 ? "point" : "points"} to draw level with #${o.next_rank}.`;
  return (
    <section className="wa-side-card wa-rank" aria-labelledby="wa-rank-title">
      <h3 id="wa-rank-title">Your rank</h3>
      <div className="wa-rank-row">
        <p className="wa-rank-num">
          {o ? <><strong>#{o.rank}</strong>{o.players ? <span> of {o.players}</span> : null}</> : <strong>–</strong>}
        </p>
        {t && (
          <p className={`wa-rank-today${t.rank === 1 ? " is-first" : ""}`}>
            <span>Today</span> <strong>#{t.rank}</strong>
          </p>
        )}
      </div>
      {note && <p className="wa-side-note">{note}</p>}
      <Link className="wa-rank-link" to="/winterarc/leaderboard">
        See the leaderboard <PiArrowRightBold aria-hidden="true" />
      </Link>
    </section>
  );
}

function Streak({ streak }) {
  const cur = streak.current;
  const next = streak.next_bonus;
  return (
    <section className="wa-side-card" aria-labelledby="wa-streak-title">
      <h3 id="wa-streak-title">Streak</h3>
      <p className="wa-streak-num">
        <strong>{cur}</strong> <span>{cur === 1 ? "day" : "days"}</span>
      </p>
      <ol className="wa-ladder" aria-label="Streak bonuses">
        {W.streakBonuses.map((b) => {
          const reached = cur >= b.days;
          const isNext = next && next.days === b.days;
          return (
            <li key={b.days} className={`wa-rung${reached ? " is-reached" : ""}${isNext ? " is-next" : ""}`}>
              <span className="wa-rung-days">{b.days}</span>
              <span className="wa-rung-pts">+{b.points}</span>
            </li>
          );
        })}
      </ol>
      <p className="wa-side-note">
        {next ? `${next.days - cur} more ${next.days - cur === 1 ? "day" : "days"} for +${next.points} points.` : "Every bonus on this streak reached."}
        {streak.best > cur && ` Your best is ${streak.best}.`} Finish each day by noon the next day.
      </p>
    </section>
  );
}

function Resets({ resets, busy, msg, onRepair }) {
  const total = resets.left + resets.used;
  return (
    <section className="wa-side-card" aria-labelledby="wa-resets-title">
      <h3 id="wa-resets-title">Resets</h3>
      <div className="wa-tokens" aria-label={`${resets.left} of ${total} resets left`}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`wa-token${i < resets.left ? " is-left" : ""}`}>
            <PiArrowCounterClockwiseBold aria-hidden="true" />
          </span>
        ))}
        <span className="wa-tokens-count">{resets.left} left</span>
      </div>
      {resets.missed_days.length > 0 && resets.left > 0 ? (
        <>
          <p className="wa-side-note">A reset puts a missed day back in your streak.</p>
          <div className="wa-repair">
            {resets.missed_days.map((d) => (
              <button key={d} type="button" className="wa-btn wa-btn-ghost wa-btn-small" disabled={busy} onClick={() => onRepair(d)}>
                Repair Day {d}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="wa-side-note">Finish every task in a week to earn another.</p>
      )}
      {msg && <p className={`wa-side-msg${msg.ok ? "" : " is-error"}`} role="status">{msg.text}</p>}
    </section>
  );
}

function Invite({ r }) {
  const [copied, setCopied] = useState(false);
  const [t] = useState(Date.now);
  if (!r?.code || !W.show.referrals) return null;
  // Shown on screen without tags so it stays readable; copied and shared with them
  const link = `${SITE}/winterarc?ref=${r.code}`;
  const rushOn = t >= Date.parse("2026-12-09T09:00:00+05:30") && t <= Date.parse("2026-12-13T23:59:59+05:30");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(winterarcLink({ code: r.code, source: "link", medium: "invite" }));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the link is on screen
    }
  };
  const phase2 = isPhase2();
  const each = r.points_each ?? W.referralPoints;
  const shareText = phase2
    ? `I'm doing WinterArc: 30 Days of Money with FinEd. One short money task a day, free to join, and you earn ${PHASE2.coinName} you can swap for real rewards. Join with my link and finish one day: we both get +${each} ${PHASE2.coinName}. ${winterarcLink({ code: r.code, source: "whatsapp", medium: "invite" })}`
    : `I'm doing WinterArc: 30 Days of Money with FinEd, 1 to 30 Dec. One short money task a day, free to join. Join with my link: ${winterarcLink({ code: r.code, source: "whatsapp", medium: "invite" })}`;
  return (
    <section className="wa-side-card wa-invite" aria-labelledby="wa-invite-title">
      <h3 id="wa-invite-title">Invite friends</h3>
      {phase2 ? (
        <div className="wa-refcoins">
          <div className="wa-rc-scene" aria-hidden="true">
            <div className="wa-rc-person">
              <span className="wa-rc-avatar is-you"><PiUserBold /></span>
              <span className="wa-rc-badge"><FinCoin size={16} />+{each}</span>
              <span className="wa-rc-name">You</span>
            </div>
            <div className="wa-rc-bridge">
              <svg viewBox="0 0 120 40" preserveAspectRatio="none"><path d="M4 34 Q60 -6 116 34" /></svg>
              <FinCoin size={38} className="wa-rc-coin" />
              <i className="wa-rc-spark s1" /><i className="wa-rc-spark s2" /><i className="wa-rc-spark s3" />
            </div>
            <div className="wa-rc-person">
              <span className="wa-rc-avatar is-friend"><PiUserPlusBold /></span>
              <span className="wa-rc-badge"><FinCoin size={16} />+{each}</span>
              <span className="wa-rc-name">Your friend</span>
            </div>
          </div>
          <p className="wa-rc-title">You <em>both</em> get <mark>+{each} {PHASE2.coinName}</mark></p>
          <p className="wa-rc-sub">When a friend joins with your link and finishes any one day. Invite as many as you like.</p>
        </div>
      ) : (
        <>
          <ContestCard compact standing={r.contest} />
          <p className="wa-side-note wa-invite-note">
            In the challenge, each friend who finishes any one day earns you +{r.points_each} points, with no limit.
            {rushOn && <> Friends who join from 9 Dec, 9 AM to 13 Dec earn you {RUSH_POINTS} in the {RUSH_NAME} instead.</>}
          </p>
        </>
      )}
      <div className="wa-invite-link">
        <code>{link}</code>
        <div className="wa-invite-actions">
          <button type="button" className="wa-btn wa-btn-primary wa-btn-small" onClick={copy}>
            <PiCopyBold aria-hidden="true" /> {copied ? "Copied" : "Copy link"}
          </button>
          <a
            className="wa-btn wa-btn-ghost wa-btn-small"
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <PiWhatsappLogoBold aria-hidden="true" /> WhatsApp
          </a>
        </div>
      </div>
      <dl className="wa-invite-stats">
        <div><dt>Joined</dt><dd>{r.joined}</dd></div>
        <div><dt>Counted</dt><dd>{r.counted}</dd></div>
        <div><dt>Pending</dt><dd>{r.pending}</dd></div>
      </dl>
    </section>
  );
}

/** Shown once, right after the join form sends people here ("You're in"). */
function Welcome({ kind, onClose }) {
  return (
    <section className="wa-welcome" role="status">
      <button type="button" className="wa-welcome-close" onClick={onClose} aria-label="Hide this message">
        <PiXBold aria-hidden="true" />
      </button>
      <span className="wa-welcome-tick"><PiCheckBold aria-hidden="true" /></span>
      <div>
        <h2>{kind === "already" ? "You've already joined" : "You're in"}</h2>
        <p>
          {isBeforeStart()
            ? `Day 1 opens on ${W.startDate}. This is your hub: each day's task, your streak and your invite link live here.`
            : "This is your hub: each day's task, your streak and your invite link live here."}
        </p>
        {W.whatsappGroup?.url && (
          <div className="wa-welcome-group">
            <p>Next step: join the WinterArc WhatsApp group. Day openings, winners and any changes are posted there.</p>
            <a
              className="wa-btn wa-btn-whatsapp wa-btn-small"
              href={W.whatsappGroup.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("winterarc_whatsapp_group", { placement: "after_join" })}
            >
              <PiWhatsappLogoBold aria-hidden="true" /> Join the WhatsApp group
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

function Hub() {
  const location = useLocation();
  const [welcome, setWelcome] = useState(() => location.state?.welcome || null);
  const { user } = useAuth0();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [resetMsg, setResetMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [, setHiddenTick] = useState(0);
  // Prizes not yet sorted out: "waiting" still needs a phone number, "to_call"
  // means the team will call (a banner links to /winterarc/rewards)
  const [won, setWon] = useState([]);
  const [standing, setStanding] = useState(null);
  const [wallet, setWallet] = useState(null); // Phase 2: FinCoins wallet (null = not available)
  const [rushKey, setRushKey] = useState(0); // remounts the Rush card after game points land

  const load = useCallback(() => {
    getWinterArcStanding().then(setStanding).catch(() => {}); // the rank card is optional
    if (isPhase2()) getWinterArcWallet().then((w) => setWallet(w || { enabled: false })).catch(() => setWallet({ enabled: false }));
    return getWinterArcMe().then(setData).catch((e) => setError(e.message || "Couldn't load WinterArc."));
  }, []);
  useEffect(() => {
    document.title = `${W.name} | FinEd`;
    load();
    getMyWinterArcRewards()
      .then((d) => setWon((d.rewards || []).filter((r) => r.status === "waiting" || r.status === "to_call")))
      .catch(() => {}); // the banner is optional
  }, [load]);

  const repair = async (day) => {
    if (!window.confirm(`Use a reset on Day ${day}?\n\nYour streak counts that day again. You can still do Day ${day}'s task for full points until the end of ${W.endDate}.`)) return;
    setBusy(true);
    setResetMsg(null);
    try {
      await spendWinterArcReset(day);
      setResetMsg({ ok: true, text: `Day ${day} repaired. Its task is still open for full points.` });
      await load();
    } catch (e) {
      setResetMsg({ ok: false, text: e.message || "Couldn't use the reset. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  if (error) return <WinterArcMessage icon="error" title="Something went wrong">{error}</WinterArcMessage>;
  if (!data) return <div className="wa wa-doc-page wa-app"><div className="wa-wrap"><div className="wa-skeleton" /></div></div>;
  if (!data.joined) return <JoinFirst />;

  const now = new Date(data.now); // the server's clock, so "today" and the hub agree
  const today = data.days.find((d) => d.day === data.today);
  const phase2 = isPhase2();
  const first = (user?.given_name || user?.name || "").split(" ")[0];
  // Share card: the latest streak milestone (7/14/21) or the finish, until hidden
  const finished = data.days.find((d) => d.day === W.totalDays)?.status === "done";
  const milestone = shareMilestone(data.streak.best, finished);
  // A day this person topped beats a streak milestone: the newest one not hidden
  // Phase 2: days after Day 15 have no daily prize, so topping one isn't a win
  // (the day's board still ranks them; the winner card would promise ₹100)
  const dayWins = (standing?.day_wins || []).filter((w) => !phase2 || w.day <= PHASE2.lastPhase1Day);
  const dayWin = dayWins.find((w) => !shareHidden(`day${w.day}`));
  const showShare = !dayWin && milestone && !shareHidden(milestone);

  return (
    <div className="wa wa-doc-page wa-app">
      <div className="wa-wrap">
        <ReadingDayBanner place="hub" />
        <header className="wa-app-head">
          <div>
            <h1>{first ? `${first}'s WinterArc` : `Your ${W.name}`}</h1>
            <p className="wa-app-sub">
              {today ? `Day ${today.day} of ${W.totalDays}` : `Starts ${W.startDate}`}
              {!phase2 && <> <span aria-hidden="true">·</span> <strong>{data.total_points}</strong> points</>}
            </p>
            <PresentedBy size="sm" className="wa-hub-sponsor" placement="hub" />
          </div>
          {phase2 ? (
            <Link className="wa-p1-link" to="/winterarc/leaderboard">
              View Phase 1 leaderboard <PiArrowRightBold aria-hidden="true" />
            </Link>
          ) : (
            <Link className="wa-btn wa-btn-ghost" to="/winterarc/leaderboard">
              <PiTrophyBold aria-hidden="true" /> Leaderboards
            </Link>
          )}
        </header>

        {won.length > 0 && (() => {
          const needsNumber = won.some((r) => r.status === "waiting");
          const callOn = won.find((r) => r.phone)?.phone; // "ending 3210"
          return (
            <div className="wa-won" role="status">
              <p>
                <strong>🏆 You've won {won.length === 1 ? won[0].prize : `${won.length} prizes`}!</strong>{" "}
                {needsNumber
                  ? "Leave your number so our team can contact you."
                  : `Our team will call you${callOn ? ` on your number ${callOn}` : ""} about it.`}
              </p>
              <Link className="wa-btn wa-btn-primary wa-btn-small" to="/winterarc/rewards">
                {needsNumber ? "Claim your prize" : "See your prize"}
              </Link>
            </div>
          );
        })()}

        <WinnersBanner />

        {/* right after joining, the invite sits in the "You're in" note instead */}
        {!welcome && <WhatsAppGroup strip placement="hub" />}

        <PhonePrompt strip missing={!!data.phone_missing} />

        <NewCoursePopup hold={!!welcome} />

        {welcome && (
          <Welcome
            kind={welcome}
            onClose={() => {
              setWelcome(null);
              // so a refresh or Back doesn't bring it back
              window.history.replaceState({ ...window.history.state, usr: null }, "");
            }}
          />
        )}

        <div className="wa-app-grid">
          <div className="wa-app-main">
            {today ? <Today day={today} now={now} /> : <BeforeStart opensAt={data.days[0].opens_at} />}
            {phase2 && <StoreCard wallet={wallet} />}
            <GameClaim onClaimed={() => setRushKey((k) => k + 1)} />
            <ReferralRush
              key={rushKey}
              me={{
                name: standing?.name || user?.name,
                college: standing?.college,
                doneDays: data.days.filter((d) => d.status === "done").map((d) => d.day),
                points: data.total_points,
                streak: data.streak?.current || 0,
                winDay: dayWins[0]?.day,
              }}
            />
            <Month days={data.days} weekPoints={data.week_points} today={data.today} />
          </div>
          <aside className="wa-app-side">
            {dayWin && (
              <ShareCard
                winDay={dayWin.day}
                fullName={standing.name || user?.name}
                college={standing.college}
                points={dayWin.points}
                name={first}
                code={data.referrals?.code}
                onClose={() => {
                  hideShare(`day${dayWin.day}`);
                  setHiddenTick((t) => t + 1);
                }}
              />
            )}
            {showShare && (
              <ShareCard
                milestone={milestone}
                points={data.total_points}
                name={first}
                code={data.referrals?.code}
                onClose={() => {
                  hideShare(milestone);
                  setHiddenTick((t) => t + 1);
                }}
              />
            )}
            {/* one card on phones, two on wider screens */}
            {/* Phase 2: no ranks or streak bonuses (FinCoins replace them), but
                resets stay so people can still repair missed days */}
            <div className="wa-stats">
              {!phase2 && <RankCard s={standing} />}
              {!phase2 && <Streak streak={data.streak} />}
              {data.resets && <Resets resets={data.resets} busy={busy} msg={resetMsg} onRepair={repair} />}
            </div>
            <Invite r={data.referrals} />
            <WhatsAppGroup placement="hub_side" />
            <p className="wa-app-rules">
              <Link to={phase2 ? "/winterarc/rules#fincoins" : "/winterarc/rules"}>{phase2 ? `How ${PHASE2.coinName} work` : "How points work"}</Link>
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function WinterArcHub() {
  return (
    <WinterArcGate>
      <Hub />
    </WinterArcGate>
  );
}
