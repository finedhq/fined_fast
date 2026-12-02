// WinterArc winners, shown to everyone (owner 2026-12-02): each person the
// team has told they've won (admin "People and winners"), with the name they
// have on the leaderboard and the prize text exactly as the admin typed it.
// Never an email or phone number (routes/winterarc_rewards.py public_winners).
//
//   <WinnersBanner />   the latest winner, at the TOP of the hub and the
//                       leaderboard so it's seen straight away (owner: "should
//                       be somewhere it is immediately seen")
//   <WinnersWall />     the full list, at the foot of the leaderboard (#winners)
// Both show nothing until there's at least one winner, and share one request.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PiArrowRightBold, PiTrophyFill } from "react-icons/pi";
import { getWinterArcWinners } from "../../services/api";
import "./WinnersWall.css";

const FIRST = 8; // rows before "Show all" on the leaderboard

const shortDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "";

// One request per page load, however many of these are on the page
let pending = null;
function loadWinners() {
  if (!pending) {
    pending = getWinterArcWinners()
      .then((d) => d.winners || [])
      .catch(() => []) // optional: the page works without it
      .finally(() => setTimeout(() => { pending = null; }, 30000));
  }
  return pending;
}

function useWinners() {
  const [winners, setWinners] = useState(null);
  useEffect(() => {
    let live = true;
    loadWinners().then((w) => live && setWinners(w));
    return () => {
      live = false;
    };
  }, []);
  return winners;
}

export function WinnersBanner({ onLeaderboard = false }) {
  const winners = useWinners();
  if (!winners || winners.length === 0) return null;
  const [top, ...more] = winners;
  const others = more.slice(0, 3);

  const seeAll = onLeaderboard ? (
    <button
      type="button"
      className="wa-wb-all"
      onClick={() => document.getElementById("winners")?.scrollIntoView({ behavior: "smooth", block: "start" })}
    >
      All winners <PiArrowRightBold aria-hidden="true" />
    </button>
  ) : (
    <Link className="wa-wb-all" to="/winterarc/leaderboard#winners">
      All winners <PiArrowRightBold aria-hidden="true" />
    </Link>
  );

  return (
    <section className="wa-wb" aria-label="Latest winner">
      <span className="wa-wb-cup" aria-hidden="true"><PiTrophyFill /></span>
      <div className="wa-wb-text">
        <p className="wa-wb-kicker">Latest winner · {shortDate(top.at)}</p>
        <p className="wa-wb-main">
          <strong>{top.name}</strong> <span>won {top.prize}</span>
        </p>
        {others.length > 0 && (
          <p className="wa-wb-more">
            Also won: {others.map((w) => w.name).join(", ")}
            {more.length > others.length ? ` and ${more.length - others.length} more` : ""}
          </p>
        )}
      </div>
      {seeAll}
    </section>
  );
}

export default function WinnersWall() {
  const winners = useWinners();
  const [all, setAll] = useState(false);
  const { hash } = useLocation();
  const ref = useRef(null);

  // "All winners" from the hub lands on /winterarc/leaderboard#winners, which
  // only exists once the list has loaded
  useEffect(() => {
    if (hash === "#winners" && winners?.length) ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash, winners]);

  if (!winners || winners.length === 0) return null;
  const shown = all ? winners : winners.slice(0, FIRST);

  return (
    <section className="wa-ww" id="winners" ref={ref} aria-labelledby="wa-ww-title">
      <p className="wa-lb-kicker"><PiTrophyFill aria-hidden="true" /> Hall of fame</p>
      <h2 id="wa-ww-title">Winners</h2>
      <p className="wa-ww-sub">Checked by the FinEd team. Newest first.</p>
      <ol className="wa-ww-list">
        {shown.map((w, i) => (
          <li key={`${w.at}-${w.name}-${w.prize}`} className="wa-ww-row" style={{ "--i": i }}>
            <span className="wa-ww-cup" aria-hidden="true"><PiTrophyFill /></span>
            <span className="wa-ww-who">
              <strong className="wa-ww-name">{w.name}</strong>
              <span className="wa-ww-prize">{w.prize}</span>
            </span>
            <time className="wa-ww-date" dateTime={w.at}>{shortDate(w.at)}</time>
          </li>
        ))}
      </ol>
      {winners.length > FIRST && (
        <button type="button" className="wa-ww-more" onClick={() => setAll((a) => !a)} aria-expanded={all}>
          {all ? "Show fewer" : `Show all ${winners.length}`}
        </button>
      )}
    </section>
  );
}
