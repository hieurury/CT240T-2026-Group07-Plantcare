// Mirror DTO của backend Spring Boot (package com.plantcare.server.dto.response).

/** enums.DiagnosisStatus của BE */
export type AdminDiagnosisStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

/** dto.response.AdminDiagnosisResponse — GET /admin/ai-diagnoses (ROLE_ADMIN) */
export interface AdminDiagnosisRow {
  id: number;
  /** LocalDateTime dạng ISO, ví dụ "2026-11-01T16:19:37.123" */
  createdAt: string | null;
  originalImageUrl?: string | null;
  thumbnailUrl?: string | null;
  /** null khi chẩn đoán của khách chưa đăng nhập */
  userId: number | null;
  userFullName: string | null;
  userEmail: string | null;
  /** null khi chẩn đoán không gắn với cây cụ thể */
  plantId: number | null;
  plantName: string | null;
  plantLocation: string | null;
  diseaseCode: string | null;
  diseaseName: string | null;
  /** Thang 0–100 */
  confidenceScore: number | null;
  diagnosisStatus: AdminDiagnosisStatus | null;
  /** true: đúng, false: báo sai, null: chưa đánh giá */
  userFeedback: boolean | null;
}

/** Spring Data Page (các field FE cần) */
export interface SpringPage<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  last: boolean;
}
