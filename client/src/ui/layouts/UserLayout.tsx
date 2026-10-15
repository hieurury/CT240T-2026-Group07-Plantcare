import { Outlet, NavLink, Link } from 'react-router-dom';
import {
  Sprout,
  ScanEye,
  Activity,
  ExternalLink,
} from 'lucide-react';

export default function UserLayout() {
  return (
    <div className="min-h-screen bg-[#f3f6f4] text-slate-800 flex flex-col font-sans antialiased">
      {/* USER NAVIGATION BAR */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm shadow-emerald-200 group-hover:scale-105 transition-transform">
                <Sprout className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <div className="font-bold text-lg text-slate-900 tracking-tight leading-tight flex items-center gap-2">
                  PlantCare
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Bác sĩ AI
                  </span>
                </div>
                <div className="text-[11px] font-medium text-slate-500">
                  Chăm sóc &amp; Chẩn đoán bệnh cây thông minh
                </div>
              </div>
            </Link>

            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-1">
              <NavLink
                to="/diagnose"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <ScanEye className="w-4 h-4" />
                <span>2.1.6 Chẩn đoán AI</span>
              </NavLink>

              <NavLink
                to="/re-evaluation"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <Activity className="w-4 h-4" />
                <span>2.1.7.3 Thẩm định lại bằng AI</span>
              </NavLink>
            </nav>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/task-hub"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors border border-slate-200"
            >
              <span>Hub 6 Task AI</span>
            </Link>

            <Link
              to="/admin/ai-training"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
            >
              <span>Vào trang Quản trị (Admin AI)</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            </Link>

            {/* User profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs flex items-center justify-center">
                TV
              </div>
              <div className="hidden sm:block text-left text-xs">
                <div className="font-semibold text-slate-900">Trần Tường Vy</div>
                <div className="text-[11px] text-slate-500">Kỹ sư Backend AI</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* BODY CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            PlantCare Platform &bull; Học phần CT240 Nguyên lý xây dựng phần mềm (HK1 2026-2027)
          </div>
          <div className="flex items-center gap-4 text-slate-400 font-medium">
            <span>Thành viên: Trần Tường Vy (B2303858)</span>
            <span>&bull;</span>
            <span>Chuyên trách: Backend AI &amp; Huấn luyện mô hình</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
