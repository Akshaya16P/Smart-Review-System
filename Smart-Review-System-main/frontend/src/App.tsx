import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { STAGE_NAMES } from "@/constants";

// Public
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import { useEffect } from "react";
import { useAuthStore } from "./stores/auth-store";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBatches from "./pages/admin/AdminBatches";
import AdminFaculty from "./pages/admin/AdminFaculty";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminGenerateTeams from "./pages/admin/AdminGenerateTeams";
import AdminAssignGuides from "./pages/admin/AdminAssignGuides";
import AdminPanelAssignment from "./pages/admin/AdminPanelAssignment";
import AdminMonitorReviews from "./pages/admin/AdminMonitorReviews";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminReports from "./pages/admin/AdminReports";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminArchive from "./pages/admin/AdminArchive";
import AdminAuditLogs from "./pages/admin/AdminAuditLogs";
import TeamReviewDetail from "./pages/admin/TeamReviewDetail";
import HODApprovals from "./pages/admin/HODApprovals";
import HODApprovalDetail from "./pages/admin/HODApprovalDetail";
import HODDashboard from "./pages/admin/HODDashboard";
import HODReports from "./pages/admin/HODReports";

// Guide
import GuideDashboard from "./pages/guide/GuideDashboard";
import GuideTeamDetail from "./pages/guide/GuideTeamDetail";
import GuideReviewForm from "./pages/guide/GuideReviewForm";
import GuideComments from "./pages/guide/GuideComments";
import GuideSchedule from "./pages/guide/GuideSchedule";
import GuideMyTeams from "./pages/guide/GuideMyTeams";
import GuideEvaluations from "./pages/guide/GuideEvaluations";
import GuideMessages from "./pages/guide/GuideMessages";

// Student
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentSubmitProposal from "./pages/student/StudentSubmitProposal";
import StudentSubmitAbstract from "./pages/student/StudentSubmitAbstract";
import StudentSubmitPPT from "./pages/student/StudentSubmitPPT";
import StudentImplementation from "./pages/student/StudentImplementation";
import StudentRequirements from "./pages/student/StudentRequirements";
import StudentFeedback from "./pages/student/StudentFeedback";
import StageFeedbackDetail from "./pages/student/StageFeedbackDetail";
import StudentProfile from "./pages/student/StudentProfile";
import StudentTeamProfile from "./pages/student/StudentTeamProfile";
import StudentDocumentation from "./pages/student/StudentDocumentation";
import StudentSchedule from "./pages/student/StudentSchedule";
import StudentMessages from "./pages/student/StudentMessages";
import StudentSimilarity from "./pages/student/StudentSimilarity";

// Panel
import PanelDashboard from "./pages/panel/PanelDashboard";
import PanelGuideReport from "./pages/panel/PanelGuideReport";
import PanelEvaluate from "./pages/panel/PanelEvaluate";
import EvaluationSuccess from "./pages/panel/EvaluationSuccess";

// Shared
import { GuideNotifications, PanelNotifications, StudentNotificationsPage } from "./pages/shared/NotificationsPage";
import ProjectReportPage from "./pages/ProjectReportPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          {/* PUBLIC */}
          <Route path="/" element={<PublicEntry><LoginPage /></PublicEntry>} />
          <Route path="/login" element={<PublicEntry><LoginPage /></PublicEntry>} />

          {/* ADMIN */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/batches" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminBatches /></ProtectedRoute>} />
          <Route path="/admin/faculty" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminFaculty /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminStudents /></ProtectedRoute>} />
          <Route path="/admin/generate-teams" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminGenerateTeams /></ProtectedRoute>} />
          <Route path="/admin/assign-guides" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminAssignGuides /></ProtectedRoute>} />
          <Route path="/admin/panel-assignment" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminPanelAssignment /></ProtectedRoute>} />
          <Route path="/admin/monitor-reviews" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminMonitorReviews /></ProtectedRoute>} />
          <Route path="/admin/monitor-reviews/:teamId" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><TeamReviewDetail /></ProtectedRoute>} />
          <Route path="/admin/notifications" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminNotifications /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminAnalytics /></ProtectedRoute>} />
          <Route path="/admin/archive" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminArchive /></ProtectedRoute>} />
          <Route path="/admin/audit" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminAuditLogs /></ProtectedRoute>} />
          <Route path="/admin/approvals" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><HODApprovals /></ProtectedRoute>} />
          <Route path="/admin/approvals/:reviewId" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><HODApprovalDetail /></ProtectedRoute>} />

          {/* GUIDE / MENTOR */}
          <Route path="/guide/dashboard" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideDashboard /></ProtectedRoute>} />
          <Route path="/mentor/dashboard" element={<ProtectedRoute allowedRoles={['GUIDE', 'MENTOR']}><GuideDashboard /></ProtectedRoute>} />
          <Route path="/guide/teams" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideMyTeams /></ProtectedRoute>} />
          <Route path="/mentor/my-teams" element={<ProtectedRoute allowedRoles={['GUIDE', 'MENTOR']}><GuideMyTeams /></ProtectedRoute>} />
          <Route path="/guide/evaluations" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideEvaluations /></ProtectedRoute>} />
          <Route path="/mentor/evaluations" element={<ProtectedRoute allowedRoles={['GUIDE', 'MENTOR']}><GuideEvaluations /></ProtectedRoute>} />
          <Route path="/guide/teams/:teamId" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideTeamDetail /></ProtectedRoute>} />
          <Route path="/guide/teams/:teamId/review" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideReviewForm /></ProtectedRoute>} />
          <Route path="/guide/teams/:teamId/review/:stage" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideReviewForm /></ProtectedRoute>} />
          <Route path="/guide/teams/:teamId/comments" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR', 'LEADER', 'TEAM_MEMBER']}><GuideComments /></ProtectedRoute>} />
          <Route path="/guide/schedule" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideSchedule /></ProtectedRoute>} />
          <Route path="/mentor/schedule" element={<ProtectedRoute allowedRoles={['GUIDE', 'MENTOR']}><GuideSchedule /></ProtectedRoute>} />
          <Route path="/guide/messages" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR', 'LEADER', 'TEAM_MEMBER']}><GuideMessages /></ProtectedRoute>} />
          <Route path="/mentor/messages" element={<ProtectedRoute allowedRoles={['GUIDE', 'MENTOR']}><GuideMessages /></ProtectedRoute>} />
          <Route path="/guide/notifications" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR']}><GuideNotifications /></ProtectedRoute>} />

          {/* STUDENT */}
          <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/team" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentTeamProfile /></ProtectedRoute>} />
          <Route path="/student/documentation" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentDocumentation /></ProtectedRoute>} />
          <Route path="/student/schedule" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentSchedule /></ProtectedRoute>} />
          <Route path="/student/messages" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentMessages /></ProtectedRoute>} />
          <Route path="/student/proposal" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentSubmitProposal /></ProtectedRoute>} />
          <Route path="/student/abstract" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentSubmitAbstract /></ProtectedRoute>} />
          <Route path="/student/ppt" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentSubmitPPT /></ProtectedRoute>} />
          <Route path="/student/implementation" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentImplementation /></ProtectedRoute>} />
          <Route path="/student/requirements" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentRequirements /></ProtectedRoute>} />
          <Route path="/student/similarity" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentSimilarity /></ProtectedRoute>} />
          <Route path="/student/feedback" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentFeedback /></ProtectedRoute>} />
          <Route path="/student/feedback/:stage" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StageFeedbackDetail /></ProtectedRoute>} />
          <Route path="/student/notifications" element={<ProtectedRoute allowedRoles={['LEADER', 'TEAM_MEMBER']}><StudentNotificationsPage /></ProtectedRoute>} />

          {/* PANEL */}
          <Route path="/panel/dashboard" element={<ProtectedRoute allowedRoles={['PANEL', 'GUIDE', 'MENTOR']}><PanelDashboard /></ProtectedRoute>} />
          <Route path="/panel/teams/:teamId/report" element={<ProtectedRoute allowedRoles={['PANEL', 'GUIDE', 'MENTOR']}><PanelGuideReport /></ProtectedRoute>} />
          <Route path="/panel/teams/:teamId/evaluate" element={<ProtectedRoute allowedRoles={['PANEL', 'GUIDE', 'MENTOR']}><PanelEvaluate /></ProtectedRoute>} />
          <Route path="/panel/teams/:teamId/evaluate/success" element={<ProtectedRoute allowedRoles={['PANEL', 'GUIDE', 'MENTOR']}><EvaluationSuccess /></ProtectedRoute>} />
          <Route path="/panel/notifications" element={<ProtectedRoute allowedRoles={['PANEL', 'GUIDE', 'MENTOR']}><PanelNotifications /></ProtectedRoute>} />
          <Route path="/reports/:projectId" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'GUIDE', 'MENTOR', 'LEADER', 'TEAM_MEMBER']}><ProjectReportPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

function PublicEntry({ children }: { children: JSX.Element }) {
  const { isAuthenticated, user } = useAuthStore();
  if (isAuthenticated && user) {
    const mapping: Record<string, string> = {
      SUPER_ADMIN: '/admin/dashboard',
      ADMIN: '/admin/dashboard',
      LEADER: '/student/dashboard',
      GUIDE: '/guide/dashboard',
      MENTOR: '/guide/dashboard',
      TEAM_MEMBER: '/student/dashboard',
      PANEL: '/panel/dashboard',
    };
    return <Navigate to={mapping[user.role] || '/'} replace />;
  }
  return children;
}
