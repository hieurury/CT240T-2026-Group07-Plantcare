// Common & Shared components
export { default as GardenGreetingHero } from './common/GardenGreetingHero';
export { default as GardenTabsBar, type GardenTabType } from './common/GardenTabsBar';
export { default as PlantDetailModal } from './common/PlantDetailModal';
export { default as AddPlantModal } from './common/AddPlantModal';
export { default as PottedPlantIllustration } from './common/PottedPlantIllustration';

// Tab 1: Vườn cây của tôi (Overview)
export { default as GardenOverviewView } from './overview/GardenOverviewView';
export { default as GardenSummaryStats } from './overview/GardenSummaryStats';
export { default as TodayCareTasks } from './overview/TodayCareTasks';
export { default as GardenPlantGrid } from './overview/GardenPlantGrid';
export { default as GardenPlantCard } from './overview/GardenPlantCard';
export { default as SelectedPlantWidget } from './overview/SelectedPlantWidget';
export { default as GardenEnvironmentWidget } from './overview/GardenEnvironmentWidget';
export { default as PlantAssistantTipWidget } from './overview/PlantAssistantTipWidget';
export { default as AiDiagnosisAlertWidget } from './overview/AiDiagnosisAlertWidget';

// Tab 2: Nhật ký chăm sóc (Diary)
export { default as CareDiaryView } from './diary/CareDiaryView';
export { default as DiaryFilterBar } from './diary/DiaryFilterBar';
export { default as DiaryTimelineFeed } from './diary/DiaryTimelineFeed';
export { default as Diary30DaysStatsWidget } from './diary/Diary30DaysStatsWidget';

// Tab 3: Lịch chăm sóc (Schedule)
export { default as CareScheduleView } from './schedule/CareScheduleView';

// Tab 4: Chẩn đoán AI (AI Diagnosis)
export { default as AiDiagnosisView } from './ai/AiDiagnosisView';

// Tab 5: Đánh giá sức khỏe (Health Assessment) dùng pages/garden/HealthAssessmentPage
// (PlantHealthPanel trong components/users/plant-health).
