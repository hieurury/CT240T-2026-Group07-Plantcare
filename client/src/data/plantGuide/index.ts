import type {
  CareGuideCard,
  DiseaseGuideCard,
  GuideCardData,
} from "../../types/plantGuide";
import type {
  CareGuideDetail,
  DiseaseDetail,
} from "../../types/plantGuideDetail";
import { buildBasicCareDetail, buildBasicDiseaseDetail } from "./basicDetails";
import { AQUATIC_GUIDES } from "./cards/aquatic";
import { BONSAI_GUIDES } from "./cards/bonsai";
import { DISEASE_GUIDES } from "./cards/diseases";
import { FRUIT_GUIDES } from "./cards/fruit";
import { INDOOR_GUIDES } from "./cards/indoor";
import { SUCCULENT_GUIDES } from "./cards/succulent";
import { CARE_GUIDE_DETAILS } from "./details/careDetails";
import { DISEASE_DETAILS } from "./details/diseaseDetails";

// Data pack Cẩm nang cây trồng (task 2.2). BE chưa có endpoint cẩm nang
// (Disease/PlantType không chứa nội dung này) nên dữ liệu tĩnh nằm ở FE.
// Mỗi thẻ có id và publishedAt cố định; danh sách xếp mới nhất trước theo publishedAt.
export const PLANT_GUIDE: GuideCardData[] = [
  ...DISEASE_GUIDES,
  ...INDOOR_GUIDES,
  ...SUCCULENT_GUIDES,
  ...BONSAI_GUIDES,
  ...AQUATIC_GUIDES,
  ...FRUIT_GUIDES,
].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

const RELATED_LIMIT = 3;

/** Ưu tiên mục cùng loại và cùng danh mục, sau đó tới mục cùng loại khác. */
function pickRelatedIds(card: GuideCardData): string[] {
  const sameKind = PLANT_GUIDE.filter(
    (item) => item.kind === card.kind && item.id !== card.id,
  );
  const sameCategory = sameKind.filter((item) => item.category === card.category);
  const others = sameKind.filter((item) => item.category !== card.category);

  return [...sameCategory, ...others].slice(0, RELATED_LIMIT).map((item) => item.id);
}

/** Chi tiết biên soạn riêng nếu có, nếu không chỉ dùng dữ liệu của thẻ (các phần còn lại để trống). */
export const getDiseaseDetail = (card: DiseaseGuideCard): DiseaseDetail =>
  DISEASE_DETAILS[card.id] ?? buildBasicDiseaseDetail(card, pickRelatedIds(card));

export const getCareGuideDetail = (card: CareGuideCard): CareGuideDetail =>
  CARE_GUIDE_DETAILS[card.id] ?? buildBasicCareDetail(card, pickRelatedIds(card));
