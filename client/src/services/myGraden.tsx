import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api';

// Bật cờ mock data để dùng mock data trước theo yêu cầu của bạn
const USE_MOCK = true;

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

// Mock data mẫu dùng trước theo yêu cầu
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
    createdAt: '2026-10-12',
    updatedAt: '2026-10-12',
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
    createdAt: '2026-10-12',
    updatedAt: '2026-10-12',
  },
  {
    id: 4,
    plantName: 'Cây Bàng Singapore',
    plantingDate: '2026-07-20',
    location: 'Phòng khách - Cạnh sofa',
    imageUrl: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
    notes: 'Lá to bản xanh bóng, cần ánh sáng tán xạ mạnh, lau bụi mặt lá thường xuyên.',
    isDeleted: false,
    plantTypeId: 1,
    createdAt: '2026-10-12',
    updatedAt: '2026-10-12',
  },
  {
    id: 5,
    plantName: 'Cây Lan Ý',
    plantingDate: '2026-09-10',
    location: 'Ban công râm mát',
    imageUrl: 'https://images.unsplash.com/photo-1593691509543-c55fb32e7355?auto=format&fit=crop&w=600&q=80',
    notes: 'Hoa trắng thanh khiết, lọc bụi mịn và formaldehyde, giữ ẩm đất đều đặn.',
    isDeleted: false,
    plantTypeId: 1,
    createdAt: '2026-10-12',
    updatedAt: '2026-10-12',
  },
  {
    id: 6,
    plantName: 'Cây Trầu Bà Thanh Xuân',
    plantingDate: '2026-06-05',
    location: 'Hiên nhà trước cửa chính',
    imageUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=600&q=80',
    notes: 'Tán lá xòe rộng sang trọng, ưa độ ẩm cao, tránh nắng gắt trưa hè.',
    isDeleted: false,
    plantTypeId: 1,
    createdAt: '2026-10-12',
    updatedAt: '2026-10-12',
  },
];

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
  };
};

export const getCurrentUserId = (): number => {
  const directId = localStorage.getItem('userId');
  if (directId && !isNaN(Number(directId))) {
    return Number(directId);
  }

  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const parsed = JSON.parse(userStr);
      if (parsed && parsed.id) {
        return Number(parsed.id);
      }
    }
  } catch {
    // Ignore JSON parse error
  }

  return 28;
};

export const gardenService = {
  // Trả về mock data trước theo yêu cầu
  getUserPlants: async (userId?: number): Promise<Plant[]> => {
    if (USE_MOCK) {
      // Giả lập độ trễ mạng ngắn 150ms để hiệu ứng animation GSAP chạy mượt mà
      await new Promise((resolve) => setTimeout(resolve, 150));
      return MOCK_USER_PLANTS;
    }

    const uid = userId || getCurrentUserId();
    const response = await axios.get<Plant[]>(
      `${API_BASE_URL}/user-plants/user/${uid}/plants`,
      getAuthHeaders()
    );
    return response.data;
  },
};
