import { MY_GARDEN_PATH } from "./plantGuide";
import type {
  HealthScoreLevel,
  MetricStatus,
  PlantHealthStatus,
  RecommendationPriority,
} from "../types/plantHealth";

export const PLANT_HEALTH_PATH = "/plant-health";

// TODO: chưa có trang lịch sử đánh giá chi tiết, tạm dẫn về Vườn cây của tôi.
export const PLANT_HEALTH_HISTORY_PATH = MY_GARDEN_PATH;

/** id khối đề xuất, dùng cho link "Xem giải pháp" cuộn tới */
export const RECOMMENDATION_SECTION_ID = "rec";

// Nhãn và màu pill cạnh tiêu đề theo enum BE PlantHealthStatus.
export const PLANT_HEALTH_STATUS_META: Record<
  PlantHealthStatus,
  { label: string; pill: string; dot: string }
> = {
  HEALTHY: {
    label: "Khỏe mạnh",
    pill: "border-[#6cc9a1] bg-[#f2fbf6] text-[#064e3b]",
    dot: "bg-[#10b981]",
  },
  MONITORING: {
    label: "Cần theo dõi",
    pill: "border-[#fcd34d] bg-[#fffbeb] text-[#92400e]",
    dot: "bg-[#f59e0b]",
  },
  DISEASED: {
    label: "Đang bị bệnh",
    pill: "border-[#fdba74] bg-[#fff7ed] text-[#9a3412]",
    dot: "bg-[#ea580c]",
  },
};

interface ScoreLevelMeta {
  label: string;
  pill: string;
  ring: string;
  track: string;
}

export const SCORE_LEVEL_META: Record<HealthScoreLevel, ScoreLevelMeta> = {
  good: {
    label: "Mức tốt",
    pill: "bg-[#d1fae5] text-[#064e3b]",
    ring: "#10b981",
    track: "#c9ebd8",
  },
  fair: {
    label: "Mức trung bình khá",
    pill: "bg-[#d1fae5] text-[#064e3b]",
    ring: "#10b981",
    track: "#c9ebd8",
  },
  average: {
    label: "Mức trung bình",
    pill: "bg-[#fef3c7] text-[#92400e]",
    ring: "#f59e0b",
    track: "#fde68a",
  },
  poor: {
    label: "Mức yếu",
    pill: "bg-[#ffedd5] text-[#9a3412]",
    ring: "#ea580c",
    track: "#fed7aa",
  },
};

// Ngưỡng tính theo thang 100, xét từ cao xuống thấp.
const SCORE_THRESHOLDS: { min: number; level: HealthScoreLevel }[] = [
  { min: 85, level: "good" },
  { min: 70, level: "fair" },
  { min: 50, level: "average" },
  { min: 0, level: "poor" },
];

export const getScoreLevel = (value: number, max = 100): HealthScoreLevel => {
  const normalized = max > 0 ? (value / max) * 100 : 0;
  return (
    SCORE_THRESHOLDS.find((threshold) => normalized >= threshold.min)?.level ??
    "poor"
  );
};

interface MetricStatusMeta {
  label: string;
  pill: string;
  card: string;
  iconBox: string;
  value: string;
  description: string;
  track: string;
  bar: string;
}

const METRIC_POSITIVE_PILL = "bg-[#d1fae5] text-[#047857]";

const METRIC_DEFAULT_STYLE = {
  card: "border-[#9fb3a9] bg-white",
  iconBox: "bg-[#c9f2de]",
  value: "text-[#0b3d2c]",
  description: "text-[#2f3e37]",
  track: "bg-[#c9f2de]",
  bar: "bg-[#0ea371]",
};

export const METRIC_STATUS_META: Record<MetricStatus, MetricStatusMeta> = {
  watch: {
    label: "Theo dõi",
    pill: "bg-[#fef3c7] text-[#92400e]",
    ...METRIC_DEFAULT_STYLE,
  },
  warning: {
    label: "Cảnh báo",
    pill: "bg-[#fef3c7] text-[#92400e]",
    card: "border-[#fde68a] bg-[#fffbeb]",
    iconBox: "bg-[#fde68a]",
    value: "text-[#b45309]",
    description: "text-[#b45309]",
    track: "bg-[#fef3c7]",
    bar: "bg-[#f59e0b]",
  },
  good: { label: "Tốt", pill: METRIC_POSITIVE_PILL, ...METRIC_DEFAULT_STYLE },
  stable: {
    label: "Ổn định",
    pill: METRIC_POSITIVE_PILL,
    ...METRIC_DEFAULT_STYLE,
  },
  excellent: {
    label: "Xuất sắc",
    pill: METRIC_POSITIVE_PILL,
    ...METRIC_DEFAULT_STYLE,
  },
};

export const RECOMMENDATION_PRIORITY_META: Record<
  RecommendationPriority,
  { label: string; pill: string }
> = {
  high: { label: "Ưu tiên cao", pill: "bg-[#fef3c7] text-[#92400e]" },
  today: { label: "Hôm nay", pill: "bg-[#d1fae5] text-[#047857]" },
  watch: { label: "Theo dõi", pill: "bg-[#e0f2fe] text-[#0369a1]" },
};

// Màu biểu đồ nước tưới & độ ẩm đất.
export const CHART_COLORS = {
  water: "bg-[#34d399]",
  moisture: "bg-[#0369a1]",
  moistureOverThreshold: "bg-[#d97706]",
};

// ---- Modal 2.1.7.1 & 2.1.7.2 ----

export const DIARY_NOTE_MAX_LENGTH = 500;
export const DOSAGE_NOTES_MAX_LENGTH = 300;
export const NOTE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const NOTE_IMAGE_ACCEPTED_TYPES = ["image/png", "image/jpeg"];
// TODO: tên field ảnh trong multipart POST /care-logs, tạm theo /ai/diagnose, chờ BE chốt.
export const CARE_LOG_IMAGE_FIELD = "imageFile";
/** Chu kỳ lặp (CareScheduleRequest.intervalDay), số nguyên ngày */
export const INTERVAL_DAY_MIN = 1;
export const INTERVAL_DAY_MAX = 365;

// Ô nhập dùng chung cho 2 modal (input, select, textarea).
export const FORM_CONTROL_CLASS =
  "w-full rounded-xl border bg-white px-3.5 text-sm text-[#1f4d3a] outline-none transition-colors placeholder:text-[#6c8a7e] focus:border-[#10b981] focus:ring-[3px] focus:ring-[#10b981]/15";

export const getFormControlBorder = (invalid: boolean) =>
  invalid ? "border-[#dc2626]" : "border-[#d2e6dc]";

// Ẩn icon chọn ngày/giờ gốc nhưng vẫn giữ vùng bấm, đè lên icon Figma bên phải.
export const PICKER_INPUT_CLASS =
  "relative pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:size-6 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

/** Icon trang trí nằm bên phải ô nhập (lịch, đồng hồ, mũi tên select) */
export const FIELD_ICON_CLASS =
  "pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2";
