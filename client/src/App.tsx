import "./App.css";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import PageUser from "./layouts/PageUser";
import UserMainContent from "./components/users/UserMainContent";
import MyGarden from "./pages/garden";
import Auth from "./pages/Auth";
import PlantGuide from "./pages/PlantGuide";
import PlantGuideDetail from "./pages/PlantGuideDetail";
import PlantHealth from "./pages/PlantHealth";
import ProfilePage from "./pages/Profile";
import ProtectedRoute from "./components/auth/ProtectedRoute";

function DiagnoseRedirect() {
  const location = useLocation();
  const search = location.search ? location.search.replace(/^\?/, '&') : '';
  return <Navigate to={`/my-garden?tab=ai-diagnosis${search}`} replace />;
}

// AI Subsystem Layouts & Pages (Trần Tường Vy - Backend & Huấn luyện AI)
import AdminLayout from "./ui/layouts/AdminLayout";
import TaskHubPage from "./pages/TaskHub";
import AITrainingPage from "./pages/Admin/AITraining";
import AIDiagnosisResultsPage from "./pages/Admin/AIDiagnosisResults";
import AdminDashboardPage from "./pages/Admin/Dashboard";
import AdminPlantCategoryPage from "./pages/Admin/PlantCategory";
import AdminUserAccountPage from "./pages/Admin/UserAccount";

function App() {
  return (
    <div className="app">
      <Routes>
        {/* Main User Site (Cẩm nang cây trồng, Trang chủ, Vườn cây của tôi) */}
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
          {/* AI diagnosis & re-evaluation live inside MyGarden tab */}
          <Route path="diagnose" element={<DiagnoseRedirect />} />
          <Route path="re-evaluation" element={<Navigate to="/my-garden?tab=ai-diagnosis&view=re-evaluation" replace />} />
          <Route path="profile" element={<ProfilePage />} />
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

          {/* PLANT CATEGORY */}
          <Route path="plant-categories" element={<AdminPlantCategoryPage />} />

          {/* TAI KHOAN NGUOI DUNG */}
          <Route path="users" element={<AdminUserAccountPage />} />
        </Route>

        {/* SIGN IN / SIGN UP */}
        <Route path="/sign-in" element={<Auth key="signin" defaultTab="signin" />} />
        <Route path="/sign-up" element={<Auth key="signup" defaultTab="signup" />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
