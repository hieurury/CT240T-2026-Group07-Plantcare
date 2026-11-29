import { apiClient } from './apiClient';
import { authStore } from '../store/authStore';
import { decodeJwtPayload } from '../utils/token';
import { buildDiagnosisFormData } from './diagnosisRequest';

/**
 * Chuẩn hóa URL ảnh (hỗ trợ ảnh tải lên lưu ở backend Spring Boot /api/uploads/ai/... hoặc Supabase Storage)
 */
export const normalizeImageUrl = (url?: string | null): string => {
  if (!url || !url.trim()) return '';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  // Base API URL của backend (ví dụ: http://localhost:8081/api)
  const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api').replace(/\/+$/, '');
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

  // Nếu đường dẫn đã bắt đầu bằng /api/
  if (clean.startsWith('/api/')) {
    const host = apiBase.replace(/\/api$/, '');
    return `${host}${clean}`;
  }

  // Server Spring Boot có context path là /api nên static uploads được phục vụ tại /api/uploads/...
  return `${apiBase}${clean}`;
};

export interface PlantDTO {
  id: number;
  plantName: string;
  plantingDate?: string;
  location?: string;
  imageUrl?: string;
  notes?: string;
  isDeleted?: boolean;
  plantTypeId?: number;
  healthStatus?: 'HEALTHY' | 'MONITORING' | 'DISEASED' | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlantTypeDTO {
  id: number;
  cropCode?: string;
  commonName: string;
  scienificName?: string;
  description?: string;
  lightRequirement?: string;
  wateringIntervalDay?: number;
  soilType?: string;
  defaultImageUrl?: string;
  payload?: Record<string, any>;
}

export interface CreatePlantInput {
  plantName: string;
  location?: string;
  plantingDate?: string;
  notes?: string;
  plantTypeId?: number;
  healthStatus?: 'HEALTHY' | 'MONITORING' | 'DISEASED';
  image?: File | null;
}

export type UpdatePlantInput = CreatePlantInput;

export interface CareScheduleDTO {
  id: number;
  plantId: number;
  intervalDay: number;
  reminderTime: string;
  dosageNotes?: string;
  nextDueDate: string;
  isActive: boolean;
  createdAt?: string;
}

export interface CareLogDTO {
  id: number;
  performedAt: string;
  healthNote?: string;
  logImageUrl?: string;
  createdAt?: string;
  careScheduleId?: number;
}

export interface UserPlantDTO {
  userId: number;
  plantId: number;
  plantName: string;
  healthStatus?: 'HEALTHY' | 'MONITORING' | 'DISEASED' | null;
}

export interface DiagnosisResponseDTO {
  historyId?: number;
  originalImageUrl?: string;
  thumbnailUrl?: string;
  diseaseId?: number;
  diseaseCode?: string;
  commonName?: string;
  scientificName?: string;
  symptoms?: string;
  treatmentProtocol?: string;
  severityLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  confidenceScore?: number;
  leafDetected?: boolean;
  diagnosisStatus?: 'COMPLETED' | 'PROCESSING' | 'FAILED';
  topPredictions?: Array<{
    diseaseCode?: string;
    commonName?: string;
    confidenceScore?: number;
    className?: string;
    englishName?: string;
    vietnameseName?: string;
    probability?: number;
  }>;
  geminiAdvice?: string;
  consultError?: string;
  aiConsult?: {
    summary?: string;
    actions?: string[];
    watering?: string;
    light?: string;
    fertilizer?: string;
    caution?: string;
  };
  plantId?: number;
  plantName?: string;
  isSupportedCrop?: boolean;
  warningMessage?: string;
  carePayload?: Record<string, any>;
  createdAt?: string;
}

export interface AIDiagnosisHistoryItemDTO {
  id: number;
  originalImageUrl: string;
  thumbnailUrl: string;
  confidenceScore: number;
  diagnosisStatus: string;
  commonName: string;
  scientificName: string;
  severityLevel: string;
  diseaseCode?: string;
  plantId?: number;
  plantName?: string;
  createdAt: string;
}

/**
 * Trả về ID của user hiện tại đang đăng nhập.
 * Ưu tiên:
 * 1. user.id trong authStore
 * 2. Giải mã userId / id từ JWT token
 * 3. Giá trị lưu trong localStorage 'userId'
 */
export const getCurrentUserId = (): number | null => {
  const user = authStore.getUser();
  if (user && user.id) {
    return Number(user.id);
  }

  const token = authStore.getToken();
  if (token) {
    const payload = decodeJwtPayload(token);
    const extractedId = (payload?.userId as number | undefined) || (payload?.id as number | undefined);
    if (extractedId) {
      return Number(extractedId);
    }
  }

  const directId = localStorage.getItem('userId');
  if (directId && !isNaN(Number(directId))) {
    return Number(directId);
  }

  return null;
};

export const setCurrentUserId = (id: number): void => {
  localStorage.setItem('userId', String(id));
};

const buildPlantFormData = (
  data: CreatePlantInput,
  options: { includeUserId?: boolean; includeEmptyTextFields?: boolean } = {}
): FormData => {
  const formData = new FormData();
  formData.append('plantName', data.plantName.trim());

  const trimmedLocation = data.location?.trim() ?? '';
  if (trimmedLocation || options.includeEmptyTextFields) {
    formData.append('location', trimmedLocation);
  }

  if (data.plantingDate) {
    formData.append('plantingDate', data.plantingDate);
  }

  const trimmedNotes = data.notes?.trim() ?? '';
  if (trimmedNotes || options.includeEmptyTextFields) {
    formData.append('notes', trimmedNotes);
  }

  if (data.plantTypeId !== undefined) {
    formData.append('plantTypeId', String(data.plantTypeId));
  }
  if (data.healthStatus) {
    formData.append('healthStatus', data.healthStatus);
  }
  if (options.includeUserId) {
    const uid = getCurrentUserId();
    if (uid) formData.append('userId', String(uid));
  }
  if (data.image) {
    formData.append('image', data.image);
  }

  return formData;
};

export const gardenApiService = {
  /**
   * Lấy danh sách cây thuộc sở hữu của người dùng hiện tại (ưu tiên /user-plants/user/{id}/plants để tương thích luồng chẩn đoán)
   */
  getUserPlants: async (userId?: number, options?: { throwOnError?: boolean }): Promise<PlantDTO[]> => {
    try {
      const uid = userId !== undefined ? userId : getCurrentUserId();
      if (uid) {
        try {
          const response = await apiClient.get<PlantDTO[]>(`/user-plants/user/${uid}/plants`);
          // Mảng rỗng vẫn là kết quả hợp lệ; không để endpoint dự phòng lỗi
          // biến một vườn trống thành lỗi tải dữ liệu.
          if (Array.isArray(response.data)) {
            return response.data.filter((plant) => !plant.isDeleted);
          }
        } catch {
          // Thử endpoint dùng token khi endpoint theo userId thất bại.
        }
      }
      // Mặc định gọi /user-plants/my-plants, server tự trích xuất người dùng từ token.
      const response = await apiClient.get<PlantDTO[]>('/user-plants/my-plants');
      if (!Array.isArray(response.data)) throw new Error('Dữ liệu danh sách cây không hợp lệ.');
      return response.data.filter((plant) => !plant.isDeleted);
    } catch (error) {
      // Màn chẩn đoán cần phân biệt lỗi mạng với một vườn thực sự rỗng.
      if (options?.throwOnError) throw error;
      console.warn('Không thể lấy danh sách cây của người dùng:', error);
      return [];
    }
  },

  /**
   * Lấy danh sách cây của người dùng hiện tại trực tiếp theo JWT token (/user-plants/my-plants, đồng nhất với Trang chủ)
   */
  getMyPlants: async (): Promise<PlantDTO[]> => {
    try {
      const response = await apiClient.get<PlantDTO[]>('/user-plants/my-plants');
      if (!Array.isArray(response.data)) return [];
      return response.data.filter((plant) => !plant.isDeleted);
    } catch (error) {
      console.warn('Không thể lấy danh sách cây từ /user-plants/my-plants:', error);
      return [];
    }
  },

  /**
   * Lấy toàn bộ cây trong cẩm nang hệ thống
   */
  getAllSystemPlants: async (): Promise<PlantDTO[]> => {
    const response = await apiClient.get<PlantDTO[]>('/plants');
    return response.data || [];
  },

  /**
   * Lấy toàn bộ lịch chăm sóc hoặc lọc theo cây
   */
  getCareSchedules: async (plantId?: number): Promise<CareScheduleDTO[]> => {
    const params = plantId ? { plantId } : undefined;
    const response = await apiClient.get<CareScheduleDTO[]>('/care-schedule', { params });
    return response.data || [];
  },

  /**
   * Tạo lịch chăm sóc mới cho cây
   */
  createCareSchedule: async (data: {
    plantId: number;
    intervalDay: number;
    reminderTime: string;
    dosageNotes?: string;
    nextDueDate: string;
    isActive: boolean;
  }): Promise<CareScheduleDTO> => {
    const response = await apiClient.post<CareScheduleDTO>('/care-schedule', data);
    return response.data;
  },

  /**
   * Cập nhật lịch chăm sóc
   */
  updateCareSchedule: async (
    id: number,
    data: Partial<CareScheduleDTO>
  ): Promise<CareScheduleDTO> => {
    const response = await apiClient.put<CareScheduleDTO>(`/care-schedule/${id}`, data);
    return response.data;
  },

  /**
   * Xóa lịch chăm sóc
   */
  deleteCareSchedule: async (id: number): Promise<void> => {
    await apiClient.delete(`/care-schedule/${id}`);
  },

  /**
   * Lấy toàn bộ nhật ký chăm sóc của người dùng hiện tại
   */
  getAllCareLogs: async (): Promise<CareLogDTO[]> => {
    const response = await apiClient.get<CareLogDTO[]>('/care-logs');
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * Lấy nhật ký chăm sóc theo lịch
   */
  getCareLogsBySchedule: async (careScheduleId: number): Promise<CareLogDTO[]> => {
    const response = await apiClient.get<CareLogDTO[]>('/care-logs/schedule', {
      params: { careScheduleId },
    });
    return response.data || [];
  },

  /**
   * Ghi nhận đã thực hiện chăm sóc cây (tưới nước, bón phân...)
   */
  createCareLog: async (data: {
    careScheduleId: number;
    performedAt: string;
    healthNote?: string;
    logImageUrl?: string;
  }): Promise<CareLogDTO> => {
    const response = await apiClient.post<CareLogDTO>('/care-logs', data);
    return response.data;
  },

  /**
   * Xóa nhật ký chăm sóc (dùng khi hoàn tác thao tác đánh dấu hoàn thành nhầm)
   */
  deleteCareLog: async (id: number): Promise<void> => {
    await apiClient.delete(`/care-logs/${id}`);
  },

  /**
   * Tạo cây mới và tự động liên kết vào vườn của người dùng
   */
  createPlant: async (data: CreatePlantInput): Promise<PlantDTO> => {
    const formData = buildPlantFormData(data, { includeUserId: true });
    const response = await apiClient.post<PlantDTO>('/plants', formData);
    return response.data;
  },

  /**
   * Cập nhật thông tin cây trồng (giữ nguyên ảnh cũ nếu không gửi image mới)
   */
  updatePlant: async (plantId: number, data: UpdatePlantInput): Promise<PlantDTO> => {
    const formData = buildPlantFormData(data, { includeEmptyTextFields: true });
    const response = await apiClient.put<PlantDTO>(`/plants/${plantId}`, formData);
    return response.data;
  },

  /**
   * Xóa mềm cây khỏi vườn người dùng
   */
  deletePlant: async (plantId: number): Promise<void> => {
    await apiClient.delete(`/plants/${plantId}`);
  },

  /**
   * Lấy danh mục các loại cây trồng (Plant Types)
   */
  getPlantTypes: async (): Promise<PlantTypeDTO[]> => {
    const response = await apiClient.get<PlantTypeDTO[]>('/plant-types');
    return response.data || [];
  },

  /**
   * Thêm cây vào vườn người dùng
   */
  addUserPlant: async (
    plantId: number,
    healthStatus: 'HEALTHY' | 'MONITORING' | 'DISEASED' = 'HEALTHY',
    userId?: number
  ): Promise<UserPlantDTO> => {
    const uid = userId || getCurrentUserId();
    const response = await apiClient.post<UserPlantDTO>('/user-plants', {
      userId: uid,
      plantId,
      healthStatus,
    });
    return response.data;
  },

  /**
   * Xóa cây khỏi vườn người dùng
   */
  removeUserPlant: async (plantId: number, userId?: number): Promise<void> => {
    const uid = userId || getCurrentUserId();
    await apiClient.delete(`/user-plants/${uid}/${plantId}`, {
      data: { userId: uid, plantId, healthStatus: 'HEALTHY' },
    });
  },

  /**
   * Cập nhật trạng thái sức khỏe cây trong vườn người dùng
   */
  updateUserPlantHealth: async (
    plantId: number,
    healthStatus: 'HEALTHY' | 'MONITORING' | 'DISEASED',
    userId?: number
  ): Promise<UserPlantDTO> => {
    const uid = userId || getCurrentUserId();
    if (!uid) {
      throw new Error('Người dùng chưa đăng nhập');
    }
    const response = await apiClient.put<UserPlantDTO>(`/user-plants/${uid}/${plantId}`, {
      userId: uid,
      plantId,
      healthStatus,
    });
    return response.data;
  },

  /**
   * Chẩn đoán bệnh cây qua AI Vision
   */
  diagnosePlant: async (
    imageFile: File | File[],
    plantId?: number,
    saveToProfile = false,
    signal?: AbortSignal
  ): Promise<DiagnosisResponseDTO> => {
    const formData = buildDiagnosisFormData(imageFile, plantId, saveToProfile);
    const response = await apiClient.post<DiagnosisResponseDTO>('/ai/diagnose', formData, {
      timeout: 60000,
      signal,
    });
    return response.data;
  },

  /**
   * Lấy lịch sử chẩn đoán AI của người dùng
   */
  getDiagnosisHistory: async (page = 0, size = 10): Promise<{ content: AIDiagnosisHistoryItemDTO[]; totalElements: number }> => {
    const response = await apiClient.get('/ai/history', {
      params: { page, size },
    });
    return response.data;
  },

  /**
   * Tham vấn Bác sĩ AI (Groq) cho ca bệnh
   */
  consultGemini: async (historyId: number, signal?: AbortSignal): Promise<DiagnosisResponseDTO> => {
    const response = await apiClient.post<DiagnosisResponseDTO>(`/ai/history/${historyId}/consult-gemini`, undefined, { signal });
    return response.data;
  },

  /**
   * Xem chi tiết một lần chẩn đoán theo ID
   */
  getDiagnosisDetail: async (historyId: number, signal?: AbortSignal): Promise<DiagnosisResponseDTO> => {
    const response = await apiClient.get<DiagnosisResponseDTO>(`/ai/history/${historyId}`, { signal });
    return response.data;
  },

  /**
   * Lưu chính thức ca chẩn đoán vào hồ sơ cá nhân và gắn vào cây trồng
   */
  saveHistoryToProfile: async (historyId: number, plantId?: number): Promise<DiagnosisResponseDTO> => {
    const params = plantId && Number(plantId) > 0 ? { plantId } : undefined;
    const response = await apiClient.put<DiagnosisResponseDTO>(`/ai/history/${historyId}/save`, null, {
      params,
    });
    return response.data;
  },

  /**
   * Liên kết ca chẩn đoán với cây trong vườn và cập nhật trạng thái sức khỏe
   */
  linkPlantToHistory: async (historyId: number, plantId: number): Promise<DiagnosisResponseDTO> => {
    const response = await apiClient.put<DiagnosisResponseDTO>(`/ai/history/${historyId}/link-plant`, null, {
      params: { plantId },
    });
    return response.data;
  },

  /**
   * Gửi phản hồi đánh giá độ chính xác chẩn đoán AI
   */
  submitFeedback: async (data: {
    diagnosisHistoryId: number;
    feedbackType?: 'INCORRECT_DISEASE' | 'WRONG_PLANT_TYPE' | 'UNCLEAR_IMAGE' | 'TREATMENT_INEFFECTIVE' | 'OTHER';
    userComment?: string;
    isAccurate: boolean;
  }): Promise<any> => {
    const response = await apiClient.post('/ai/feedback', data);
    return response.data;
  },

  /**
   * Cập nhật trạng thái sức khỏe cho cây của người dùng
   */
  updatePlantHealthStatus: async (
    plantId: number,
    healthStatus: 'HEALTHY' | 'MONITORING' | 'DISEASED'
  ): Promise<void> => {
    const uid = getCurrentUserId();
    if (uid) {
      try {
        await apiClient.put(`/user-plants/${uid}/${plantId}`, {
          userId: uid,
          plantId,
          healthStatus,
        });
        return;
      } catch (err) {
        console.warn('Cập nhật user-plants thất bại, thử endpoint /plants:', err);
      }
    }
    const formData = new FormData();
    formData.append('healthStatus', healthStatus);
    await apiClient.put(`/plants/${plantId}`, formData);
  },

  /**
   * Lấy thông tin chi tiết của một bệnh theo diseaseCode
   */
  getDiseaseByCode: async (diseaseCode: string): Promise<any> => {
    const response = await apiClient.get(`/disease/${encodeURIComponent(diseaseCode)}`);
    return response.data;
  },
};
