import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useState } from "react";
import { setTokenFetcher } from "../lib/axios";
import AuthStatusScreen from "./AuthStatusScreen";

// Auth0 errors that mean the saved session can't be renewed (e.g. the refresh
// token expired or was revoked). Only signing in again fixes these.
const SESSION_ERRORS = new Set(["login_required", "missing_refresh_token", "invalid_grant", "consent_required"]);
const RELOGIN_KEY = "fined_relogin_at";
const RELOGIN_COOLDOWN_MS = 60_000;

const isSessionError = (err) =>
  SESSION_ERRORS.has(err?.error) || /refresh token/i.test(err?.message || "");

export const ApiTokenProvider = ({ children }) => {
  const { getAccessTokenSilently, isAuthenticated, loginWithRedirect, error } = useAuth0();

  useEffect(() => {
    if (!isAuthenticated) {
      setTokenFetcher(null);
      return;
    }

    const signInAgain = () => {
      // At most one redirect a minute, so a broken login can never loop
      try {
        const last = Number(sessionStorage.getItem(RELOGIN_KEY) || 0);
        if (Date.now() - last < RELOGIN_COOLDOWN_MS) return;
        sessionStorage.setItem(RELOGIN_KEY, String(Date.now()));
      } catch {
        // storage blocked: still send them to sign in
      }
      loginWithRedirect({
        appState: { returnTo: window.location.pathname + window.location.search },
      });
    };

    // The axios instance fetches a fresh token before every request
    setTokenFetcher(async () => {
      try {
        return await getAccessTokenSilently();
      } catch (err) {
        if (isSessionError(err)) signInAgain();
        throw err;
      }
    });
  }, [getAccessTokenSilently, isAuthenticated, loginWithRedirect]);

  return (
    <>
      <LoginNotice error={error} />
      {children}
    </>
  );
};

// Auth0 sends a blocked login back with ?error=access_denied&error_description=...
// (e.g. an email/password account that hasn't verified its email yet). Show that
// message instead of silently landing on the home page.
function LoginNotice({ error }) {
  const { loginWithRedirect } = useAuth0();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (error?.error !== "access_denied") return;
    // Drop ?error=...&state=... from the address bar so a refresh doesn't repeat it
    const url = new URL(window.location.href);
    if (url.searchParams.has("error")) {
      url.searchParams.delete("error");
      url.searchParams.delete("error_description");
      url.searchParams.delete("state");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }, [error]);

  if (error?.error !== "access_denied" || dismissed) return null;

  const needsVerify = /verif/i.test(error.message || "");

  return (
    <AuthStatusScreen
      overlay
      tone={needsVerify ? "info" : "error"}
      title={needsVerify ? "Verify your email" : "We couldn't log you in"}
      actions={
        <>
          <button type="button" className="ass-btn" onClick={() => loginWithRedirect()}>
            I've verified, log in
          </button>
          <button type="button" className="ass-btn ass-btn-ghost" onClick={() => loginWithRedirect({ authorizationParams: { screen_hint: "signup", prompt: "login" } })}>
            Sign up with a different email
          </button>
          <button type="button" className="ass-btn ass-btn-ghost" onClick={() => setDismissed(true)}>
            Back to home
          </button>
        </>
      }
    >
      {needsVerify
        ? "We've sent a verification link to your email. Click it, then come back and log in. If you can't find it, check your spam folder."
        : error.message}
    </AuthStatusScreen>
  );
}
