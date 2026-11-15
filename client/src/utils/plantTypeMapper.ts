import type {
  CareGuideCard,
  GuideCategory,
  GuideFootnote,
  GuideTag,
} from "../types/plantGuide";
import type { CareGuideDetail, DetailInfoRow } from "../types/plantGuideDetail";
import type { PlantTypeApiResponse } from "../types/plantTypeApi";

const DEFAULT_CATEGORY: GuideCategory = "vegetable";
const DEFAULT_TAG: GuideTag = { label: "Cây trồng", icon: "leaf" };
const DEFAULT_FOOTNOTE: GuideFootnote = { text: "", icon: "water", tone: "default" };

/** Id thẻ chăm sóc trên URL: crop_code viết thường (TOMATO -> tomato). */
export const toCareId = (cropCode: string): string => cropCode.toLowerCase();

/** Chỉ loại cây có crop_code (14 loại chuẩn) mới có trang Cẩm nang chăm sóc. */
export const hasCareGuide = (
  api: PlantTypeApiResponse,
): api is PlantTypeApiResponse & { cropCode: string } => Boolean(api.cropCode);

/** Thẻ danh sách Cẩm nang của một loại cây. */
export const toCareCard = (
  api: PlantTypeApiResponse & { cropCode: string },
): CareGuideCard => {
  const guide = api.payload?.guide;
  return {
    id: toCareId(api.cropCode),
    plantTypeId: api.id,
    kind: "care",
    title: api.commonName,
    scientificName: api.scienificName ?? "",
    metaNote: guide?.metaNote ?? "",
    category: guide?.category ?? DEFAULT_CATEGORY,
    imageUrl: api.defaultImageUrl ?? "",
    imageAlt: guide?.imageAlt ?? api.commonName,
    tag: guide?.tag ?? DEFAULT_TAG,
    summary: guide?.summary ?? api.description ?? "",
    footnote: guide?.footnote ?? DEFAULT_FOOTNOTE,
    publishedAt: api.updatedAt ?? api.createdAt ?? "",
  };
};

const nonEmpty = (text: string | undefined): text is string => Boolean(text?.trim());

/** Trang chi tiết của một loại cây: thẻ, phần chi tiết và các thẻ liên quan (nếu còn tồn tại). */
export const toCareGuide = (
  api: PlantTypeApiResponse & { cropCode: string },
  all: PlantTypeApiResponse[],
): { item: CareGuideCard; detail: CareGuideDetail; related: CareGuideCard[] } => {
  const payload = api.payload ?? {};
  const guide = payload.guide;
  const quick = payload.quickParameters ?? {};

  const careFacts: CareGuideDetail["careFacts"] = [
    { icon: "sun" as const, label: "Ánh sáng", value: quick.light },
    { icon: "droplet" as const, label: "Tưới nước", value: quick.watering },
    { icon: "thermo" as const, label: "Nhiệt độ", value: quick.temperature },
    { icon: "sprout" as const, label: "Đất trồng", value: quick.soil },
  ]
    .filter((fact) => nonEmpty(fact.value))
    .map((fact) => ({ ...fact, value: fact.value as string }));

  const byCode = new Map(all.filter(hasCareGuide).map((type) => [type.cropCode, type]));
  const related = (guide?.relatedCropCodes ?? [])
    .map((code) => byCode.get(code))
    .filter((type): type is PlantTypeApiResponse & { cropCode: string } => type !== undefined)
    .map(toCareCard);

  const schedule: DetailInfoRow[] = (payload.careSchedule ?? []).map((value, index) => ({
    label: `Bước ${index + 1}`,
    value,
  }));

  const detail: CareGuideDetail = {
    id: toCareId(api.cropCode),
    description: api.description ?? "",
    careFacts,
    careTopics: guide?.careTopics ?? [],
    commonIssues: payload.commonIssues ?? [],
    safetyNote: payload.safetyNotes?.join(" ") || undefined,
    schedule,
    infoRows: guide?.infoRows ?? [],
    relatedIds: related.map((card) => card.id),
  };

  return { item: toCareCard(api), detail, related };
};
