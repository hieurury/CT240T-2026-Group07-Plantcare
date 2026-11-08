import { apiClient } from "./apiClient";
import type { GuideCardData } from "../types/plantGuide";
import type { GuideDetailResponse } from "../types/plantGuideApi";

// Cẩm nang là API công khai: khách chưa đăng nhập vẫn gọi được.
export const guideService = {
  /** GET /guides: toàn bộ thẻ cẩm nang (không kèm detail) */
  getGuides: async (): Promise<GuideCardData[]> => {
    const response = await apiClient.get<GuideCardData[]>("/guides");
    return Array.isArray(response.data) ? response.data : [];
  },

  /** GET /guides/{id}: thẻ kèm detail; id không tồn tại thì BE trả 404 */
  getGuide: async (id: string): Promise<GuideDetailResponse> => {
    const response = await apiClient.get<GuideDetailResponse>(
      `/guides/${encodeURIComponent(id)}`,
    );
    return response.data;
  },
};
