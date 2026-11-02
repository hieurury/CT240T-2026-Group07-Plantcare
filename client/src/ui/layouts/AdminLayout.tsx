import { Outlet, NavLink, useLocation, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Sprout,
  Cpu,
  FileCheck2,
  LogOut,
} from "lucide-react";
import AdminHeader from "../../pages/Admin/header/AdminHeader";
import { useState } from "react";

export default function AdminLayout() {
  const location = useLocation();

  const [isActive, setIsActive] = useState(
    location.pathname.includes("/admin"),
  );

  const getBreadcrumbTitle = () => {
    if (location.pathname.includes("/admin/ai-training"))
      return "Huấn luyện AI";
    if (location.pathname.includes("/admin/ai-diagnoses"))
      return "Kết quả chẩn đoán";
    if (location.pathname.includes("/admin/dashboard"))
      return "Dashboard tổng quan";
    if (location.pathname.includes("/admin/plant-categories"))
      return "Danh mục cây trồng";
    return "Bảng quản trị";
  };

  // NAVIGATION LINKS cho Muc Quan Ly
  const NAV_LINKS_MANAGE = [
    {
      label: "Tài khoản người dùng",
      to: "/admin/users",
      icon: <Users className="w-4 h-4 text-slate-600" />,
      isActive:
        location.pathname.includes("/admin/users") ||
        location.pathname.includes("/admin/user-detail"),
    },
    {
      label: "Danh mục cây trồng",
      to: "/admin/plant-categories",
      icon: <Sprout className="w-4 h-4 text-green-500" />,
      isActive: location.pathname.includes("/admin/plant-categories"),
    },
    {
      label: "Huấn luyện AI",
      to: "/admin/ai-training",
      icon: <Cpu className="w-4 h-4 text-emerald-600" />,
      isActive: location.pathname.includes("/admin/ai-training"),
    },
    {
      label: "Kết quả chẩn đoán",
      to: "/admin/ai-diagnoses",
      icon: <FileCheck2 className="w-4 h-4 text-amber-500" />,
      isActive: location.pathname.includes("/admin/ai-diagnoses"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-slate-800 flex font-sans antialiased">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 fixed inset-y-0 left-0 z-30 shadow-xs">
        <div>
          {/* Brand header */}
          <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm shadow-emerald-200">
              <Sprout className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="font-bold text-lg text-slate-900 tracking-tight leading-tight">
                PlantCare
              </div>
              <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                BẢNG QUẢN TRỊ
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="px-4 py-5 space-y-6 overflow-y-auto">
            {/* TỔNG QUAN */}
            <div>
              <div className="px-3 mb-2 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                TỔNG QUAN
              </div>
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800 font-semibold shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`
                }
              >
                <LayoutDashboard className="w-4 h-4 text-slate-500" />
                <span>Dashboard tổng quan</span>
              </NavLink>
            </div>

            {/* QUẢN LÝ */}
            <div>
              <div className="px-3 mb-2 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                QUẢN LÝ
              </div>
              <div className="space-y-1">
                {NAV_LINKS_MANAGE.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsActive(!isActive)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? "bg-emerald-50 text-emerald-800 font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                      }`
                    }
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* HỆ THỐNG */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            HỆ THỐNG
          </div>
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Trở về Hub chính</span>
          </Link>
        </div>

        {/* Bottom AI Model Status Card */}
        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50/90 rounded-2xl p-3.5 border border-slate-200/70">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <div className="text-xs font-semibold text-slate-900">
                Mô hình AI đang dùng
              </div>
            </div>
            <div className="text-xs text-slate-600 leading-relaxed mb-2.5">
              <span className="font-semibold text-slate-800">
                PlantNet-VN v2.3
              </span>{" "}
              · độ chính xác{" "}
              <span className="font-semibold text-emerald-600">94,6%</span> trên
              tập kiểm thử (12.480 ảnh).
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: "94.6%" }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 pl-64 flex flex-col min-w-0">
        <AdminHeader getBreadcrumbTitle={getBreadcrumbTitle} />
        {/* CONTENT VIEW */}
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
