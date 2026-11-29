import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import PublicLayout from '../layouts/PublicLayout';
import StudentLayout from '../layouts/StudentLayout';
import AdminLayout from '../layouts/AdminLayout';
import MentorLayout from '../layouts/MentorLayout';

// Phase 1: Public / Start & Sign-up (Pages 1–6)
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/public/LoginPage';
import OnboardingPage from '../pages/public/OnboardingPage';
import PricingPage from '../pages/public/PricingPage';
import CheckoutPage from '../pages/public/CheckoutPage';
import ChooseExamPage from '../pages/public/ChooseExamPage';

// Phase 2: Practice (Pages 7–17)
import DashboardPage from '../pages/student/DashboardPage';
import CreateTestPage from '../pages/student/CreateTestPage';
import SubtopicsPage from '../pages/student/SubtopicsPage';
import ExamScreenPage from '../pages/student/ExamScreenPage';
import TestHistoryPage from '../pages/student/TestHistoryPage';
import WeakTopicsPage from '../pages/student/WeakTopicsPage';
import PyqsPage from '../pages/student/PyqsPage';
import SavedQuestionsPage from '../pages/student/SavedQuestionsPage';
import PerformancePage from '../pages/student/PerformancePage';
import RecommendationsPage from '../pages/student/RecommendationsPage';
import LeaderboardPage from '../pages/student/LeaderboardPage';

// Phase 3: Test Series (Pages 18–19)
import TestSeriesPage from '../pages/student/TestSeriesPage';
import SeriesResultPage from '../pages/student/SeriesResultPage';

// Phase 4: Mentorship (Pages 20–24)
import MentorshipPage from '../pages/mentorship/MentorshipPage';
import MentorBookingPage from '../pages/mentorship/MentorBookingPage';
import RequestStatusPage from '../pages/mentorship/RequestStatusPage';
import MentorshipPaymentPage from '../pages/mentorship/MentorshipPaymentPage';
import MentorDashboardPage from '../pages/mentor/MentorDashboardPage';

// Phase 5: Account & Community (Pages 25–30)
import ProfilePage from '../pages/student/ProfilePage';
import SettingsPage from '../pages/student/SettingsPage';
import NotificationsPage from '../pages/student/NotificationsPage';
import BlogsPage from '../pages/student/BlogsPage';
import ReferralCoupons from '../pages/student/Referral&Coupons';
import CampusAmbassadorPage from '../pages/student/CampusAmbassadorPage';

// Phase 6: Exam Board & Practice Sets (Pages 31–32)
import PracticeSetsPage from '../pages/student/PracticeSetsPage';
import ExamInstructionsPage from '../pages/student/ExamInstructionsPage';

// Phase 7: Admin Panel (Pages 33–43)
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminQuestionsPage from '../pages/admin/AdminQuestionsPage';
import AdminUploadPage from '../pages/admin/AdminUploadPage';
import AdminPracticeSetsPage from '../pages/admin/AdminPracticeSetsPage';
import AdminTestSeriesPage from '../pages/admin/AdminTestSeriesPage';
import AdminBlogsPage from '../pages/admin/AdminBlogsPage';
import AdminStudentsPage from '../pages/admin/AdminStudentsPage';
import AdminMentorsPage from '../pages/admin/AdminMentorsPage';
import AdminPayoutsPage from '../pages/admin/AdminPayoutsPage';
import AdminSupportPage from '../pages/admin/AdminSupportPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

// Phase 8: Help, Legal & Error Pages (Pages 44–48)
import HelpFaqPage from '../pages/support/HelpFaqPage';
import ContactPage from '../pages/support/ContactPage';
import LegalPage from '../pages/support/LegalPage';
import NotFoundPage from '../pages/support/NotFoundPage';
import StatesReferencePage from '../pages/support/StatesReferencePage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Area (No Authenticated Sidebar) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/choose-exam" element={<ChooseExamPage />} />
        <Route path="/help" element={<HelpFaqPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/legal" element={<LegalPage />} />
        <Route path="/states" element={<StatesReferencePage />} />
        <Route path="/404" element={<NotFoundPage />} />
      </Route>

      {/* Full-Screen Exam Screen (Page 10 — No Sidebar) */}
      <Route path="/exam" element={<ExamScreenPage />} />
      <Route path="/exam/:mode/:id" element={<ExamScreenPage />} />

      {/* Student Application Area (With Left Sidebar + Mobile Bottom Nav) */}
      <Route element={<StudentLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/create-test" element={<CreateTestPage />} />
        <Route path="/subtopics" element={<SubtopicsPage />} />
        <Route path="/test-history" element={<TestHistoryPage />} />
        <Route path="/weak-topics" element={<WeakTopicsPage />} />
        <Route path="/pyqs" element={<PyqsPage />} />
        <Route path="/saved-questions" element={<SavedQuestionsPage />} />
        <Route path="/performance" element={<PerformancePage />} />
        <Route path="/recommendations" element={<RecommendationsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/test-series" element={<TestSeriesPage />} />
        <Route path="/series-result" element={<SeriesResultPage />} />
        <Route path="/series-result/:resultId" element={<SeriesResultPage />} />
        <Route path="/mentorship" element={<MentorshipPage />} />
        <Route path="/mentor-booking" element={<MentorBookingPage />} />
        <Route path="/mentor-booking/:mentorId" element={<MentorBookingPage />} />
        <Route path="/request-status" element={<RequestStatusPage />} />
        <Route path="/mentorship-payment" element={<MentorshipPaymentPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/referral-coupons" element={<ReferralCoupons />} />
        {/* Old Refer & Earn link now lives inside Referral & Coupons */}
        <Route path="/refer-earn" element={<Navigate to="/referral-coupons" replace />} />
        <Route path="/campus-ambassador" element={<CampusAmbassadorPage />} />
        <Route path="/practice-sets" element={<PracticeSetsPage />} />
        <Route path="/exam-instructions" element={<ExamInstructionsPage />} />
      </Route>

      {/* Mentor Application Area (Dedicated Mentor Sidebar) */}
      <Route element={<MentorLayout />}>
        <Route path="/mentor/dashboard" element={<MentorDashboardPage />} />
      </Route>

      {/* Admin Application Area (Dedicated Admin Sidebar) */}
      <Route element={<AdminLayout />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/questions" element={<AdminQuestionsPage />} />
        <Route path="/admin/upload" element={<AdminUploadPage />} />
        <Route path="/admin/practice-sets" element={<AdminPracticeSetsPage />} />
        <Route path="/admin/test-series" element={<AdminTestSeriesPage />} />
        <Route path="/admin/blogs" element={<AdminBlogsPage />} />
        <Route path="/admin/students" element={<AdminStudentsPage />} />
        <Route path="/admin/mentors" element={<AdminMentorsPage />} />
        <Route path="/admin/payouts" element={<AdminPayoutsPage />} />
        <Route path="/admin/support" element={<AdminSupportPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Catch-all 404 */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
