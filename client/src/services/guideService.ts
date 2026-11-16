import axios from "axios";
import { API_BASE_URL } from "./apiClient";
import type { DiseaseApiResponse } from "../types/diseaseApi";
import type { PlantTypeApiResponse } from "../types/plantTypeApi";

// Cẩm nang là API công khai nên dùng client riêng, KHÔNG gắn token và không qua interceptor 401
// của apiClient: nếu token trong máy đã hỏng (BE từ chối), apiClient sẽ xóa phiên và đá người
// dùng sang trang đăng nhập dù trang này không cần đăng nhập.
const publicClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

export const guideService = {
  /**
   * GET /disease: toàn bộ bệnh, không lọc severityLevel vì trang hiển thị cả 3 mức độ
   * và lọc/sắp xếp ở client.
   */
  getDiseases: async (): Promise<DiseaseApiResponse[]> => {
    const response = await publicClient.get<DiseaseApiResponse[]>("/disease");
    return Array.isArray(response.data) ? response.data : [];
  },

  /** GET /disease/{diseaseCode}: một bệnh; mã không tồn tại thì BE trả 404 */
  getDisease: async (diseaseCode: string): Promise<DiseaseApiResponse> => {
    const response = await publicClient.get<DiseaseApiResponse>(
      `/disease/${encodeURIComponent(diseaseCode)}`,
    );
    return response.data;
  },

  /**
   * GET /plant-types: danh mục loại cây. Thẻ và trang chi tiết Cẩm nang chăm sóc dựng từ đây
   * (payload.guide + các khóa chăm sóc dùng chung với AI), không còn bảng guide_articles riêng.
   */
  getPlantTypes: async (): Promise<PlantTypeApiResponse[]> => {
    const response = await publicClient.get<PlantTypeApiResponse[]>("/plant-types");
    return Array.isArray(response.data) ? response.data : [];
  },
};
