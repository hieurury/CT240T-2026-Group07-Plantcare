import { Outlet } from "react-router-dom";
import AdminFooter from "../components/admin/AdminFooter";
import AdminHeader from "../components/admin/AdminHeader";

export default function PageAdmin() {
  return (
    <div className="page-admin grid grid-rows-[auto_1fr_auto] min-h-screen">
      {/* ADMIN LAYOUT */}

      {/* ADMIN HEADER */}
      <AdminHeader />
      {/* ADMIN CONTENT */}
      <Outlet />
      {/* ADMIN FOOTER */}
      <AdminFooter />
    </div>
  );
}
