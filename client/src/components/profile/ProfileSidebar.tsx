import React from 'react';
import { Contact, Stethoscope, LogOut } from 'lucide-react';

export type ProfileTabType = 'profile' | 'ai-history';

interface ProfileSidebarProps {
  activeTab: ProfileTabType;
  onTabChange: (tab: ProfileTabType) => void;
  aiDiagnosisCount?: number;
  onLogout: () => void;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ activeTab, onTabChange, aiDiagnosisCount, onLogout, }) => {
  return (
    <aside className="w-full lg:w-72 shrink-0">
      <div className="bg-white rounded-[8px] shadow-xs border border-emerald-100/70 p-3 sm:p-4 sticky top-20">
        <h2 className="text-sm font-bold text-[#064e3b] px-3 py-2">
          Cài đặt & Tài khoản
        </h2>

        <nav className="flex flex-col gap-1.5 mt-2">
          {/* Tab 1: Hồ sơ cá nhân */}
          <button
            type="button"
            onClick={() => onTabChange('profile')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-sm transition-all text-left cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#d8f3e2] text-[#064e3b] font-semibold shadow-xs'
                : 'text-slate-600 hover:bg-[#edfbf1] hover:text-[#064e3b] font-medium'
            }`}
          >
            <Contact className={`w-4 h-4 shrink-0 ${activeTab === 'profile' ? 'text-[#064e3b]' : 'text-slate-500'}`} />
            <span>Hồ sơ cá nhân</span>
          </button>

          {/* Tab 2: Lịch sử chẩn đoán AI */}
          <button
            type="button"
            onClick={() => onTabChange('ai-history')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[8px] text-sm transition-all text-left cursor-pointer ${
              activeTab === 'ai-history'
                ? 'bg-[#d8f3e2] text-[#064e3b] font-semibold shadow-xs'
                : 'text-slate-600 hover:bg-[#edfbf1] hover:text-[#064e3b] font-medium'
            }`}
          >
            <div className="flex items-center gap-3">
              <Stethoscope className={`w-4 h-4 shrink-0 ${activeTab === 'ai-history' ? 'text-[#064e3b]' : 'text-slate-500'}`} />
              <span>Lịch sử chẩn đoán AI</span>
            </div>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full border transition-colors ${
                activeTab === 'ai-history'
                  ? 'bg-white text-[#064e3b] border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {aiDiagnosisCount ?? '—'}
            </span>
          </button>
        </nav>

        <div className="my-2 border-t border-slate-100" />

        {/* Đăng xuất */}
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50/80 hover:text-rose-600 transition-colors cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-500" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
