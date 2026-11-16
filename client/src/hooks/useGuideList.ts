import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../services/apiClient";
import { guideService } from "../services/guideService";
import type { GuideCardData } from "../types/plantGuide";
import { toDiseaseCard } from "../utils/diseaseMapper";
import { hasCareGuide, toCareCard } from "../utils/plantTypeMapper";

export type GuideListState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "ready"; items: GuideCardData[] };

/**
 * Thẻ bệnh lấy từ GET /disease, thẻ chăm sóc lấy từ GET /plant-types (chỉ loại cây có crop_code,
 * tức 14 loại chuẩn). Một nguồn lỗi thì vẫn hiện nguồn còn lại; cả hai lỗi mới báo lỗi.
 * Lọc, sắp xếp, phân trang do usePlantGuide làm ở client.
 */
const loadCards = async (): Promise<GuideCardData[]> => {
  const [diseases, plantTypes] = await Promise.allSettled([
    guideService.getDiseases(),
    guideService.getPlantTypes(),
  ]);

  if (diseases.status === "rejected" && plantTypes.status === "rejected") {
    throw diseases.reason;
  }

  const diseaseCards =
    diseases.status === "fulfilled" ? diseases.value.map(toDiseaseCard) : [];
  const careCards =
    plantTypes.status === "fulfilled"
      ? plantTypes.value.filter(hasCareGuide).map(toCareCard)
      : [];

  return [...diseaseCards, ...careCards];
};

export default function useGuideList() {
  const [state, setState] = useState<GuideListState>({ phase: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadCards()
      .then((items) => {
        if (!cancelled) setState({ phase: "ready", items });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ phase: "error", message: getErrorMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  /** Thử lại sau lỗi: quay về trạng thái đang tải. */
  const retry = useCallback(() => {
    setState({ phase: "loading" });
    setReloadKey((key) => key + 1);
  }, []);

  return { state, retry };
}
