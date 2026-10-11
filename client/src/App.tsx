import { useState } from "react";

import "./App.css";
import { Route, Routes } from "react-router-dom";
import PageAdmin from "./layouts/PageAdmin";
import PageUser from "./layouts/PageUser";

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<PageUser />}>
          <Route index element={<PageUser />} />
        </Route>
        <Route path="/admin" element={<PageAdmin />} />

        {/* SIGN IN */}
      </Routes>
    </div>
  );
}

export default App;
