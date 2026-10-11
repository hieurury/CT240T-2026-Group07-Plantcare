import { Outlet } from "react-router-dom";
import UserFooter from "../components/users/UserFooter";
import UserHeader from "../components/users/UserHeader";

export default function PageUser() {
  return (
    <div className="page-user grid grid-rows-[auto_1fr_auto] min-h-screen">
      {/* LAYOUT USER */}
      {/* HEADER USER */}
      <UserHeader />

      {/* CONTENT USER */}
      <Outlet />

      {/* FOOTER USER */}
      <UserFooter />
    </div>
  );
}
