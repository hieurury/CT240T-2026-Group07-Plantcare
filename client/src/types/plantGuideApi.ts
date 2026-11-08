import type { CareGuideCard, DiseaseGuideCard } from "./plantGuide";
import type { CareGuideDetail, DiseaseDetail } from "./plantGuideDetail";

// Phản hồi GET /guides/{id}: các trường của thẻ cộng detail (GET /guides chỉ trả thẻ, không có detail).
export type DiseaseGuideResponse = DiseaseGuideCard & { detail: DiseaseDetail };

export type CareGuideResponse = CareGuideCard & { detail: CareGuideDetail };

export type GuideDetailResponse = DiseaseGuideResponse | CareGuideResponse;
