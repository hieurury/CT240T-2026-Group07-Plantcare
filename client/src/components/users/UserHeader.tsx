import { Link } from "react-router-dom";
import UserNavbar from "./UserNavbar";
import { useAuth } from "../../store";
import { Leaf, LogIn, LogOut, User as UserIcon } from "lucide-react";

export default function UserHeader() {
  const { user, isAuthenticated, logout } = useAuth();

  const nav_links = [
    {
      label: "Trang chủ",
      to: "/",
    },
    {
      label: "Vườn cây của tôi",
      to: "/my-garden",
    },
    {
      label: "Cẩm nang cây trồng",
      to: "/plant-guide",
    },
    {
      label: "Bác sĩ AI (Chẩn đoán)",
      to: "/diagnose",
    },
  ];

  return (
    <header className="user-header bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-emerald-100/80 px-4 lg:px-8 py-3 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm shadow-emerald-600/30 group-hover:scale-105 transition-transform">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold bg-gradient-to-r from-emerald-800 to-teal-700 bg-clip-text text-transparent tracking-tight">
              PlantCare
            </span>
            <span className="hidden sm:inline-block ml-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200/60">
              Vườn Số
            </span>
          </div>
        </Link>

        {/* Navigation links */}
        <UserNavbar nav_links={nav_links} />

        {/* User Auth Info & Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 sm:gap-3 bg-slate-50 border border-slate-200/80 rounded-xl px-2.5 py-1.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs uppercase">
                {user.fullName ? user.fullName.charAt(0) : <UserIcon className="w-4 h-4" />}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-800 leading-tight">
                  {user.fullName || user.email}
                </span>
                <span className="text-[10px] text-slate-400 capitalize">
                  {user.role === 'ROLE_ADMIN' ? 'Quản trị viên' : 'Thành viên'}
                </span>
              </div>
              {user.role === 'ROLE_ADMIN' && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                >
                  Bảng quản trị
                </Link>
              )}
              <button
                onClick={logout}
                title="Đăng xuất"
                className="ml-1 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/sign-in"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-50/80 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                to="/sign-up"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-lg shadow-sm shadow-emerald-600/20 transition-all"
              >
                <span>Đăng ký</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
