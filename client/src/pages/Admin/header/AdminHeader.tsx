import { Bell, ExternalLink, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Search } from "../../../components/ui/Icons";
import AdminAccount from "./AdminAccount";

interface AdminHeaderProps {
  getBreadcrumbTitle: () => string;
}

export default function AdminHeader({ getBreadcrumbTitle }: AdminHeaderProps) {
  return (
    <div className="">
      {/* TOP BAR */}
      <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-20 shadow-xs">
        {/* Left: Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
          <span>Quản trị</span>
          <span>&rsaquo;</span>
          <span className="text-slate-900 font-semibold">
            {getBreadcrumbTitle()}
          </span>
        </div>

        {/* Right: Search, Notifications, User */}
        <div className="flex items-center gap-4">
          {/* Quick Switch to Task Hub
            <Link
              to="/task-hub"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors border border-slate-200"
              title="Về trung tâm trình diễn 6 nhiệm vụ AI"
            >
              <span>Hub 6 Task AI</span>
            </Link> */}

          {/* Quick Switch to User Mode */}
          <Link
            to="/diagnose"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors border border-emerald-200/80"
            title="Chuyển sang giao diện Người dùng"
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

          {/* ADMIN ACCOUNT */}
          <AdminAccount />
        </div>
      </header>
    </div>
  );
}
