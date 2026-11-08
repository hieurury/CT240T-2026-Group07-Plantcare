import { Outlet } from "react-router-dom";
import AdminHeader from "../pages/Admin/header/AdminHeader";

export default function PageAdmin() {
  return (
    <div className="page-admin grid grid-rows-[auto_1fr] min-h-screen">
      <AdminHeader getBreadcrumbTitle={() => "Quản trị"} />
      <Outlet />
    </div>
  );
}
