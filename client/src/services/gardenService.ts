import { apiClient } from './apiClient';
import { authStore } from '../store/authStore';

export interface PlantDTO {
  id: number;
  plantName: string;
  plantingDate?: string;
  location?: string;
  imageUrl?: string;
  notes?: string;
  isDeleted?: boolean;
  plantTypeId?: number;
  createdAt?: string;
  updatedAt?: string;
}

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
}

export interface UserPlantDTO {
  userId: number;
  plantId: number;
  plantName: string;
  healthStatus?: 'HEALTHY' | 'NEED_CARE' | 'DISEASED' | null;
}

/**
 * Trả về ID của user hiện tại đang đăng nhập.
 * Ưu tiên:
 * 1. Giá trị lưu trong localStorage 'userId'
 * 2. Lấy từ authStore nếu có
 * 3. Fallback mặc định về user demo 29 (hoặc 28)
 */
export const getCurrentUserId = (): number => {
  const directId = localStorage.getItem('userId');
  if (directId && !isNaN(Number(directId))) {
    return Number(directId);
  }

  const user = authStore.getUser();
  if (user && user.id) {
    return Number(user.id);
  }

  // Nếu user đăng nhập bằng user@plantcare.com thì id trong DB là 29
  if (user?.email === 'user@plantcare.com') {
    return 29;
  }

  return 29;
};

export const setCurrentUserId = (id: number): void => {
  localStorage.setItem('userId', String(id));
};

export const gardenApiService = {
  /**
   * Lấy danh sách cây thuộc sở hữu của người dùng hiện tại
   */
  getUserPlants: async (userId?: number): Promise<PlantDTO[]> => {
    const uid = userId || getCurrentUserId();
    try {
      const response = await apiClient.get<PlantDTO[]>(`/user-plants/user/${uid}/plants`);
      if (Array.isArray(response.data) && response.data.length > 0) {
        return response.data;
      }
    } catch {
      // Nếu user chưa có cây hoặc gặp lỗi phân quyền, fallback lấy danh sách cây hệ thống
    }

    try {
      const allPlants = await apiClient.get<PlantDTO[]>('/plants');
      return allPlants.data || [];
    } catch (error) {
      console.error('Không thể lấy danh sách cây:', error);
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
   * Thêm cây vào vườn người dùng
   */
  addUserPlant: async (
    plantId: number,
    healthStatus: 'HEALTHY' | 'NEED_CARE' | 'DISEASED' = 'HEALTHY',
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
};
