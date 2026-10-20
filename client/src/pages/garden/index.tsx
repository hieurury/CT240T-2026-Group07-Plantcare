import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  GardenGreetingHero,
  GardenTabsBar,
  type GardenTabType,
} from '../../components/garden';
import MyGardenOverviewPage from './MyGardenOverviewPage';
import CareDiaryPage from './CareDiaryPage';
import CareSchedulePage from './CareSchedulePage';
import AiDiagnosisPage from './AiDiagnosisPage';
import HealthAssessmentPage from './HealthAssessmentPage';

export default function GardenMainPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromQuery = searchParams.get('tab') as GardenTabType;
  const [activeTab, setActiveTab] = useState<GardenTabType>(tabFromQuery || 'my-garden');

  useEffect(() => {
    const tabParam = searchParams.get('tab') as GardenTabType;
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tab: GardenTabType) => {
    setActiveTab(tab);
    setSearchParams(tab === 'my-garden' ? {} : { tab });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8 space-y-6">
      {/* 1. HERO BANNER: Chào buổi sáng & Thao tác nhanh */}
      <GardenGreetingHero onDiagnoseClick={() => handleTabChange('ai-diagnosis')} />

      {/* 2. TABS BAR: Điều hướng 5 phân hệ vườn cây */}
      <GardenTabsBar activeTab={activeTab} onTabChange={handleTabChange} />

      {/* 3. NỘI DUNG THEO TAB ĐANG CHỌN */}
      {activeTab === 'diary' ? (
        <CareDiaryPage />
      ) : activeTab === 'schedule' ? (
        <CareSchedulePage />
      ) : activeTab === 'ai-diagnosis' ? (
        <AiDiagnosisPage />
      ) : activeTab === 'health-assessment' ? (
        <HealthAssessmentPage />
      ) : (
        <MyGardenOverviewPage />
      )}
    </div>
  );
}
