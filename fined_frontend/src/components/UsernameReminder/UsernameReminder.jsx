// "You show up as Learner #4821 on the leaderboard" + a box to pick a username.
// Shown to signed-in people who haven't given a name anywhere (no saved name,
// no username). Never to WinterArc members: they gave a name when joining.
// "Not now" hides it for a week in this browser.
import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useUserProfile } from "../../context/UserProfileContext";
import useWinterArcStatus from "../../pages/WinterArc/useWinterArcStatus";
import { updateUserProfile } from "../../services/api";
import "./UsernameReminder.css";

const HIDE_KEY = "fined_username_reminder_until";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const VALID = /^[a-zA-Z0-9_]{3,30}$/;

const hiddenNow = () => {
  try {
    return Number(localStorage.getItem(HIDE_KEY) || 0) > Date.now();
  } catch {
    return false;
  }
};

export default function UsernameReminder({ className = "" }) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { profile, refreshProfile } = useUserProfile();
  const winterArc = useWinterArcStatus();
  const [hidden, setHidden] = useState(hiddenNow);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedAs, setSavedAs] = useState("");

  const needsName = profile?.leaderboard_name_chosen === false;
  const isWinterArc = profile?.winterarc_member || winterArc.joined;
  if (!isAuthenticated || hidden || isWinterArc || (!needsName && !savedAs)) return null;

  if (savedAs) {
    return (
      <p className={`ur-box ur-box--done ${className}`} role="status">
        Done. You now show up as <strong>@{savedAs}</strong> on the leaderboard.
      </p>
    );
  }

  const hide = () => {
    try { localStorage.setItem(HIDE_KEY, String(Date.now() + WEEK)); } catch { /* no storage */ }
    setHidden(true);
  };

  const save = async (e) => {
    e.preventDefault();
    const name = value.trim().replace(/^@/, "");
    if (!VALID.test(name)) {
      setError("3 to 30 letters, numbers or underscores (_).");
      return;
    }
    setSaving(true);
    setError("");
    try {
      let token = null;
      try { token = await getAccessTokenSilently(); } catch { /* request() adds its own */ }
      await updateUserProfile({ username: name }, token);
      setSavedAs(name);
      refreshProfile();
    } catch (err) {
      setError(err?.status === 422 ? err.message : "Couldn't save that. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={`ur-box ${className}`} aria-labelledby="ur-title">
      <div className="ur-text">
        <h2 id="ur-title" className="ur-title">
          You show up as <span className="ur-anon">{profile.leaderboard_name || "Learner"}</span> on the leaderboard
        </h2>
        <p className="ur-sub">Pick a username so people can see it's you.</p>
      </div>
      <form className="ur-form" onSubmit={save} noValidate>
        <label className="ur-field">
          <span className="ur-at" aria-hidden="true">@</span>
          <span className="ur-sr">Username</span>
          <input
            type="text"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(""); }}
            placeholder="username"
            maxLength={31}
            autoComplete="nickname"
            aria-invalid={!!error}
            aria-describedby={error ? "ur-error" : undefined}
          />
        </label>
        <button type="submit" className="ur-save" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
        <button type="button" className="ur-later" onClick={hide}>Not now</button>
        {error && <p id="ur-error" className="ur-error" role="alert">{error}</p>}
      </form>
    </section>
  );
}
