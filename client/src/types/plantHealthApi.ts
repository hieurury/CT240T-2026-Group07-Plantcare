import type { PlantHealthStatus } from "./plantHealth";

// Các field FE dùng từ DTO của backend Spring Boot (package com.plantcare.server.dto.response).

/** PlantResponse — GET /plants/{id}, GET /user-plants/my-plants */
export interface PlantApi {
  id: number;
  plantName: string;
  /** LocalDate "yyyy-MM-dd" */
  plantingDate?: string | null;
  location?: string | null;
  imageUrl?: string | null;
  plantTypeId?: number | null;
  /** Lấy từ UserPlant của người dùng hiện tại, có thể null */
  healthStatus?: PlantHealthStatus | null;
}

/** PlantTypeResponse — GET /plant-types/{id} (BE viết sai chính tả scienificName) */
export interface PlantTypeApi {
  id: number;
  cropCode?: string | null;
  commonName: string;
  scienificName?: string | null;
  lightRequirement?: string | null;
  soilType?: string | null;
  payload?: Record<string, any> | null;
}

/** enums.SeverityLevel của BE */
export type SeverityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/** AIDiagnosisHistoryResponse — phần tử của GET /ai/history (chỉ lịch sử của chính người dùng) */
export interface DiagnosisHistoryItemApi {
  id: number;
  plantId?: number | null;
  commonName?: string | null;
  severityLevel?: SeverityLevel | null;
  /** Thang 0–100 */
  confidenceScore?: number | null;
  /** LocalDateTime ISO */
  createdAt?: string | null;
}

/** DiagnosisResponse — GET /ai/history/{id} (chỉ field FE cần) */
export interface DiagnosisDetailApi {
  treatmentProtocol?: string | null;
  isSupportedCrop?: boolean | null;
  warningMessage?: string | null;
  carePayload?: Record<string, any> | null;
}
