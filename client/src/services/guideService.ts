import axios from "axios";
import { API_BASE_URL } from "./apiClient";
import type { DiseaseApiResponse } from "../types/diseaseApi";
import type { GuideCardData } from "../types/plantGuide";
import type { GuideDetailResponse } from "../types/plantGuideApi";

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

  /** GET /guides: toàn bộ thẻ cẩm nang (không kèm detail) */
  getGuides: async (): Promise<GuideCardData[]> => {
    const response = await publicClient.get<GuideCardData[]>("/guides");
    return Array.isArray(response.data) ? response.data : [];
  },

  /** GET /guides/{id}: thẻ kèm detail; id không tồn tại thì BE trả 404 */
  getGuide: async (id: string): Promise<GuideDetailResponse> => {
    const response = await publicClient.get<GuideDetailResponse>(
      `/guides/${encodeURIComponent(id)}`,
    );
    return response.data;
  },
};
