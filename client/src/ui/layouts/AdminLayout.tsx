import { Outlet, NavLink, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sprout,
  Cpu,
  FileCheck2,
  LogOut,
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';

export default function AdminLayout() {
  const location = useLocation();

  const getBreadcrumbTitle = () => {
    if (location.pathname.includes('/admin/ai-training')) return 'Huấn luyện AI';
    if (location.pathname.includes('/admin/ai-diagnoses')) return 'Kết quả chẩn đoán';
    if (location.pathname.includes('/admin/dashboard')) return 'Dashboard tổng quan';
    return 'Bảng quản trị';
  };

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
                      ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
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
                <div
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 cursor-not-allowed"
                  title="Chức năng nhóm khác"
                >
                  <Users className="w-4 h-4 text-slate-300" />
                  <span>Tài khoản người dùng</span>
                </div>

                <div
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 cursor-not-allowed"
                  title="Chức năng nhóm khác"
                >
                  <Sprout className="w-4 h-4 text-slate-300" />
                  <span>Danh mục loại cây</span>
                </div>

                {/* 3.4 Huấn luyện AI - Task Tường Vy */}
                <NavLink
                  to="/admin/ai-training"
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-xs ring-1 ring-emerald-200/60'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Cpu className="w-4 h-4 text-emerald-600" />
                    <span>Huấn luyện AI</span>
                  </div>
                  <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100/80 text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Đang chạy
                  </span>
                </NavLink>

                {/* 3.5 Kết quả chẩn đoán - Task Tường Vy */}
                <NavLink
                  to="/admin/ai-diagnoses"
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-xs ring-1 ring-emerald-200/60'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <FileCheck2 className="w-4 h-4 text-emerald-600" />
                    <span>Kết quả chẩn đoán</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700">
                    38
                  </span>
                </NavLink>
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
          </div>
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
              <span className="font-semibold text-slate-800">PlantNet-VN v2.3</span> · độ chính xác{' '}
              <span className="font-semibold text-emerald-600">94,6%</span> trên tập kiểm thử (12.480 ảnh).
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: '94.6%' }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 pl-64 flex flex-col min-w-0">
        {/* TOP BAR */}
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-20 shadow-xs">
          {/* Left: Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
            <span>Quản trị</span>
            <span>&rsaquo;</span>
            <span className="text-slate-900 font-semibold">{getBreadcrumbTitle()}</span>
          </div>

          {/* Right: Search, Notifications, User */}
          <div className="flex items-center gap-4">
            {/* Quick Switch to Task Hub */}
            <Link
              to="/task-hub"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors border border-slate-200"
              title="Về trung tâm trình diễn 6 nhiệm vụ AI"
            >
              <span>Hub 6 Task AI</span>
            </Link>

            {/* Quick Switch to User Mode */}
            <Link
              to="/diagnose"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors border border-emerald-200/80"
              title="Chuyển sang giao diện Người dùng (2.1.6 & 2.1.7.3)"
            >
              <span>Giao diện User</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            {/* Search Input */}
            <div className="relative w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm người dùng, loại cây, mã c..."
                className="w-full pl-9 pr-12 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                Ctrl K
              </span>
            </div>

            {/* Help & Noti */}
            <button className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors">
              <HelpCircle className="w-4 h-4" />
            </button>

            <button className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center relative transition-colors">
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-white" />
            </button>

            {/* User profile */}
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                HN
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-semibold text-slate-900 leading-tight">
                  Hoàng Nam
                </div>
                <div className="text-[11px] text-slate-500">
                  Quản trị viên hệ thống
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>
        </header>

        {/* CONTENT VIEW */}
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
