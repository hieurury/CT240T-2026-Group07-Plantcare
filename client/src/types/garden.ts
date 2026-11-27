export type PlantHealthStatus = "healthy" | "attention" | "infected";

export interface PlantGrowthMetric {
  score: number; // 0 - 100
  label: string;
}

export interface GardenPlantItem {
  id: string;
  name: string;
  scientificName: string;
  category: "indoor" | "succulent" | "aquatic" | "balcony";
  categoryLabel: string;
  location: string;
  imageUrl: string;
  healthStatus: PlantHealthStatus;
  healthPercent: number; // e.g. 95, 90, 72, 45
  healthBadgeLabel: string; // "Khoẻ mạnh 95%", "Cần chú ý 72%", "Nhiễm bệnh 45%"
  growthScore: number; // e.g. 95/100
  nextActionType: "water" | "fertilize" | "treatment";
  nextActionLabel: string; // "Tưới kế tiếp: 3 ngày nữa" | "Hôm nay: Cần bón phân" | "Cần xịt thuốc trị nấm"
  diseaseName?: string; // e.g. "Bệnh Đốm Lá (Cercospora)"
  treatmentLink?: string;
  age?: string;
  leafCount?: string;
  aiHealthScore?: number;
  soilMoisture?: string;
  leafStatus?: string;
  plantingDate?: string;
  notes?: string;
  wateringIntervalLabel?: string;
}

export interface CareTaskItem {
  id: string;
  type: "water" | "fertilizer" | "prune" | "sunlight" | "general";
  title: string;
  plantName: string;
  time: string;
  location: string;
  completed: boolean;
}

export interface PlantCategoryResponse {
  id: number;
  commonName: string;
  scienificName: string;
  description: string;
  lightRequirement: string;
  wateringIntervalDay: number;
  soilType: string;
  defaultImageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlantCategoryRequest {
  commonName: string;
  scienificName: string;
  description: string;
  lightRequirement: string;
  wateringIntervalDay: number;
  soilType: string;
  defaultImageUrl: string;
}

export interface PlantResponse {
  id: number;
  plantName: string;
  plantingDate: string;
  location: string;
  imageUrl: string;
  notes: string;
  isDeleted: true;
  plantTypeId: number;
  healthStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface GardenStats {
  totalPlants: number;
  totalSubtypesLabel: string;
  healthyCount: number;
  healthyRateLabel: string;
  attentionCount: number;
  attentionNote: string;
  infectedCount: number;
  infectedNote: string;
}

export interface AiDiagnosisAlert {
  id: string;
  plantId?: number;
  diseaseCode?: string;
  plantName: string;
  location: string;
  diseaseName: string;
  timeAgo: string;
  confidenceScore: number;
  description: string;
  treatmentProtocolLabel: string;
  historyCount: number;
  thumbnailUrl: string;
}

export interface GardenEnvironment {
  temperature: string;
  tempStatus: string;
  humidity: string;
  humidityStatus: string;
  light: string;
  lightLux: string;
  wind: string;
  windStatus: string;
  weatherAdvice: string;
}

export interface PlantAssistantTip {
  title: string;
  subtitle: string;
  content: string;
  linkText: string;
  linkUrl: string;
}

export type DiaryActivityType =
  | "all"
  | "water"
  | "fertilizer"
  | "prune"
  | "fungus"
  | "health-check"
  | "repot";

export interface DiaryItem {
  id: string;
  plantId?: number;
  plantingDate?: string;
  healthStatus?: "HEALTHY" | "MONITORING" | "DISEASED" | null;
  wateringIntervalLabel?: string;
  type: DiaryActivityType;
  typeLabel: string;
  time: string;
  statusLabel?: string;
  statusType?: "completed" | "warning";
  isAiSuggested?: boolean;
  plantName: string;
  scientificName: string;
  description: string;
  location: string;
  isQuarantine?: boolean;
  thumbnailUrl: string;
}

export interface DiaryDateGroup {
  id: string;
  dateKey: string;
  dateTitle: string; // e.g. "Hôm nay - Thứ Sáu, 16/10/2026"
  badgeLabel: string; // e.g. "2 hoạt động hoàn thành"
  badgeType: "default" | "danger";
  items: DiaryItem[];
}

export interface Diary30DaysStats {
  waterCount: number;
  fertilizerCount: number;
  pruneCount: number;
  aiCheckCount: number;
}
