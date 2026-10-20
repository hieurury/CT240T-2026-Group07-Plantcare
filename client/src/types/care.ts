// Mirror DTO của backend Spring Boot (package com.plantcare.server.dto).
// LocalDate gửi/nhận dạng chuỗi "yyyy-MM-dd"; reminderTime dạng "HH:mm".

/**
 * Các field FE gửi cho POST /care-logs (dto.request.CareLogRequest).
 * Gửi dạng multipart, field ảnh tên imageFile (tạm theo /ai/diagnose, chờ BE chốt).
 * BE tự upload ảnh và tự điền đường dẫn ảnh, FE không gửi URL ảnh.
 */
export interface CareLogRequest {
  /** LocalDate: chỉ có ngày, không có giờ */
  performedAt: string;
  healthNote: string;
  /** Bắt buộc (care_logs.care_schedule_id not null) */
  careScheduleId: number;
  /** File ảnh đính kèm (tùy chọn) */
  imageFile?: File;
}

/** dto.request.CareScheduleRequest — POST /care-schedule, PUT /care-schedule/{id} */
export interface CareScheduleRequest {
  /** Số nguyên ngày */
  intervalDay: number;
  reminderTime: string;
  dosageNotes: string;
  /** LocalDate */
  nextDueDate: string;
  isActive: boolean;
  plantId: number;
}

/** dto.response.CareScheduleResponse — GET /care-schedule?plantId= */
export interface CareScheduleResponse {
  id: number;
  plantId: number;
  intervalDay: number;
  reminderTime: string;
  dosageNotes: string;
  /** LocalDate */
  nextDueDate: string;
  isActive: boolean;
  /** LocalDate */
  createdAt: string;
}
