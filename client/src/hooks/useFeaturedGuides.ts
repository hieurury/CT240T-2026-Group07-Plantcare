import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../services/apiClient";
import { guideService } from "../services/guideService";
import type { CareGuideCard, GuideCardData } from "../types/plantGuide";
import { hasCareGuide, toCareCard } from "../utils/plantTypeMapper";

export type FeaturedGuidesState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "ready"; items: CareGuideCard[] };

/**
 * Chọn bài chăm sóc nổi bật: ưu tiên bài mới nhất, mỗi nhóm cây tối đa một bài cho đa dạng;
 * thiếu nhóm thì bổ sung bằng các bài mới nhất còn lại.
 */
export const pickFeaturedGuides = (
  cards: GuideCardData[],
  count: number,
): CareGuideCard[] => {
  const care = cards
    .filter((card): card is CareGuideCard => card.kind === "care")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const picked: CareGuideCard[] = [];
  const usedCategories = new Set<string>();

  for (const card of care) {
    if (picked.length === count) break;
    if (usedCategories.has(card.category)) continue;
    usedCategories.add(card.category);
    picked.push(card);
  }

  for (const card of care) {
    if (picked.length === count) break;
    if (!picked.includes(card)) picked.push(card);
  }

  return picked;
};

/** Cẩm nang nổi bật cho trang chủ, lấy từ GET /plant-types (API công khai, không cần đăng nhập). */
export default function useFeaturedGuides(count = 4) {
  const [state, setState] = useState<FeaturedGuidesState>({ phase: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    guideService
      .getPlantTypes()
      .then((plantTypes) => {
        if (!cancelled) {
          const cards = plantTypes.filter(hasCareGuide).map(toCareCard);
          setState({ phase: "ready", items: pickFeaturedGuides(cards, count) });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ phase: "error", message: getErrorMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [count, reloadKey]);

  /** Thử lại sau lỗi: quay về trạng thái đang tải. */
  const retry = useCallback(() => {
    setState({ phase: "loading" });
    setReloadKey((key) => key + 1);
  }, []);

  return { state, retry };
}
