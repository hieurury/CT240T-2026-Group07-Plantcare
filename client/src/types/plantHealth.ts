import type { CareScheduleResponse } from "./care";

/** Trạng thái sức khỏe cây, khớp enum BE enums.PlantHealthStatus (UserPlant.healthStatus) */
export type PlantHealthStatus = "HEALTHY" | "MONITORING" | "DISEASED";

export type PlantInfoIcon = "sun" | "age" | "soil";

export interface PlantInfoItem {
  icon: PlantInfoIcon;
  text: string;
}

export interface PlantOverview {
  id: number;
  name: string;
  /** Tên khoa học lấy từ PlantType, rỗng nếu cây chưa gắn loại */
  scientificName: string;
  /** null nếu cây chưa có ảnh */
  imageUrl: string | null;
  imageAlt: string;
  info: PlantInfoItem[];
}

/** Tóm tắt chẩn đoán AI gần nhất của cây */
export interface AiSummary {
  text: string;
  /** Thời điểm chẩn đoán dạng đã định dạng sẵn ("2 giờ trước") */
  scannedAgo: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
}

/** Lịch chăm sóc rút gọn để chọn trong form nhật ký (lấy từ CareScheduleResponse) */
export type CareScheduleOption = Pick<
  CareScheduleResponse,
  "id" | "intervalDay" | "reminderTime" | "dosageNotes"
>;

/** Một ghi chú nhật ký hiển thị ở khối "Ghi chú nhật ký gần đây" */
export interface DiaryNoteItem {
  id: number;
  /** "yyyy-MM-dd" (LocalDate) */
  performedAt: string;
  /** Rỗng khi nhật ký không có ghi chú */
  note: string;
  /** null nếu nhật ký không có ảnh */
  imageUrl: string | null;
}

/** Dữ liệu trang Đánh giá sức khỏe, dựng từ các endpoint thật của BE */
export interface PlantHealthData {
  plantId: number;
  /** null khi cây chưa có trạng thái (chưa nằm trong vườn của người dùng) */
  status: PlantHealthStatus | null;
  plant: PlantOverview;
  /** null khi cây chưa có chẩn đoán nào */
  aiSummary: AiSummary | null;
  recommendations: Recommendation[];
  careSchedules: CareScheduleResponse[];
  /** Ghi chú nhật ký mới nhất của cây (tối đa 5), mới nhất trước */
  recentNotes: DiaryNoteItem[];
  /** Lịch được sửa ở 2.1.7.2: lịch đang bật đầu tiên, nếu không có thì lịch đầu tiên; null nếu cây chưa có lịch */
  currentSchedule: CareScheduleResponse | null;
  /** Có chẩn đoán nhưng chưa tải phác đồ điều trị (bấm nút mới gọi GET /ai/history/{id}) */
  canLoadTreatment: boolean;
}

/** Form 2.1.7.1: có ảnh thì gửi multipart, không thì JSON (xem plantHealthService.createCareLog) */
export interface DiaryNoteFormValues {
  /** "yyyy-MM-dd" (LocalDate) */
  performedAt: string;
  /** null khi chưa chọn lịch */
  careScheduleId: number | null;
  healthNote: string;
  /** Ảnh đính kèm tùy chọn, BE tự upload và điền logImageUrl */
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
