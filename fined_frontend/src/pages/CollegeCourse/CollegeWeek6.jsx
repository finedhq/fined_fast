// LOCAL SAMPLE: one complete week (Insurance) of the planned college course.
// No server calls; answers stay in this browser (store.js). Search engines are
// told not to list it.
import { useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PiArrowLeftBold } from "react-icons/pi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { TASKS, useStore } from "./store";
import WeekPage from "./WeekPage";
import ModulePage from "./ModulePage";
import QuizPage from "./QuizPage";
import GamePage from "./GamePage";
import ForumPage from "./ForumPage";
import PlanPage from "./PlanPage";
import "../../components/scrolly/scrolly.css";
import "../../components/scrolly/scrolly-app.css";
import "../../components/scrolly/scrolly-blocks.css";
import "../../components/scrolly/scrolly-winterarc.css";
import "../../components/scrolly/scrolly-winterarc-815.css";
import "./college.css";
import "./college-figures.css";

const BASE = "/sample/personal-finance/week-6";

function Shell({ children, home }) {
  return (
    <div className="nc-root cc-root">
      <div className="cc-bar">{home ? <span className="cc-logo">Fin<b>Ed</b></span> : <Link to={BASE}><PiArrowLeftBold aria-hidden="true" /> Week 6</Link>}<span className="cc-sample">Course sample</span></div>
      <main className="cc-main">{children}</main>
    </div>
  );
}

export default function CollegeWeek6() {
  const store = useStore();
  const { pathname } = useLocation();
  const task = TASKS.find((t) => pathname.replace(/\/$/, "").endsWith(`/${t.path}`));
  useDocumentTitle(task ? `${task.title} | Week 6` : "Week 6: Insurance");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  const p = { ...store, base: BASE };
  return (
    <Routes>
      <Route index element={<Shell home><WeekPage {...p} /></Shell>} />
      <Route path="module-a" element={<ModulePage key="a" id="a" {...p} />} />
      <Route path="module-b" element={<ModulePage key="b" id="b" {...p} />} />
      <Route path="quiz" element={<Shell><QuizPage {...p} /></Shell>} />
      <Route path="game" element={<Shell><GamePage {...p} /></Shell>} />
      <Route path="forum" element={<Shell><ForumPage {...p} /></Shell>} />
      <Route path="money-plan" element={<Shell><PlanPage {...p} /></Shell>} />
      <Route path="*" element={<Navigate to={BASE} replace />} />
    </Routes>
  );
}
