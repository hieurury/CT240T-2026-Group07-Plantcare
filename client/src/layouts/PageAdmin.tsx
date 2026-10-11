import AdminFooter from "../components/admin/AdminFooter";
import AdminHeader from "../components/admin/AdminHeader";
import AdminMainContent from "../components/admin/AdminMainContent";

export default function PageAdmin() {
  return (
    <div className="page-admin grid grid-rows-[auto_1fr_auto] min-h-screen">
      {/* ADMIN LAYOUT */}

      {/* ADMIN HEADER */}
      <AdminHeader />
      {/* ADMIN CONTENT */}
      <AdminMainContent />
      {/* ADMIN FOOTER */}
      <AdminFooter />
    </div>
  );
}
