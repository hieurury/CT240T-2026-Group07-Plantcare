import type { DiseaseGuideCard } from "./plantGuide";
import type { DiseaseDetail } from "./plantGuideDetail";

// Thẻ bệnh cộng phần chi tiết, dựng từ GET /disease/{diseaseCode} bằng diseaseMapper.
export type DiseaseGuideResponse = DiseaseGuideCard & { detail: DiseaseDetail };
