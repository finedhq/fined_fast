// Public /try: "Arjun's first ₹1 lakh", one short story told with the hands-on
// pieces from the courses, for visitors without an account. The content is
// story/tryStoryCards.json, drawn by the real module page. Nothing is saved.
// A full Module 1 is still at /try/module (TryModule.jsx).
import { useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import ScrollyModulePage from "../../components/scrolly/ScrollyModulePage";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { trackEvent } from "../../utils/analytics";
import { storyEvents } from "./story/storyEvents";
import cards from "./story/tryStoryCards.json";
import "./TryStory.css";
import "../CoursesPage/CardViewer/CardViewer.css";

const BUNDLE = { module_id: "try-story", module_title: "Arjun's first ₹1 lakh", cards };
// Signed-in members already have an account, so the last box points to the courses.
const MEMBER_TEASER = { label: "Arjun's story continues", title: "Explore all courses", description: "This was only a sample. In the full courses, Arjun learns what a share is, how to read a whole chart and how to make a plan." };
const MEMBER_BUNDLE = {
  ...BUNDLE,
  cards: cards.map((c) => (c.card_template === "completion" ? { ...c, card_data: { ...c.card_data, next_module_teaser: MEMBER_TEASER } } : c)),
};

export default function TryStory() {
  const { isAuthenticated, loginWithRedirect } = useAuth0();
  useDocumentTitle("Arjun's first ₹1 lakh | FinEd");
  const last = useRef(null);
  const onProgress = useCallback((now) => {
    storyEvents(cards, last.current, now).forEach(([name, params]) => trackEvent(name, params));
    last.current = now;
  }, []);
  const signup = () => {
    trackEvent("try_signup_click", { points: last.current?.points ?? 0 });
    loginWithRedirect({ appState: { returnTo: "/courses" }, authorizationParams: { screen_hint: "signup", prompt: "login" } });
  };
  return (
    <ScrollyModulePage
      bundle={isAuthenticated ? MEMBER_BUNDLE : BUNDLE}
      preview
      backTo={isAuthenticated ? "/courses" : "/"}
      onSignup={isAuthenticated ? undefined : signup}
      story={{
        tag: "Demo",
        onProgress,
        signupLabel: "Sign up free",
        end: isAuthenticated ? (
          <Link to="/courses" className="btn-secondary">See all courses</Link>
        ) : (
          <Link to="/try/module" className="btn-secondary">Or try a full module first</Link>
        ),
      }}
    />
  );
}
