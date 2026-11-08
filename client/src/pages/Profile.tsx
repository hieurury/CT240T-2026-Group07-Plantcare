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
          {statsError && <div role="alert" className="mb-4 text-amber-800">Không tải được thống kê: {statsError} <button type="button" onClick={() => { setStatsError(''); setRetry(value => value + 1); }}>Thử lại</button></div>}
          {loading ? (
            <div role="status" className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
              <Loader2 aria-hidden="true" className="w-8 h-8 animate-spin text-primary-600" />
              <p className="text-xs text-ink-muted">{activeTab === 'profile' ? 'Đang tải dữ liệu hồ sơ...' : 'Đang tải lịch sử chẩn đoán AI...'}</p>
            </div>
          ) : error ? <div role="alert"><p>{error}</p><button onClick={() => { setLoading(true); setError(''); setRetry(value => value + 1); }}>Thử lại</button></div> : activeTab === 'profile' ? (
            <ProfileInfoTab
              user={user}
              onUpdateUser={saveProfile}
              stats={stats}
              onNavigateToAiHistory={() => handleTabChange('ai-history')}
            />
          ) : (
            <AIDiagnosisHistoryTab />
          )}
        </main>
      </div>
    </div>
  );
}

export { Profile as ProfilePage };
