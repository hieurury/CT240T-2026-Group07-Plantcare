import { useEffect, useState } from 'react';
import { profileService, type ProfileStats } from '../services/profileService';
import { getErrorMessage } from '../services/apiClient';
import { authStore } from '../store/authStore';
import type { User } from '../types/auth';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store';
import { ProfileSidebar, type ProfileTabType } from '../components/profile/ProfileSidebar';
import { ProfileInfoTab } from '../components/profile/ProfileInfoTab';
import { AIDiagnosisHistoryTab } from '../components/profile/AIDiagnosisHistoryTab';
import { Loader2 } from 'lucide-react';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statsError, setStatsError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    profileService.getMe()
      .then(profile => {
        if (!cancelled) authStore.updateUser(profile);
      })
      .catch(error => { if (!cancelled) setError(getErrorMessage(error)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    profileService.getStats()
      .then(activity => { if (!cancelled) { setStats(activity); setStatsError(''); } })
      .catch(error => { if (!cancelled) setStatsError(getErrorMessage(error)); });
    return () => { cancelled = true; };
  }, [retry]);
  const saveProfile = async (data: Partial<User>) => {
    const saved = await profileService.update({ fullName: data.fullName ?? user?.fullName ?? '', phone: data.phone ?? user?.phone ?? '' });
    updateUser(saved);
  };

  const currentTabParam = searchParams.get('tab');
  const activeTab: ProfileTabType =
    currentTabParam === 'ai-history' ? 'ai-history' : 'profile';

  const handleTabChange = (newTab: ProfileTabType) => {
    if (newTab === 'profile') {
      searchParams.delete('tab');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ tab: newTab });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/sign-in');
  };

  return (
    <div className="bg-[#edfbf1] min-h-screen text-[#064e3b] font-['Be_Vietnam_Pro'] antialiased py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 items-start">
        {/* Cột trái: Sidebar navigation */}
        <ProfileSidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          aiDiagnosisCount={stats?.diagnoses}
          onLogout={handleLogout}
        />

        {/* Cột phải: Active tab content */}
        <main className="flex-1 min-w-0 w-full">
          {activeTab === 'ai-history' ? (
            <AIDiagnosisHistoryTab />
          ) : loading && !user ? (
            <div role="status" className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
              <Loader2 aria-hidden="true" className="w-8 h-8 animate-spin text-[#00b074]" />
              <p className="text-xs text-slate-500">Đang tải dữ liệu hồ sơ cá nhân...</p>
            </div>
          ) : error && !user ? (
            <div role="alert" className="p-6 rounded-2xl bg-white border border-rose-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                <span>Không thể kết nối với máy chủ</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Máy chủ backend (http://localhost:8081) hiện chưa phản hồi. Vui lòng đảm bảo ứng dụng backend đang chạy.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setRetry((value) => value + 1);
                }}
                className="px-4 py-2 rounded-xl bg-[#00b074] hover:bg-[#009b66] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                Thử kết nối lại
              </button>
            </div>
          ) : (
            <>
              {error && (
                <div role="alert" className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                  <span>Không thể đồng bộ dữ liệu mới nhất từ máy chủ (đang hiển thị hồ sơ đã lưu trong máy).</span>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setRetry((v) => v + 1);
                    }}
                    className="font-semibold underline ml-2 cursor-pointer"
                  >
                    Thử lại
                  </button>
                </div>
              )}
              {statsError && (
                <div role="alert" className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                  <span>Không tải được thống kê: {statsError}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setStatsError('');
                      setRetry((v) => v + 1);
                    }}
                    className="font-semibold underline ml-2 cursor-pointer"
                  >
                    Thử lại
                  </button>
                </div>
              )}
              <ProfileInfoTab
                user={user}
                onUpdateUser={saveProfile}
                stats={stats}
                onNavigateToAiHistory={() => handleTabChange('ai-history')}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export { Profile as ProfilePage };
