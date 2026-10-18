import { useState } from 'react';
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
  const [activeTab, setActiveTab] = useState<GardenTabType>('my-garden');

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8 space-y-6">
      {/* 1. HERO BANNER: Chào buổi sáng & Thao tác nhanh */}
      <GardenGreetingHero />

      {/* 2. TABS BAR: Điều hướng 5 phân hệ vườn cây */}
      <GardenTabsBar activeTab={activeTab} onTabChange={setActiveTab} />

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
