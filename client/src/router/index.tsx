import { createBrowserRouter, Navigate } from 'react-router-dom';

// Team Layouts & Pages (Preserved for teammates)
import MainLayout from '../ui/layouts/MainLayout';
import HomePage from '../pages/Home/index';
import WelcomePage from '../pages/Welcome/index';

// AI Subsystem Layouts (For standalone demo/testing)
import UserLayout from '../ui/layouts/UserLayout';
import AdminLayout from '../ui/layouts/AdminLayout';

// AI Subsystem Pages (Thin wrappers around components)
import TaskHubPage from '../pages/TaskHub';
import AIDiagnosisPage from '../pages/User/AIDiagnosis';
import ReEvaluationPage from '../pages/User/ReEvaluation';
import AITrainingPage from '../pages/Admin/AITraining';
import AIDiagnosisResultsPage from '../pages/Admin/AIDiagnosisResults';
import AdminDashboardPage from '../pages/Admin/Dashboard';

export const router = createBrowserRouter([
  // 1. Root Homepage & Welcome (Giữ nguyên cho bạn phụ trách Trang chủ Website)
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <WelcomePage />,
      },
      {
        path: 'home',
        element: <HomePage />,
      },
    ],
  },

  // 2. Hub trình diễn các nhiệm vụ AI của Trần Tường Vy
  {
    path: '/task-hub',
    element: <TaskHubPage />,
  },
  {
    path: '/ai-showcase',
    element: <TaskHubPage />,
  },

  // 3. User Section (2.1.6 & 2.1.7.3)
  {
    element: <UserLayout />,
    children: [
      {
        path: '/diagnose',
        element: <AIDiagnosisPage />,
      },
      {
        path: '/re-evaluation',
        element: <ReEvaluationPage />,
      },
    ],
  },

  // 4. Admin Section (3.4, 3.4.1, 3.4.2 & 3.5)
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        path: 'dashboard',
        element: <AdminDashboardPage />,
      },
      {
        path: 'ai-training',
        element: <AITrainingPage />,
      },
      {
        path: 'ai-diagnoses',
        element: <AIDiagnosisResultsPage />,
      },
    ],
  },

  // Fallback
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
