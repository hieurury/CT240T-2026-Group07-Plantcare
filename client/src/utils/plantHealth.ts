import {
  CARE_LOG_IMAGE_FIELD,
  DIARY_NOTE_MAX_LENGTH,
  DOSAGE_NOTES_MAX_LENGTH,
  INTERVAL_DAY_MAX,
  INTERVAL_DAY_MIN,
  NOTE_IMAGE_ACCEPTED_TYPES,
  NOTE_IMAGE_MAX_BYTES,
} from "../constants/plantHealth";
import type { CareLogRequest, CareScheduleRequest } from "../types/care";
import type {
  CareScheduleFormValues,
  CareScheduleOption,
  DiaryNoteFormValues,
  FormErrors,
} from "../types/plantHealth";

export const clampPercent = (value: number) =>
  Math.min(100, Math.max(0, value));

// ---- Ngày giờ (giờ địa phương, đúng định dạng LocalDate của BE) ----

const pad = (value: number) => String(value).padStart(2, "0");

/** "yyyy-MM-dd" cho input type="date" và LocalDate của BE */
export const toDateInputValue = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

export const formatIntervalDay = (days: number) =>
  Number.isFinite(days) ? `${days} ngày/lần` : "—";

/** Nhãn lựa chọn lịch chăm sóc: "Mỗi 2 ngày · nhắc 07:30" */
export const formatCareScheduleLabel = (schedule: CareScheduleOption) =>
  `Mỗi ${schedule.intervalDay} ngày · nhắc ${schedule.reminderTime}`;

/** 5242880 -> "5MB", 1258291 -> "1.2MB", 20480 -> "20KB" */
export const formatFileSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${Number((bytes / (1024 * 1024)).toFixed(1))}MB`
    : `${Math.max(1, Math.round(bytes / 1024))}KB`;

// ---- Validate form ----

export const hasFormErrors = <T>(errors: FormErrors<T>) =>
  Object.values(errors).some(Boolean);

/** Focus vào trường lỗi đầu tiên theo thứ tự khai báo trong fieldIds */
export const focusFirstInvalidField = <T>(
  errors: FormErrors<T>,
  fieldIds: Record<keyof T, string>,
) => {
  const keys = Object.keys(fieldIds) as (keyof T)[];
  const firstInvalid = keys.find((key) => errors[key]);
  if (firstInvalid) document.getElementById(fieldIds[firstInvalid])?.focus();
};

export const validateImageFile = (file: File) => {
  if (!NOTE_IMAGE_ACCEPTED_TYPES.includes(file.type)) {
    return "Chỉ hỗ trợ ảnh PNG hoặc JPG.";
  }
  if (file.size > NOTE_IMAGE_MAX_BYTES) {
    return `Ảnh vượt quá ${formatFileSize(NOTE_IMAGE_MAX_BYTES)} (${formatFileSize(file.size)}).`;
  }
  return undefined;
};

export const validateDiaryNote = (
  values: DiaryNoteFormValues,
  today = new Date(),
): FormErrors<DiaryNoteFormValues> => {
  const errors: FormErrors<DiaryNoteFormValues> = {};
  const note = values.healthNote.trim();

  if (!values.performedAt) {
    errors.performedAt = "Vui lòng chọn ngày thực hiện.";
  } else if (values.performedAt > toDateInputValue(today)) {
    errors.performedAt = "Ngày thực hiện không được ở tương lai.";
  }

  if (values.careScheduleId === null) {
    errors.careScheduleId = "Vui lòng chọn lịch chăm sóc.";
  }

  if (!note) {
    errors.healthNote = "Vui lòng nhập ghi chú sức khỏe.";
  } else if (values.healthNote.length > DIARY_NOTE_MAX_LENGTH) {
    errors.healthNote = `Ghi chú tối đa ${DIARY_NOTE_MAX_LENGTH} ký tự.`;
  }

  if (values.image) {
    errors.image = validateImageFile(values.image);
  }

  return errors;
};

export const validateCareSchedule = (
  values: CareScheduleFormValues,
  today = new Date(),
): FormErrors<CareScheduleFormValues> => {
  const errors: FormErrors<CareScheduleFormValues> = {};
  const { intervalDay } = values;

  if (!Number.isFinite(intervalDay)) {
    errors.intervalDay = "Vui lòng nhập chu kỳ lặp lại.";
  } else if (
    !Number.isInteger(intervalDay) ||
    intervalDay < INTERVAL_DAY_MIN ||
    intervalDay > INTERVAL_DAY_MAX
  ) {
    errors.intervalDay = `Chu kỳ phải là số nguyên từ ${INTERVAL_DAY_MIN} đến ${INTERVAL_DAY_MAX} ngày.`;
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.reminderTime)) {
    errors.reminderTime = "Vui lòng chọn giờ nhắc hợp lệ.";
  }

  if (!values.nextDueDate) {
    errors.nextDueDate = "Vui lòng chọn ngày đến hạn kế tiếp.";
  } else if (values.nextDueDate < toDateInputValue(today)) {
    errors.nextDueDate = "Ngày đến hạn không được trước hôm nay.";
  }

  if (values.dosageNotes.length > DOSAGE_NOTES_MAX_LENGTH) {
    errors.dosageNotes = `Liều lượng / ghi chú tối đa ${DOSAGE_NOTES_MAX_LENGTH} ký tự.`;
  }

  return errors;
};

// ---- Đổi giá trị form sang payload BE ----

/**
 * Multipart cho POST /care-logs (các field theo CareLogRequest).
 * Ảnh gửi thẳng lên BE, BE tự upload và tự điền đường dẫn ảnh.
 */
export const toCareLogFormData = (
  values: DiaryNoteFormValues,
  careScheduleId: number,
) => {
  const fields: CareLogRequest = {
    performedAt: values.performedAt,
    healthNote: values.healthNote.trim(),
    careScheduleId,
  };
  const formData = new FormData();
  formData.append("performedAt", fields.performedAt);
  formData.append("healthNote", fields.healthNote);
  formData.append("careScheduleId", String(fields.careScheduleId));
  if (values.image) formData.append(CARE_LOG_IMAGE_FIELD, values.image);
  return formData;
};

/** Payload POST/PUT /care-schedule */
export const toCareScheduleRequest = (
  values: CareScheduleFormValues,
  plantId: number,
): CareScheduleRequest => ({
  intervalDay: values.intervalDay,
  reminderTime: values.reminderTime,
  dosageNotes: values.dosageNotes.trim(),
  nextDueDate: values.nextDueDate,
  isActive: values.isActive,
  plantId,
});

/** id phần tử báo lỗi của một trường, dùng cho aria-describedby */
export const getFieldErrorId = (fieldId: string) => `${fieldId}-error`;

/** Thuộc tính ARIA cho điều khiển theo trạng thái lỗi */
export const getFieldAria = (fieldId: string, error?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? getFieldErrorId(fieldId) : undefined,
});

export const formatScoreChange = (change: number) => {
  if (change === 0) return "Không đổi so với tuần trước";
  const direction = change < 0 ? "Giảm" : "Tăng";
  return `${direction} ${Math.abs(change)} điểm so với tuần trước`;
};

/** Cuộn mượt tới phần tử theo id, tôn trọng prefers-reduced-motion. */
export const scrollToSection = (id: string) => {
  const target = document.getElementById(id);
  if (!target) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  target.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });
};
