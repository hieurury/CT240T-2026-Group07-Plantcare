import { useState } from "react";

import "./App.css";
import { Route, Routes } from "react-router-dom";
import PageAdmin from "./layouts/PageAdmin";
import PageUser from "./layouts/PageUser";
import UserMainContent from "./components/users/UserMainContent";
import AdminMainContent from "./components/admin/AdminMainContent";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import PlantGuide from "./pages/PlantGuide";
import PlantGuideDetail from "./pages/PlantGuideDetail";

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<PageUser />}>
          <Route index element={<UserMainContent />} />
          <Route path="plant-guide" element={<PlantGuide />} />
          <Route path="plant-guide/:id" element={<PlantGuideDetail />} />
        </Route>
        <Route path="/admin" element={<PageAdmin />}>
          <Route index element={<AdminMainContent />} />
        </Route>

        {/* SIGN IN */}
        <Route path="/sign-in" element={<SignIn />} />
        {/* SIGN UP */}
        <Route path="/sign-up" element={<SignUp />} />
      </Routes>
    </div>
  );
}

export default App;
