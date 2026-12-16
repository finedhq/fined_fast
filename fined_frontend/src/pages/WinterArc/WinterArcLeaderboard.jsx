// WinterArc leaderboards (/winterarc/leaderboard): today's board, one board
// per leaderboard week, and the overall board. Members only; names are first
// name + initial. Tie order: TIE_BREAKS in winterarcConfig (migration 020).
// A "How points work" panel sits beside the board (folds above it on phones),
// because most people never read the rules page (owner 2026-12-01).
//
// Game look (owner 2026-11-30: "bolder, more game-like"): a dark arena header
// with your own scorecard (rank, points, gap to the next place up), chunky
// board tabs, and a ranked list whose bars show
// how close each person is to the leader. Your row stays pinned at the bottom
// when you're outside the top 50.
//
// Partner clubs (E-Cell RBU, FCC VJTI; winterarcConfig PARTNERS) also get
// their own board: the same boards ranked among that club's members only,
// plus the club's referral prize. Only that club's members see the switch.
//
// Referrals tab (owner 2026-12-03, replaces "own standing only"): the
// Avalanche Award race for everyone, one contest at a time (by 12 Dec, or
// 1-30 Dec), ranked by friends who count. On a club board the tab shows that
// club's own referral race instead.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  PiArrowRightBold, PiArrowUpBold, PiCrownSimpleFill, PiFireFill, PiFlagCheckeredFill,
  PiCaretDownBold, PiInfoFill, PiSnowflakeFill, PiTrophyFill, PiUsersThreeFill,
} from "react-icons/pi";
import { CROSS_SELL, PHASE2, TIE_BREAKS, WINTERARC as W, dayInfo, isBeforeStart, isChallengeOver, isPhase2, partnerOf } from "./winterarcConfig";
import { getWinterArcLeaderboard, getWinterArcPartnerReferrals, getWinterArcReferralBoard } from "../../services/api";
import WinterArcGate, { JoinFirst, WinterArcMessage } from "./WinterArcGate";
import WinnersWall, { WinnersBanner } from "./WinnersWall";
import ReadingDayBanner from "./ReadingDayBanner";
import "./WinterArcLeaderboard.css";

// Today's challenge day (1-30), or null before 1 Dec and after 30 Dec
const todayNo = () => {
  if (isBeforeStart() || isChallengeOver()) return null;
  return Math.floor((Date.now() - Date.parse(W.startsAt)) / 86400000) + 1;
};
const TODAY = "today";
const REFERRALS = "referrals";
// Phase 2 (from 16 Dec): the race is over, so no Today board and no weeks
// after Day 15; "Overall" becomes the frozen Phase 1 final board.
const makeTabs = (day, phase2 = false) => [
  ...(day && !phase2 ? [{ week: TODAY, label: "Today", dates: `Day ${day}`, closes: day }] : []),
  ...W.weeks
    .map((w, i) => ({ week: i + 1, label: w.label, dates: `${w.from}-${w.to} Dec`, closes: w.to, from: w.from }))
    .filter((w) => !phase2 || w.closes <= PHASE2.lastPhase1Day),
  phase2
    ? { week: null, label: "Phase 1 final", dates: `${W.startDate}-${PHASE2.lastPhase1Day} Dec`, closes: PHASE2.lastPhase1Day }
    : { week: null, label: "Overall", dates: `${W.startDate}-${W.endDate}`, closes: W.totalDays },
  ...(W.show.referralContest ? [{ week: REFERRALS, label: "Referrals", dates: phase2 ? "Results" : W.referralAwardName, closes: W.totalDays }] : []),
];
// The referral contest running now (the last one once both have closed)
const liveContest = () =>
  (W.referralContests.find((c) => Date.now() < Date.parse(c.endsAt)) || W.referralContests.at(-1)).key;
const CONTEST_TABS = { nov: "By 12 Dec", dec: "1-30 Dec" };
// The small line under someone's points: what breaks their ties on this board
const subLine = (r) => (r.questions != null ? `${r.first_try_right ?? 0} first try` : `${r.on_time_days ?? 0} on time`);
const MEDALS = ["gold", "silver", "bronze"];

const initials = (name) =>
  (name || "?").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A number that counts up to `value` (skipped for reduced motion). */
function useCountUp(value, ms = 700) {
  const still = reducedMotion() || !Number.isFinite(value);
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (still) return undefined;
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / ms);
      setShown(Math.round(a + (value - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms, still]);
  return still ? value : shown;
}

function Count({ value }) {
  return <>{useCountUp(value || 0)}</>;
}

function Avatar({ name, medal, size = "md" }) {
  return <span className={`wa-lb-avatar is-${size}${medal ? ` is-${medal}` : ""}`} aria-hidden="true">{initials(name)}</span>;
}

/** Your scorecard in the arena header: rank, points, and what it takes to move up. */
function MyCard({ board, today }) {
  if (!board) return <div className="wa-lb-me is-loading" aria-hidden="true" />;
  const me = board.me;
  if (!me) {
    return (
      <div className="wa-lb-me is-empty">
        <span className="wa-lb-me-label">Your place</span>
        <strong className="wa-lb-me-rank">–</strong>
        <p className="wa-lb-me-chase">Finish a day's questions to get on this board.</p>
      </div>
    );
  }
  // The next place up: the lowest-ranked row still above you
  const above = board.rows.filter((r) => r.rank < me.rank).at(-1);
  const gap = above ? Math.max(0, above.points - me.points) : 0;
  let chase;
  const tied = today && board.rows.some((r) => !r.me && r.rank === me.rank);
  if (me.rank === 1 && tied) chase = <><PiCrownSimpleFill aria-hidden="true" /> Tied for first. One more point puts you ahead.</>;
  else if (me.rank === 1) chase = <><PiCrownSimpleFill aria-hidden="true" /> You're in first place. Hold on to it.</>;
  else if (tied) {
    chase = <><PiArrowUpBold aria-hidden="true" /> Tied at #{me.rank}. One more point puts you ahead.</>;
  }
  else if (above && gap === 0) {
    chase = <><PiArrowUpBold aria-hidden="true" /> Level with #{above.rank} on points. {today ? "First-try answers" : "Points from questions"} break the tie.</>;
  }
  else if (above) chase = <><PiArrowUpBold aria-hidden="true" /> {gap} {gap === 1 ? "point" : "points"} to pass #{above.rank}</>;
  else chase = <><PiArrowUpBold aria-hidden="true" /> Keep finishing days to climb.</>;
  return (
    <div className={`wa-lb-me${me.rank <= 3 ? ` is-${MEDALS[me.rank - 1]}` : ""}`}>
      <span className="wa-lb-me-label">Your place</span>
      <strong className="wa-lb-me-rank">#{me.rank}</strong>
      <dl className="wa-lb-me-stats">
        <div><dt>Points</dt><dd><Count value={me.points} /></dd></div>
        {today ? (
          <div><dt>First try</dt><dd>{me.first_try_right ?? 0} right</dd></div>
        ) : (
          <div><dt>On time</dt><dd>{me.on_time_days} {me.on_time_days === 1 ? "day" : "days"}</dd></div>
        )}
      </dl>
      <p className="wa-lb-me-chase">{chase}</p>
    </div>
  );
}

function Row({ r, top, i = 0 }) {
  const pct = top > 0 ? Math.max(4, Math.round((r.points / top) * 100)) : 0;
  return (
    <li className={`wa-lb-row${r.me ? " is-me" : ""}${r.rank <= 10 ? " is-top10" : ""}`} style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
      <span className="wa-lb-rank">{r.rank}</span>
      <Avatar name={r.name} />
      <span className="wa-lb-who">
        <span className="wa-lb-name">{r.name}{r.me && <em className="wa-lb-you">You</em>}</span>
        <span className="wa-lb-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
      </span>
      <span className="wa-lb-points">
        <strong>{r.points}</strong>
        <small>{subLine(r)}</small>
      </span>
    </li>
  );
}

const shortDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "";

/** A partner club's referral prize, shown as a race: bars to the leader. */
function PartnerReferrals({ club }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    getWinterArcPartnerReferrals(club.key).then((d) => live && setData(d)).catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [club.key]);
  if (failed) return null;
  if (!data || data.partner !== club.key) return <div className="wa-lb-skeleton is-short" />;
  const mine = data.me;
  const lead = Math.max(1, ...data.rows.map((r) => r.friends));
  return (
    <section className="wa-lb-race" aria-labelledby="wa-lb-race-title">
      <div className="wa-lb-race-head">
        <span className="wa-lb-race-prize">{data.prize}</span>
        <div>
          <p className="wa-lb-kicker"><PiFlagCheckeredFill aria-hidden="true" /> {club.name} referral race</p>
          <h2 id="wa-lb-race-title">Bring the most friends by {shortDate(data.closes_at)}</h2>
          <p>
            A friend counts once they join with your link and finish any one day by {shortDate(data.closes_at)}.
            Results on {shortDate(data.results_on)}.
          </p>
        </div>
      </div>
      <dl className="wa-lb-race-me">
        <div><dt>Friends who count</dt><dd>{mine ? mine.friends : 0}</dd></div>
        <div><dt>Friends who joined</dt><dd>{mine ? mine.joined : 0}</dd></div>
        <div><dt>Your race rank</dt><dd>{mine && mine.friends > 0 ? `#${mine.rank}` : "–"}</dd></div>
      </dl>
      {data.rows.length > 0 && (
        <ol className="wa-lb-race-list" aria-label={`Top ${club.name} referrers`}>
          {data.rows.slice(0, 5).map((r) => (
            <li key={`${r.rank}-${r.name}`} className={r.me ? "is-me" : ""}>
              <span className="wa-lb-rank">{r.rank}</span>
              <span className="wa-lb-race-name">{r.name}{r.me && <em className="wa-lb-you">You</em>}</span>
              <span className="wa-lb-race-track" aria-hidden="true"><span style={{ width: `${Math.max(6, (r.friends / lead) * 100)}%` }} /></span>
              <strong>{r.friends}</strong>
            </li>
          ))}
        </ol>
      )}
      <Link className="wa-btn wa-btn-ghost wa-btn-small" to="/winterarc/challenge">
        Get your invite link <PiArrowRightBold aria-hidden="true" />
      </Link>
    </section>
  );
}

/** Your place in the referral race, in the arena header. */
function ReferralCard({ data }) {
  if (!data) return <div className="wa-lb-me is-loading" aria-hidden="true" />;
  const me = data.me;
  const friends = me?.friends || 0;
  const ranked = friends > 0;
  const above = ranked ? data.rows.filter((r) => r.rank < me.rank).at(-1) : null;
  const need = Math.max(0, data.minimum - friends);
  let chase;
  if (isPhase2()) chase = <><PiFlagCheckeredFill aria-hidden="true" /> The race is over. Friends now earn you +{W.referralPoints} {PHASE2.coinName} each.</>;
  else if (ranked && me.rank === 1) chase = <><PiCrownSimpleFill aria-hidden="true" /> You lead the race. Keep inviting.</>;
  else if (need > 0) chase = <><PiArrowUpBold aria-hidden="true" /> {need} more {need === 1 ? "friend" : "friends"} to qualify for the prize</>;
  else if (above) {
    const gap = above.friends - friends;
    chase = gap > 0
      ? <><PiArrowUpBold aria-hidden="true" /> {gap} more {gap === 1 ? "friend" : "friends"} to pass #{above.rank}</>
      : <><PiArrowUpBold aria-hidden="true" /> Level with #{above.rank}. Whoever got there first is ahead.</>;
  }
  return (
    <div className={`wa-lb-me${ranked && me.rank <= 3 ? ` is-${MEDALS[me.rank - 1]}` : ""}`}>
      <span className="wa-lb-me-label">Your race place</span>
      <strong className="wa-lb-me-rank">{ranked ? `#${me.rank}` : "–"}</strong>
      <dl className="wa-lb-me-stats">
        <div><dt>Count</dt><dd>{friends} {friends === 1 ? "friend" : "friends"}</dd></div>
        <div><dt>Joined</dt><dd>{me?.joined || 0}</dd></div>
      </dl>
      {chase && <p className="wa-lb-me-chase">{chase}</p>}
    </div>
  );
}

/** The Avalanche Award race for everyone: friends who count, bars to the leader. */
function ReferralBoard({ data, contest, setContest }) {
  const c = W.referralContests.find((x) => x.key === contest) || W.referralContests[0];
  const shown = data && data.contest === contest ? data : null;
  const lead = shown ? Math.max(1, ...shown.rows.map((r) => r.friends)) : 1;
  const meShown = shown?.rows.some((r) => r.me);
  return (
    <section className="wa-lb-race is-board" aria-labelledby="wa-lb-race-title">
      <div className="wa-lb-race-head">
        <span className="wa-lb-race-prize">{c.prize}</span>
        <div>
          <p className="wa-lb-kicker"><PiFlagCheckeredFill aria-hidden="true" /> {W.referralAwardName} · {c.name}</p>
          <h2 id="wa-lb-race-title">{isPhase2() ? `Final standings: most friends by ${shortDate(c.endsAt)}` : `Bring the most friends by ${shortDate(c.endsAt)}`}</h2>
          <p>
            A friend counts once they join with your link and finish {c.friendDays}. You need at least{" "}
            {W.referralAwardMin} to win. Results on {c.results}, after we check every friend.
          </p>
        </div>
      </div>
      {W.referralContests.length > 1 && (
        <p className="wa-lb-race-overlap">A friend who joins between 1 and 12 Dec counts in both contests.</p>
      )}
      {W.referralContests.length > 1 && (
      <div className="wa-lb-switch wa-lb-race-contests" role="group" aria-label="Which referral contest">
        {W.referralContests.map((x) => (
          <button key={x.key} type="button" aria-pressed={contest === x.key} className={contest === x.key ? "is-on" : ""} onClick={() => setContest(x.key)}>
            {CONTEST_TABS[x.key] || x.name}
          </button>
        ))}
      </div>
      )}
      {!shown ? (
        <div className="wa-lb-skeleton is-short" />
      ) : shown.rows.length === 0 ? (
        <p className="wa-lb-race-empty">No friend has finished a day yet. The first one puts you on top.</p>
      ) : (
        <ol className="wa-lb-race-list" aria-label="Top referrers">
          {shown.rows.map((r) => (
            <li key={`${r.rank}-${r.name}`} className={`${r.me ? "is-me" : ""}${r.eligible ? "" : " is-short"}`}>
              <span className="wa-lb-rank">{r.rank}</span>
              <span className="wa-lb-race-name">{r.name}{r.me && <em className="wa-lb-you">You</em>}</span>
              <span className="wa-lb-race-track" aria-hidden="true"><span style={{ width: `${Math.max(6, (r.friends / lead) * 100)}%` }} /></span>
              <strong>{r.friends}</strong>
            </li>
          ))}
          {shown.me && shown.me.friends > 0 && !meShown && (
            <li className="is-me is-pinned">
              <span className="wa-lb-rank">{shown.me.rank}</span>
              <span className="wa-lb-race-name">{shown.me.name}<em className="wa-lb-you">You</em></span>
              <span className="wa-lb-race-track" aria-hidden="true"><span style={{ width: `${Math.max(6, (shown.me.friends / lead) * 100)}%` }} /></span>
              <strong>{shown.me.friends}</strong>
            </li>
          )}
        </ol>
      )}
      {isPhase2() && (
        <p className="wa-lb-race-note wa-lb-race-p2">
          There's no referral race in Phase 2. Every friend who joins with your link and finishes a day earns you +{W.referralPoints} {PHASE2.coinName}, and them +{W.referralPoints} too.
        </p>
      )}
      {shown && !isPhase2() && shown.rows.some((r) => !r.eligible) && (
        <p className="wa-lb-race-note">Faded names have fewer than {W.referralAwardMin} friends so far. We check every friend before we announce the winner, so these numbers may still change.</p>
      )}
      <Link className="wa-btn wa-btn-primary wa-btn-small" to="/winterarc/challenge">
        Get your invite link <PiArrowRightBold aria-hidden="true" />
      </Link>
    </section>
  );
}

// Wide screens show the points guide beside the board, always open
const WIDE = "(min-width: 1100px)";
function useWide() {
  const [wide, setWide] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(WIDE).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(WIDE);
    if (!mq) return undefined;
    const on = () => setWide(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return wide;
}

/** "How points work": beside the board on wide screens, a fold-out card on phones. */
function PointsGuide({ today }) {
  const [open, setOpen] = useState(false);
  const wide = useWide();
  const ties = today ? TIE_BREAKS.day : TIE_BREAKS.board;
  const CP = CROSS_SELL.contentPoints;
  const [t1, t2, t3] = W.tryPoints;
  const perDay = W.questionsPerDay;
  return (
    <aside className={`wa-lb-guide${open ? " is-open" : ""}`} aria-labelledby="wa-lb-guide-title">
      <button
        type="button"
        className="wa-lb-guide-toggle"
        aria-expanded={wide || open}
        tabIndex={wide ? -1 : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <PiInfoFill aria-hidden="true" />
        <span id="wa-lb-guide-title">How points work</span>
        <PiCaretDownBold className="wa-lb-guide-caret" aria-hidden="true" />
      </button>
      <div className="wa-lb-guide-body">
        <ul className="wa-lb-guide-list">
          <li>
            <strong>Questions</strong>
            <span>
              {perDay} a day. A right answer earns {t1} on the first try, {t2} on the second, {t3} on the third.
            </span>
          </li>
          <li>
            <strong>Late answers</strong>
            <span>
              Every day pays full points until the end of {W.endDate}, even if you join late. Only answers inside
              the first {W.lateFullHours} hours count on a day's board.
            </span>
          </li>
          <li>
            <strong>+{CROSS_SELL.bonusPoints} reading bonus</strong>
            <span>
              Once a day, for reading a FinEd article or finishing a course module. On {CP.date} only: +{CP.article} for
              every article and +{CP.module} for every module instead, once each, up to {CP.hourlyCap} points an hour.
            </span>
          </li>
          {W.show.streakBonuses && !today && (
            <li>
              <strong>Streak bonuses</strong>
              <span>{W.streakBonuses.map((b) => `+${b.points} at ${b.days}`).join(", ")} days in a row.</span>
            </li>
          )}
          {W.show.referrals && !today && (
            <li>
              <strong>Referrals</strong>
              <span>
                +{W.referralPoints} for each friend who joins with your link and finishes any one day (no limit), once
                it's checked.
              </span>
            </li>
          )}
        </ul>
        <div className="wa-lb-guide-ties">
          <strong>{today ? "Ties on Today's board" : "Ties"}</strong>
          {today ? <p>Same points, same rank. If a tie decides a prize, we pick the winner by random draw.</p> : <ol>{ties.map((t) => <li key={t}>{t[0].toUpperCase() + t.slice(1)}</li>)}</ol>}
        </div>
        <Link className="wa-lb-guide-link" to="/winterarc/rules">
          All the rules <PiArrowRightBold aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

function Board() {
  const [clientDay] = useState(todayNo);
  // An older backend ignores today=true; then the Today tab is left out
  const [todayOk, setTodayOk] = useState(true);
  const [serverDay, setServerDay] = useState(null);
  const day = todayOk && clientDay ? serverDay || clientDay : null;
  const [phase2] = useState(isPhase2);
  const TABS = makeTabs(day, phase2);
  const [week, setWeek] = useState(phase2 ? null : clientDay ? TODAY : 1);
  const [board, setBoard] = useState("all"); // "all" or a partner club key
  const [myClub, setMyClub] = useState(null); // the viewer's partner club, if any
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [contest, setContest] = useState(liveContest);
  const [refData, setRefData] = useState(null);
  const onReferrals = week === REFERRALS;

  useEffect(() => {
    if (!onReferrals) return undefined;
    let live = true;
    getWinterArcReferralBoard(contest).then((d) => live && setRefData(d)).catch((e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [onReferrals, contest]);

  useEffect(() => {
    document.title = `Leaderboards | ${W.name} | FinEd`;
    if (week === REFERRALS) return undefined;
    let live = true;
    getWinterArcLeaderboard(week, board === "all" ? null : board)
      .then((d) => {
        if (!live) return;
        if (week === TODAY && !d.today) {
          setTodayOk(false);
          setWeek(1);
          return;
        }
        if (d.today && d.day) setServerDay(d.day);
        setData(d);
        if (d.partner) setMyClub(partnerOf(d.partner));
      })
      .catch((e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [week, board]);

  if (error?.status === 403 && board === "all") return <JoinFirst />;
  if (error && !(error.status === 403 && board !== "all")) {
    return <WinterArcMessage icon="error" title="Something went wrong">{error.message}</WinterArcMessage>;
  }

  const tab = TABS.find((t) => t.week === week) || TABS[TABS.length - 1];
  const contestInfo = W.referralContests.find((x) => x.key === contest) || W.referralContests[0];
  const isToday = week === TODAY && !!day;
  const closeInfo = dayInfo(tab.closes);
  // the board for the chosen tab
  const shownKey = data ? (data.today ? TODAY : data.week ?? null) : undefined;
  const shown = data && shownKey === week && (data.board || "all") === board ? data : null;
  const club = board === "all" ? null : partnerOf(board);
  const top = shown?.rows[0]?.points || 0;
  const meShown = shown?.rows.some((r) => r.me);
  const players = shown?.rows.length || 0;

  return (
    <div className="wa wa-doc-page wa-app wa-lb">
      <div className="wa-wrap wa-narrow">
        <ReadingDayBanner place="leaderboard" />
        <header className="wa-lb-hero">
          <span className="wa-lb-flakes" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <PiSnowflakeFill key={i} />)}
          </span>
          <div className="wa-lb-hero-text">
            <p className="wa-lb-kicker"><PiTrophyFill aria-hidden="true" /> {W.name} · {tab.label}</p>
            <h1>{club ? `${club.name} board` : onReferrals ? "Referral race" : phase2 ? "Phase 1 results" : "Leaderboards"}</h1>
            <p className="wa-lb-hero-sub">
              {onReferrals
                ? club
                  ? `${club.name}'s own referral prize, ranked among its members.`
                  : `Most friends who join with your link and finish any one day wins ${contestInfo.prize}.`
                : club
                ? `Same points as the main board, ranked among ${club.name} members only.`
                : isToday
                  ? `Day ${day}'s questions answered on time, plus today's reading bonus.`
                  : phase2 && week === null
                    ? `The race ended with Day ${PHASE2.lastPhase1Day}. From 16 Dec every point you earn is a ${PHASE2.coinName.slice(0, -1)}, and everyone can win rewards.`
                    : "Points first. Ties go to points from questions, then first-try answers."}
            </p>
            {onReferrals ? (
              <p className={`wa-lb-status${refData?.closed ? " is-closed" : ""}`}>
                {refData?.closed ? <PiFlagCheckeredFill aria-hidden="true" /> : <span className="wa-lb-live" aria-hidden="true" />}
                {refData?.closed
                  ? `Closed. Results on ${contestInfo.results}.`
                  : `Live · closes ${contestInfo.closes}`}
              </p>
            ) : (
            <p className={`wa-lb-status${shown?.closed ? " is-closed" : ""}`}>
              {shown?.closed ? <PiFlagCheckeredFill aria-hidden="true" /> : <span className="wa-lb-live" aria-hidden="true" />}
              {shown?.phase1_final
                ? "Final. Frozen at 12:00 noon IST on 16 Dec. Winners are checked before they're announced."
                : shown?.closed
                ? "Board closed. Winners are checked before they're announced."
                : isToday
                  ? `Live · Day ${day} · resets at midnight (IST)`
                  : phase2 && week === null
                    ? "Live · freezes at 12:00 noon IST on 16 Dec"
                    : `Live · closes end of ${closeInfo.weekday} ${closeInfo.label} (IST)`}
            </p>
            )}
          </div>
          {onReferrals ? (
            !club && <ReferralCard data={refData && refData.contest === contest ? refData : null} />
          ) : (
            <MyCard board={shown} today={isToday} />
          )}
        </header>

        <WinnersBanner onLeaderboard />

        <div className="wa-lb-controls">
          <div className="wa-lb-tabs" role="tablist" aria-label="Choose a board">
            {TABS.map((t) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={week === t.week}
                className="wa-lb-tab"
                onClick={() => setWeek(t.week)}
              >
                <span>{t.label}</span>
                <small>{t.dates}</small>
              </button>
            ))}
          </div>
          {myClub && (
            <div className="wa-lb-switch" role="group" aria-label="Who is on the board">
              {[["all", "Everyone", PiUsersThreeFill], [myClub.key, myClub.name, PiFireFill]].map(([k, l, Icon]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={board === k}
                  className={board === k ? "is-on" : ""}
                  onClick={() => {
                    setError(null);
                    setBoard(k);
                  }}
                >
                  <Icon aria-hidden="true" /> {l}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="wa-lb-layout">
        <PointsGuide today={isToday} />
        <div className="wa-lb-main">
        {onReferrals ? (
          club ? <PartnerReferrals key={club.key} club={club} /> : <ReferralBoard data={refData} contest={contest} setContest={setContest} />
        ) : (
        <>
        {club && <PartnerReferrals key={club.key} club={club} />}

        {!shown ? (
          <div className="wa-lb-skeleton" />
        ) : players === 0 ? (
          <div className="wa-lb-empty">
            <h2>The board is empty</h2>
            <p>
              {isToday
                ? `Finish Day ${day}'s questions and your name goes up here.`
                : "Finish a day's questions and your name goes up here. First points take first place."}
            </p>
            <Link className="wa-btn wa-btn-primary wa-btn-small" to="/winterarc/challenge">
              Go to today's task <PiArrowRightBold aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            {shown.rows.length > 0 && (
              <ol className="wa-lb-list" aria-label="Leaderboard">
                {shown.rows.map((r, i) => <Row key={`${r.rank}-${r.name}`} r={r} top={top} i={i} />)}
              </ol>
            )}
            {shown.me && !meShown && (
              <ol className="wa-lb-list wa-lb-pinned" aria-label="Your place"><Row r={shown.me} top={top} /></ol>
            )}
            <p className="wa-lb-foot">
              Top {players} shown. Names are first name and last initial.{" "}
              <Link to="/winterarc/rules">How the boards work</Link>
            </p>
          </>
        )}
        </>
        )}
        <WinnersWall />
        </div>
        </div>
      </div>
    </div>
  );
}

export default function WinterArcLeaderboard() {
  return (
    <WinterArcGate>
      <Board />
    </WinterArcGate>
  );
}
