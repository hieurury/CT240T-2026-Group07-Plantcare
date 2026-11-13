import { apiClient } from "./apiClient";
import type {
  CareLogRequest,
  CareLogResponse,
  CareScheduleRequest,
  CareScheduleResponse,
} from "../types/care";
import type { DiaryNoteFormValues } from "../types/plantHealth";
import type {
  DiagnosisDetailApi,
  DiagnosisHistoryItemApi,
  PlantApi,
  PlantTypeApi,
} from "../types/plantHealthApi";
import { toCareLogFormData } from "../utils/plantHealth";

// Timeout riêng cho upload ảnh: BE có thể phải đẩy ảnh lên Supabase Storage.
const CARE_LOG_UPLOAD_TIMEOUT_MS = 60000;

// Số chẩn đoán gần nhất được quét để tìm ca của một cây (GET /ai/history chỉ lọc theo người dùng).
const DIAGNOSIS_HISTORY_SCAN_SIZE = 50;

interface PageResponse<T> {
  content: T[];
}

export const plantHealthService = {
  /** GET /plants/{id} */
  getPlant: async (plantId: number): Promise<PlantApi> => {
    const response = await apiClient.get<PlantApi>(`/plants/${plantId}`);
    return response.data;
  },

  /** GET /user-plants/my-plants: cây của người dùng đang đăng nhập (dùng khi URL không có plantId) */
  getMyPlants: async (): Promise<PlantApi[]> => {
    const response = await apiClient.get<PlantApi[]>("/user-plants/my-plants");
    return Array.isArray(response.data) ? response.data : [];
  },

  /** GET /plant-types/{id} */
  getPlantType: async (plantTypeId: number): Promise<PlantTypeApi> => {
    const response = await apiClient.get<PlantTypeApi>(`/plant-types/${plantTypeId}`);
    return response.data;
  },

  /** GET /care-schedule?plantId= */
  getCareSchedules: async (plantId: number): Promise<CareScheduleResponse[]> => {
    const response = await apiClient.get<CareScheduleResponse[]>("/care-schedule", {
      params: { plantId },
    });
    return Array.isArray(response.data) ? response.data : [];
  },

  /** GET /care-logs/schedule?careScheduleId=: nhật ký (ghi chú) của một lịch chăm sóc */
  getCareLogs: async (careScheduleId: number): Promise<CareLogResponse[]> => {
    const response = await apiClient.get<CareLogResponse[]>("/care-logs/schedule", {
      params: { careScheduleId },
    });
    return Array.isArray(response.data) ? response.data : [];
  },

  /** Chẩn đoán mới nhất của cây, lấy từ GET /ai/history (mới nhất trước); null nếu chưa có. */
  getLatestDiagnosis: async (plantId: number): Promise<DiagnosisHistoryItemApi | null> => {
    const response = await apiClient.get<PageResponse<DiagnosisHistoryItemApi>>("/ai/history", {
      params: { page: 0, size: DIAGNOSIS_HISTORY_SCAN_SIZE },
    });
    return response.data.content.find((item) => item.plantId === plantId) ?? null;
  },

  /**
   * GET /ai/history/{id}: lấy phác đồ điều trị.
   * Lưu ý BE có thể gọi Gemini cho mỗi lần gọi nên chỉ gọi khi người dùng bấm nút.
   */
  getDiagnosisDetail: async (historyId: number): Promise<DiagnosisDetailApi> => {
    const response = await apiClient.get<DiagnosisDetailApi>(`/ai/history/${historyId}`);
    return response.data;
  },

  /**
   * POST /care-logs.
   * Có ảnh: multipart (BE upload và điền logImageUrl). Không có ảnh: JSON như contract cũ.
   */
  createCareLog: async (
    values: DiaryNoteFormValues,
    careScheduleId: number,
  ): Promise<CareLogResponse> => {
    if (values.image) {
      const response = await apiClient.post<CareLogResponse>(
        "/care-logs",
        toCareLogFormData(values, careScheduleId),
        { timeout: CARE_LOG_UPLOAD_TIMEOUT_MS },
      );
      return response.data;
    }

    const payload: CareLogRequest = {
      performedAt: values.performedAt,
      healthNote: values.healthNote.trim(),
      careScheduleId,
    };
    const response = await apiClient.post<CareLogResponse>("/care-logs", payload);
    return response.data;
  },

  /** PUT /care-schedule/{id} */
  updateCareSchedule: async (
    scheduleId: number,
    request: CareScheduleRequest,
  ): Promise<CareScheduleResponse> => {
    const response = await apiClient.put<CareScheduleResponse>(
      `/care-schedule/${scheduleId}`,
      request,
    );
    return response.data;
  },
};
