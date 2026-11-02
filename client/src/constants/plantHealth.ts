import { MY_GARDEN_PATH } from "./plantGuide";
import type { PlantHealthStatus } from "../types/plantHealth";
import type { SeverityLevel } from "../types/plantHealthApi";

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

/** Nhãn mức độ nghiêm trọng của bệnh theo enum BE SeverityLevel */
export const SEVERITY_LABELS: Record<SeverityLevel, string> = {
  LOW: "thấp",
  MEDIUM: "trung bình",
  HIGH: "cao",
  CRITICAL: "nghiêm trọng",
};

// ---- Modal 2.1.7.1 & 2.1.7.2 ----

export const DIARY_NOTE_MAX_LENGTH = 500;
export const DOSAGE_NOTES_MAX_LENGTH = 300;
export const NOTE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const NOTE_IMAGE_ACCEPTED_TYPES = ["image/png", "image/jpeg"];
/** Tên part ảnh trong multipart POST /care-logs (khớp CareLogController) */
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
