import "./App.css";
import { Route, Routes, Navigate } from "react-router-dom";
import PageUser from "./layouts/PageUser";
import UserMainContent from "./components/users/UserMainContent";
import AdminMainContent from "./components/admin/AdminMainContent";
import MyGarden from "./pages/garden";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import PlantGuide from "./pages/PlantGuide";
import PlantGuideDetail from "./pages/PlantGuideDetail";
import PlantHealth from "./pages/PlantHealth";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// AI Subsystem Layouts & Pages (Trần Tường Vy - Backend & Huấn luyện AI)
import UserLayout from "./ui/layouts/UserLayout";
import AdminLayout from "./ui/layouts/AdminLayout";
import TaskHubPage from "./pages/TaskHub";
import AIDiagnosisPage from "./pages/User/AIDiagnosis";
import ReEvaluationPage from "./pages/User/ReEvaluation";
import AITrainingPage from "./pages/Admin/AITraining";
import AIDiagnosisResultsPage from "./pages/Admin/AIDiagnosisResults";
import AdminDashboardPage from "./pages/Admin/Dashboard";

function App() {
  return (
    <div className="app">
      <Routes>
        {/* Main User Site (Cẩm nang cây trồng, Trang chủ) */}
        <Route path="/" element={<PageUser />}>
          <Route index element={<UserMainContent />} />
          <Route
            path="my-garden"
            element={
              <ProtectedRoute>
                <MyGarden />
              </ProtectedRoute>
            }
          />
          <Route
            path="my_garden"
            element={<Navigate to="/my-garden" replace />}
          />
          <Route path="plant-guide" element={<PlantGuide />} />
          <Route path="plant-guide/:id" element={<PlantGuideDetail />} />
          <Route path="plant-health" element={<PlantHealth />} />
        </Route>

        {/* User AI Diagnosis & Re-evaluation Pages (2.1.6 & 2.1.7.3) */}
        <Route
          element={
            <ProtectedRoute>
              <UserLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/diagnose" element={<AIDiagnosisPage />} />
          <Route path="/re-evaluation" element={<ReEvaluationPage />} />
        </Route>

        {/* Hub trình diễn 6 nhiệm vụ AI của Trần Tường Vy */}
        <Route path="/task-hub" element={<TaskHubPage />} />
        <Route path="/ai-showcase" element={<TaskHubPage />} />

        {/* Admin AI Section (3.4 Huấn luyện mô hình & 3.5 Kết quả chẩn đoán) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="ai-training" element={<AITrainingPage />} />
          <Route path="ai-diagnoses" element={<AIDiagnosisResultsPage />} />
          <Route path="content" element={<AdminMainContent />} />
        </Route>

        {/* SIGN IN / SIGN UP */}
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
