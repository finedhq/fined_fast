import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import MainLayout from "./layouts/MainLayout";
import { Auth0ProviderWithNavigate } from "./components/Auth0ProviderWithNavigate";
import { ApiTokenProvider } from "./components/ApiTokenProvider";
import { AuthenticationGuard } from "./components/AuthenticationGuard";
import { AdminGuard } from "./components/AdminGuard";
import ScrollToTop from "./components/ScrollToTop";
import PageTitleTracker from "./components/PageTitleTracker";

// Lazy-load all page components — each is only fetched when the user navigates to it
const Hero = lazy(() => import("./pages/Home/Hero"));
const ArticlesPage = lazy(() => import("./pages/Articles/ArticlesPage"));
const SingleArticlePage = lazy(() => import("./pages/Articles/SingleArticlePage"));
const TagArticlesPage = lazy(() => import("./pages/Articles/TagArticlesPage"));
const AuthorPage = lazy(() => import("./pages/Articles/AuthorPage"));
const Courses = lazy(() => import("./pages/CoursesPage/Courses"));
const ContactPage = lazy(() => import("./pages/ContactPage/ContactPage"));
const FeedbackPage = lazy(() => import("./pages/FeedbackPage/FeedbackPage"));
const AdminLayout = lazy(() => import("./pages/Admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/Admin/AdminDashboard"));
const AdminArticleList = lazy(() => import("./pages/Admin/AdminArticleList"));
const AdminArticleForm = lazy(() => import("./pages/Admin/AdminArticleForm"));
const AdminNewsletter = lazy(() => import("./pages/Admin/AdminNewsletter"));
const AdminInbox = lazy(() => import("./pages/Admin/AdminInbox"));
const AdminCourseFunnel = lazy(() => import("./pages/Admin/AdminCourseFunnel"));
const CardViewer = lazy(() => import("./pages/CoursesPage/CardViewer/CardViewer"));
const ModulePagePreview = lazy(() => import("./pages/Admin/ModulePagePreview"));
const TryModule = lazy(() => import("./pages/TryModule/TryModule"));
const TryStory = lazy(() => import("./pages/TryModule/TryStory"));
const MoneyLadder = lazy(() => import("./pages/Play/MoneyLadder"));
const CollegeWeek6 = lazy(() => import("./pages/CollegeCourse/CollegeWeek6"));
const AdminSources = lazy(() => import("./pages/Admin/AdminSources"));
const AdminAuthors = lazy(() => import("./pages/Admin/AdminAuthors"));
const AddCardForm = lazy(() => import("./pages/Admin/AddCardForm"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const CourseOverview = lazy(() => import("./pages/Courses/CourseOverview"));
const VerifyCertificatePage = lazy(() => import("./pages/Certificate/VerifyCertificatePage"));
const CertificatePreviewPage = lazy(() => import("./pages/Admin/CertificatePreviewPage"));
const AddCourseForm = lazy(() => import("./pages/Admin/AddCourseForm"));
const AdminCourseList = lazy(() => import("./pages/Admin/AdminCourseList"));
const AdminModuleList = lazy(() => import("./pages/Admin/AdminModuleList"));
const AddModuleForm = lazy(() => import("./pages/Admin/AddModuleForm"));
const AdminModuleCards = lazy(() => import("./pages/Admin/AdminModuleCards"));
const EditCardForm = lazy(() => import("./pages/Admin/EditCardForm"));
const NotificationsPage = lazy(() => import("./pages/Notifications/NotificationsPage"));
const StaticPage = lazy(() => import("./pages/StaticPages/StaticPage"));
const PrivacyPolicy = lazy(() => import("./pages/StaticPages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/StaticPages/TermsOfService"));
const AboutPage = lazy(() => import("./pages/AboutPage/AboutPage"));
const RewardsPage = lazy(() => import("./pages/Rewards/RewardsPage"));
const Leaderboard = lazy(() => import("./pages/Leaderboard/Leaderboard"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const NotFoundPage = lazy(() => import("./pages/NotFound/NotFoundPage"));
const OnboardingPage = lazy(() => import("./pages/Onboarding/OnboardingPage"));
const EmailVerifiedPage = lazy(() => import("./pages/EmailVerified/EmailVerifiedPage"));
const WinterArcLanding = lazy(() => import("./pages/WinterArc/WinterArcLanding"));
const WinterArcJoin = lazy(() => import("./pages/WinterArc/WinterArcJoin"));
const WinterArcRules = lazy(() => import("./pages/WinterArc/WinterArcRules"));
const WinterArcHub = lazy(() => import("./pages/WinterArc/WinterArcHub"));
const WinterArcDay = lazy(() => import("./pages/WinterArc/WinterArcDay"));
const WinterArcLeaderboard = lazy(() => import("./pages/WinterArc/WinterArcLeaderboard"));
const WinterArcRewards = lazy(() => import("./pages/WinterArc/WinterArcRewards"));
const FinCoinsStore = lazy(() => import("./pages/WinterArc/FinCoinsStore"));
const FinCoinsWelcome = lazy(() => import("./pages/WinterArc/FinCoinsWelcome"));
const AdminWinterArcRewards = lazy(() => import("./pages/Admin/AdminWinterArcRewards"));
const AdminWinterArcCertificates = lazy(() => import("./pages/Admin/AdminWinterArcCertificates"));
const AdminWinterArcCoins = lazy(() => import("./pages/Admin/AdminWinterArcCoins"));
const AdminWinterArc = lazy(() => import("./pages/Admin/AdminWinterArc"));
const AdminWinterArcMetrics = lazy(() => import("./pages/Admin/AdminWinterArcMetrics"));
const AdminWinterArcReferrals = lazy(() => import("./pages/Admin/AdminWinterArcReferrals"));
const AdminWinterArcPeople = lazy(() => import("./pages/Admin/AdminWinterArcPeople"));
const AdminWinterArcCalls = lazy(() => import("./pages/Admin/AdminWinterArcCalls"));
import { UserProfileProvider } from "./context/UserProfileContext";
import EditProfileModal from "./components/EditProfileModal";

// Minimal loading fallback — invisible to user
const PageLoader = () => null;

function App() {
  return (
    <BrowserRouter>
      {/* Dummy div to force Tailwind to preload classes missing on first dev load */}
      <div className="hidden pt-16 pb-12 mb-16 text-2xl gap-8 aspect-[4/3] object-fill object-contain lg:w-2/3 max-w-[1280px] items-center max-w-7xl flex-1 px-6 text-gray-800 sm:w-1/3"></div>
      <ScrollToTop />
      <PageTitleTracker />
      <Auth0ProviderWithNavigate>
        <ApiTokenProvider>
          <UserProfileProvider>
              <EditProfileModal />
              {/* WinterArc Phase 2: one-time confetti + joining-bonus popup for members */}
              <Suspense fallback={null}><FinCoinsWelcome /></Suspense>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/onboarding" element={<AuthenticationGuard component={OnboardingPage} />} />
                  <Route path="/cards/:cardSlug" element={<AuthenticationGuard component={CardViewer} />} />
                  <Route path="/email-verified" element={<EmailVerifiedPage />} />
                  <Route path="/try" element={<TryStory />} />
                  <Route path="/try/module" element={<TryModule />} />
                  {/* The Money Ladder, E-Summit game: full window, no sign-in */}
                  <Route path="/play" element={<MoneyLadder />} />
                  {/* Sample week of the planned college course: full window, no sign-in, noindex */}
                  <Route path="/sample/personal-finance/week-6/*" element={<CollegeWeek6 />} />
                  {/* A WinterArc day: full window like /cards; signed-in members only (WinterArcGate) */}
                  <Route path="/winterarc/day/:day" element={<WinterArcDay />} />
                  {/* Admin preview of a new-course module page: full window, like /cards (no site navbar) */}
                  <Route path="/admin/courses/:courseId/modules/:moduleId/preview" element={<AdminGuard><ModulePagePreview /></AdminGuard>} />
                  <Route path="/personal-lens" element={<Navigate to="/articles" replace />} />
                  <Route path="/lens" element={<Navigate to="/articles" replace />} />
                  <Route path="/" element={<MainLayout />}>
                    <Route index element={<Hero />} />
                    <Route path="articles" element={<ArticlesPage />} />
                    <Route path="articles/:slug" element={<SingleArticlePage />} />
                    <Route path="tags/:tag" element={<TagArticlesPage />} />
                    <Route path="tags/:tag/:slug" element={<TagArticlesPage />} />
                    <Route path="courses" element={<Courses />} />
                    <Route path="contact" element={<ContactPage />} />
                    <Route path="feedback" element={<FeedbackPage />} />

                    <Route path="about" element={<AboutPage />} />
                    <Route path="winterarc" element={<WinterArcLanding />} />
                    <Route path="winterarc/join" element={<WinterArcJoin />} />
                    <Route path="winterarc/rules" element={<WinterArcRules />} />
                    <Route path="winterarc/challenge" element={<WinterArcHub />} />
                    <Route path="winterarc/leaderboard" element={<WinterArcLeaderboard />} />
                    <Route path="winterarc/rewards" element={<WinterArcRewards />} />
                    <Route path="fincoins" element={<FinCoinsStore />} />
                    <Route path="rewards" element={<AuthenticationGuard component={RewardsPage} />} />
                    <Route path="profile" element={<AuthenticationGuard component={ProfilePage} />} />

                  <Route path="help" element={<StaticPage />} />
                  <Route path="privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="termsofservice" element={<TermsOfService />} />

                  <Route path="authors/:slug" element={<AuthorPage />} />
                  <Route path="authors/:slug/:articleSlug" element={<AuthorPage />} />

                  {/* Admin: one layout (sidebar) around every admin page; AdminGuard once */}
                  <Route path="admin" element={<AdminGuard allowOutreach><AdminLayout /></AdminGuard>}>
                    <Route path="cards/add" element={<AddCardForm />} />
                    <Route path="courses/add" element={<AddCourseForm />} />
                    <Route path="courses" element={<AdminCourseList />} />
                    <Route path="courses/:courseId/modules" element={<AdminModuleList />} />
                    <Route path="courses/:courseId/modules/add" element={<AddModuleForm />} />
                    <Route path="courses/:courseId/modules/:moduleId/cards" element={<AdminModuleCards />} />
                    <Route path="courses/:courseId/modules/:moduleId/cards/:cardId/edit" element={<EditCardForm />} />
                    <Route path="sources" element={<AdminSources />} />
                    <Route path="authors" element={<AdminAuthors />} />
                    <Route path="winterarc" element={<AdminWinterArc />} />
                    <Route path="winterarc/metrics" element={<AdminWinterArcMetrics />} />
                    <Route path="winterarc/referrals" element={<AdminWinterArcReferrals />} />
                    <Route path="winterarc/people" element={<AdminWinterArcPeople />} />
                    <Route path="winterarc/calls" element={<AdminWinterArcCalls />} />
                    <Route path="winterarc/rewards" element={<AdminWinterArcRewards />} />
                    <Route path="winterarc/certificates" element={<AdminWinterArcCertificates />} />
                    <Route path="winterarc/coins" element={<AdminWinterArcCoins />} />
                    <Route path="certificate-preview" element={<CertificatePreviewPage />} />
                    <Route index element={<AdminDashboard />} />
                    <Route path="articles" element={<AdminArticleList />} />
                    <Route path="articles/add" element={<AdminArticleForm />} />
                    <Route path="newsletters" element={<AdminNewsletter />} />
                    <Route path="inbox" element={<AdminInbox />} />
                    <Route path="funnel" element={<AdminCourseFunnel />} />
                    <Route path="funnel/:courseId" element={<AdminCourseFunnel />} />
                  </Route>
                  <Route path="dashboard" element={<AuthenticationGuard component={Dashboard} />} />
                  <Route path="courses/:courseSlug" element={<CourseOverview />} />
                  <Route path="certificate/:code" element={<VerifyCertificatePage />} />
                  <Route path="notifications" element={<AuthenticationGuard component={NotificationsPage} />} />
                  <Route path="leaderboard" element={<AuthenticationGuard component={Leaderboard} />} />

                  {/* Catch-all route renders a branded 404 page for unknown/hidden paths */}
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
            </UserProfileProvider>
          </ApiTokenProvider>
      </Auth0ProviderWithNavigate>

    </BrowserRouter>
  );
}

export default App;