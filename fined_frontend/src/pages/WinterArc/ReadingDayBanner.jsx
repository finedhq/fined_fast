// The 11 Dec Bonus Reading Day banner (owner 2026-12-10): at the top of the
// WinterArc hub, every day page and the leaderboard, from the moment it's
// deployed until the end of 11 Dec (IST). Says "Tomorrow" before Day 11 opens
// and "Today" during it. Values from CROSS_SELL.contentPoints; it hides itself
// once that day is over.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PiBookOpenTextBold } from "react-icons/pi";
import { CROSS_SELL as X, WINTERARC as W } from "./winterarcConfig";
import { trackCrossSell } from "../../utils/analytics";
import "./ReadingDayBanner.css";

const DAY_MS = 86400000;
const CP = X.contentPoints;
const opens = Date.parse(W.startsAt) + (CP.day - 1) * DAY_MS; // midnight IST on 11 Dec
const closes = opens + DAY_MS;

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function ReadingDayBanner({ place = "hub" }) {
  const now = useNow();
  if (now >= closes) return null;
  const live = now >= opens;
  return (
    <aside className="wa-rday" aria-label={`Bonus Reading Day, ${CP.date}`}>
      <PiBookOpenTextBold className="wa-rday-icon" aria-hidden="true" />
      <div className="wa-rday-text">
        <p className="wa-rday-title">
          <span className="wa-rday-pill">{live ? "Today only" : `Tomorrow only · ${CP.date}`}</span> Bonus Reading Day
        </p>
        <p>
          On top of your daily quiz: <strong>+{CP.article}</strong> for every FinEd article you read and{" "}
          <strong>+{CP.module}</strong> for every course module you finish. Up to {CP.hourlyCap} reading points an hour, each
          article and module once. Ties on Day {CP.day}'s board go to a fair draw, so start whenever you like.
        </p>
        <p className="wa-rday-links">
          <Link to="/articles" onClick={() => trackCrossSell(`winterarc_reading_day_${place}`, "/articles")}>Read articles</Link>
          <Link to={X.course.href} onClick={() => trackCrossSell(`winterarc_reading_day_${place}`, X.course.href)}>Open the course</Link>
          <Link to="/winterarc/rules#streaks">How it works</Link>
        </p>
      </div>
    </aside>
  );
}
