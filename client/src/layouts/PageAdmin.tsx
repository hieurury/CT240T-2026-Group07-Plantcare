import { Outlet } from "react-router-dom";

export default function PageAdmin() {
  return (
    <div className="page-admin min-h-screen">
      <Outlet />
    </div>
  );
}

