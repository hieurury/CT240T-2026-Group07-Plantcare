import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  GardenGreetingHero,
  GardenTabsBar,
  AddPlantModal,
  type GardenTabType,
} from '../../components/garden';
import type { PlantDTO } from '../../services/gardenService';
import MyGardenOverviewPage from './MyGardenOverviewPage';
import CareDiaryPage from './CareDiaryPage';
import CareSchedulePage from './CareSchedulePage';
import AiDiagnosisPage from './AiDiagnosisPage';
import HealthAssessmentPage from './HealthAssessmentPage';

export default function GardenMainPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromQuery = searchParams.get('tab') as GardenTabType;
  const [activeTab, setActiveTab] = useState<GardenTabType>(tabFromQuery || 'my-garden');
  const [isAddPlantOpen, setIsAddPlantOpen] = useState<boolean>(false);

  useEffect(() => {
    const tabParam = searchParams.get('tab') as GardenTabType;
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Lắng nghe sự kiện mở modal thêm cây từ bất kỳ tab hoặc component nào
  useEffect(() => {
    const handleOpen = () => {
      setIsAddPlantOpen(true);
    };

    window.addEventListener('garden:open-add-plant', handleOpen);
    return () => {
      window.removeEventListener('garden:open-add-plant', handleOpen);
    };
  }, []);

  const handleTabChange = (tab: GardenTabType) => {
    setActiveTab(tab);
    setSearchParams(tab === 'my-garden' ? {} : { tab });
  };

  const handlePlantAdded = (newPlant?: PlantDTO) => {
    // Phát tán sự kiện để tất cả các tab (Vườn cây, Chẩn đoán, Lịch chăm sóc...) cập nhật dữ liệu mới
    window.dispatchEvent(new CustomEvent('garden:plant-added', { detail: newPlant }));
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8 space-y-6">
      {/* 1. HERO BANNER: Chào buổi sáng & Thao tác nhanh */}
      <GardenGreetingHero
        onAddPlant={() => setIsAddPlantOpen(true)}
        onDiagnoseClick={() => handleTabChange('ai-diagnosis')}
      />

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

      {/* 4. MODAL THÊM CÂY TRỒNG MỚI - Khả dụng trên tất cả các tab */}
      <AddPlantModal
        isOpen={isAddPlantOpen}
        onClose={() => setIsAddPlantOpen(false)}
        onPlantAdded={handlePlantAdded}
      />
    </div>
  );
}
