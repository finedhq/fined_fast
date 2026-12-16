import { useAuth0 } from "@auth0/auth0-react";
import { useSearchParams, Link } from "react-router-dom";
import AuthStatusScreen from "../../components/AuthStatusScreen";

// Where Auth0's "Verification Email" link lands (set as its Redirect To).
// Auth0 adds ?success=true|false&message=...&code=... to the address.
export default function EmailVerifiedPage() {
  const [params] = useSearchParams();
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const ok = params.get("success") === "true";

  if (isLoading) return null;

  if (!ok) {
    return (
      <AuthStatusScreen
        tone="error"
        title="That link didn't work"
        actions={
          <>
            <button type="button" className="ass-btn" onClick={() => loginWithRedirect({ appState: { returnTo: "/dashboard" } })}>
              Log in
            </button>
            <Link to="/" className="ass-btn ass-btn-ghost" style={{ textDecoration: "none" }}>Back to home</Link>
          </>
        }
      >
        {params.get("message") || "The verification link may have expired or already been used."} Try logging in. If your email still
        isn't verified, you'll be asked to verify it again.
      </AuthStatusScreen>
    );
  }

  return (
    <AuthStatusScreen
      tone="success"
      title="Email verified"
      actions={
        isAuthenticated ? (
          <Link to="/dashboard" className="ass-btn" style={{ textDecoration: "none" }}>Go to dashboard</Link>
        ) : (
          <button type="button" className="ass-btn" onClick={() => loginWithRedirect({ appState: { returnTo: "/dashboard" } })}>
            Log in now
          </button>
        )
      }
    >
      Thanks, your email address is confirmed. You can log in and start learning.
    </AuthStatusScreen>
  );
}
