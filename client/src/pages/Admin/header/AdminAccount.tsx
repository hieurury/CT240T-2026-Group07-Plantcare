import { ChevronDown } from "../../../components/ui/Icons";
import { useAuth } from "../../../store";

export default function AdminAccount() {
  const { user } = useAuth();

  const username = user?.email.slice(0, user.email.indexOf("@")) || "HN";

  return (
    <div className="admin_account">
      {/* User profile */}
      <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
        <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
          {username.slice(0, 2).toUpperCase()}
        </div>
        <div className="hidden lg:block text-left">
          <div className="text-xs font-semibold text-slate-900 leading-tight">
            {username}
          </div>
          <div className="text-[11px] text-slate-500">
            Quản trị viên hệ thống
          </div>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </div>
    </div>
  );
}
