import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store';
import { ProfileSidebar, type ProfileTabType } from '../components/profile/ProfileSidebar';
import { ProfileInfoTab } from '../components/profile/ProfileInfoTab';
import { AIDiagnosisHistoryTab } from '../components/profile/AIDiagnosisHistoryTab';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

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
          aiDiagnosisCount={8}
          onLogout={handleLogout}
        />

        {/* Cột phải: Active tab content */}
        <main className="flex-1 min-w-0 w-full">
          {activeTab === 'profile' ? (
            <ProfileInfoTab
              user={user}
              onUpdateUser={updateUser}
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