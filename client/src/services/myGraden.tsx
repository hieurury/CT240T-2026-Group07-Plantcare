import { apiClient } from './apiClient';
import { authStore } from '../store/authStore';

export interface Plant {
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

export const MOCK_USER_PLANTS: Plant[] = [
  {
    id: 2,
    plantName: 'Cây Kim Tiền',
    plantingDate: '2026-08-15',
    location: 'Phòng làm việc - Bàn góc',
    imageUrl: 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?auto=format&fit=crop&w=600&q=80',
    notes: 'Cây phong thủy hút tài lộc, tưới nước 1-2 lần/tuần, chịu hạn rất tốt.',
    isDeleted: false,
    plantTypeId: 1,
  },
  {
    id: 3,
    plantName: 'Cây Lưỡi Hổ',
    plantingDate: '2026-09-01',
    location: 'Phòng ngủ - Cạnh tủ sách',
    imageUrl: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bf6?auto=format&fit=crop&w=600&q=80',
    notes: 'Lọc khí độc ban đêm, ưa bóng râm nhẹ, rất dễ chăm sóc.',
    isDeleted: false,
    plantTypeId: 1,
  },
];

import { decodeJwtPayload } from '../utils/token';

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

export const gardenService = {
  // Lấy danh sách cây thực tế từ Server API
  getUserPlants: async (userId?: number): Promise<Plant[]> => {
    const uid = userId !== undefined ? userId : getCurrentUserId();
    if (!uid) {
      return [];
    }

    try {
      const response = await apiClient.get<Plant[]>(`/user-plants/user/${uid}/plants`);
      return Array.isArray(response.data) ? response.data : [];
    } catch {
      return [];
    }
  },
};
