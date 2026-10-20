import type { CareScheduleResponse } from "./care";

/** Trạng thái sức khỏe cây, khớp enum BE enums.PlantHealthStatus (UserPlant.healthStatus) */
export type PlantHealthStatus = "HEALTHY" | "MONITORING" | "DISEASED";

/** Mức điểm sức khỏe, suy ra từ điểm số theo ngưỡng trong constants. */
export type HealthScoreLevel = "good" | "fair" | "average" | "poor";

export type MetricStatus = "watch" | "warning" | "good" | "stable" | "excellent";

export type MetricIcon = "leaf" | "water" | "nutrition" | "disease" | "schedule";

export type PlantInfoIcon = "sun" | "age" | "soil";

export type RecommendationPriority = "high" | "today" | "watch";

export interface PlantInfoItem {
  icon: PlantInfoIcon;
  text: string;
}

export interface PlantOverview {
  /** Mã cây hiển thị trên ảnh, ví dụ "#ROSE-04" */
  code: string;
  name: string;
  scientificName: string;
  imageUrl: string;
  imageAlt: string;
  verified: boolean;
  info: PlantInfoItem[];
}

export interface HealthScore {
  value: number;
  max: number;
  /** Chênh lệch điểm so với tuần trước (âm là giảm) */
  changeFromLastWeek: number;
}

export interface AiSummary {
  text: string;
  /** Thời điểm quét gần nhất, dạng đã định dạng sẵn ("2 giờ trước") */
  scannedAgo: string;
}

export interface MetricItem {
  id: string;
  label: string;
  icon: MetricIcon;
  /** Phần trăm 0-100 */
  value: number;
  status: MetricStatus;
  description: string;
}

export interface ChartPoint {
  /** Nhãn trục X: "1".."13", "Nay" */
  label: string;
  /** Lượng nước tưới trong ngày (ml), 0 nếu không tưới */
  waterMl: number;
  /** Độ ẩm đất trung bình (%) */
  moisture: number;
}

export interface WaterMoistureChartData {
  points: ChartPoint[];
  /** Ngưỡng báo động độ ẩm (%) */
  moistureThreshold: number;
  /** Lượng nước (ml) tương ứng 100% chiều cao cột */
  waterScaleMaxMl: number;
  caption: string;
}

export interface SoilStats {
  drainage: string;
  rootTemperature: string;
}

export interface HealthAlert {
  title: string;
  description: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: RecommendationPriority;
}

/** Lịch chăm sóc rút gọn để chọn trong form nhật ký (lấy từ CareScheduleResponse) */
export type CareScheduleOption = Pick<
  CareScheduleResponse,
  "id" | "intervalDay" | "reminderTime" | "dosageNotes"
>;

/** Gợi ý cập nhật một lịch có sẵn, dùng làm giá trị mặc định cho modal 2.1.7.2 */
export interface CareScheduleSuggestion {
  /** id lịch sẽ được cập nhật (PUT /care-schedule/{id}) */
  scheduleId: number;
  /** Số nguyên ngày */
  currentIntervalDay: number;
  suggestedIntervalDay: number;
  message: string;
  reminderTime: string;
  /** Số ngày tính từ hôm nay tới lần đến hạn kế tiếp */
  nextDueInDays: number;
  dosageNotes: string;
}

export interface PlantHealthData {
  plantId: number;
  status: PlantHealthStatus;
  plant: PlantOverview;
  score: HealthScore;
  aiSummary: AiSummary;
  metrics: MetricItem[];
  chart: WaterMoistureChartData;
  soilStats: SoilStats;
  alert: HealthAlert;
  recommendations: Recommendation[];
  careSchedules: CareScheduleOption[];
  scheduleSuggestion: CareScheduleSuggestion;
}

/** Form 2.1.7.1, đổi sang multipart FormData bằng toCareLogFormData() */
export interface DiaryNoteFormValues {
  /** "yyyy-MM-dd" (LocalDate) */
  performedAt: string;
  /** null khi chưa chọn lịch */
  careScheduleId: number | null;
  healthNote: string;
  /** Gửi kèm trong multipart, BE tự upload */
  image: File | null;
}

/** Form 2.1.7.2, đổi sang CareScheduleRequest bằng toCareScheduleRequest() */
export interface CareScheduleFormValues {
  /** Số nguyên ngày; NaN khi ô nhập đang để trống */
  intervalDay: number;
  /** "HH:mm" */
  reminderTime: string;
  /** "YYYY-MM-DD" */
  nextDueDate: string;
  dosageNotes: string;
  isActive: boolean;
}

export type FormErrors<T> = Partial<Record<keyof T, string>>;
