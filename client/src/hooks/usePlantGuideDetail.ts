import { useMemo } from "react";
import {
  getCareGuideDetail,
  getDiseaseDetail,
  PLANT_GUIDE,
} from "../data/plantGuide";
import type {
  CareGuideCard,
  DiseaseGuideCard,
  GuideCardData,
} from "../types/plantGuide";
import type {
  CareGuideDetail,
  DiseaseDetail,
} from "../types/plantGuideDetail";

export type PlantGuideDetailResult =
  | { status: "not-found" }
  | {
      status: "disease";
      item: DiseaseGuideCard;
      detail: DiseaseDetail;
      related: GuideCardData[];
    }
  | {
      status: "care";
      item: CareGuideCard;
      detail: CareGuideDetail;
      related: GuideCardData[];
    };

const findCard = (id: string) => PLANT_GUIDE.find((card) => card.id === id);

const resolveRelated = (ids: string[]) =>
  ids
    .map(findCard)
    .filter((card): card is GuideCardData => card !== undefined);

/**
 * Lấy dữ liệu trang chi tiết theo id (slug) trên URL, từ data pack tĩnh (src/data/plantGuide).
 */
export default function usePlantGuideDetail(
  id: string | undefined,
): PlantGuideDetailResult {
  return useMemo<PlantGuideDetailResult>(() => {
    const item = id ? findCard(id) : undefined;
    if (!item) return { status: "not-found" };

    if (item.kind === "disease") {
      const detail = getDiseaseDetail(item);
      return {
        status: "disease",
        item,
        detail,
        related: resolveRelated(detail.relatedIds),
      };
    }

    const detail = getCareGuideDetail(item);
    return {
      status: "care",
      item,
      detail,
      related: resolveRelated(detail.relatedIds),
    };
  }, [id]);
}
