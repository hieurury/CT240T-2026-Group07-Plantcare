import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../services/apiClient";
import { guideService } from "../services/guideService";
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
  | { status: "loading" }
  | { status: "error"; message: string; retry: () => void }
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

// Kết quả đã tải xong (khác "loading"); lỗi chưa có retry vì retry gắn khi hook trả về.
type SettledOutcome =
  | Exclude<PlantGuideDetailResult, { status: "loading" | "error" }>
  | { status: "error"; message: string };

const resolveRelated = (ids: string[], cards: GuideCardData[]) =>
  ids
    .map((relatedId) => cards.find((card) => card.id === relatedId))
    .filter((card): card is GuideCardData => card !== undefined);

const loadDetail = async (id: string): Promise<SettledOutcome> => {
  try {
    // Mục liên quan chỉ là phần phụ: tải danh sách lỗi thì vẫn hiện bài, chỉ ẩn mục liên quan.
    const [response, cards] = await Promise.all([
      guideService.getGuide(id),
      guideService.getGuides().catch((): GuideCardData[] => []),
    ]);

    if (response.kind === "disease") {
      const { detail, ...item } = response;
      return {
        status: "disease",
        item,
        detail,
        related: resolveRelated(detail.relatedIds, cards),
      };
    }

    const { detail, ...item } = response;
    return {
      status: "care",
      item,
      detail,
      related: resolveRelated(detail.relatedIds, cards),
    };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return { status: "not-found" };
    }
    return { status: "error", message: getErrorMessage(error) };
  }
};

/**
 * Lấy dữ liệu trang chi tiết theo id (slug) trên URL từ GET /guides/{id}.
 * 404 nghĩa là không có bài; lỗi khác (mất mạng, BE tắt...) trả về "error" kèm retry.
 */
export default function usePlantGuideDetail(
  id: string | undefined,
): PlantGuideDetailResult {
  const [reloadKey, setReloadKey] = useState(0);
  const [settled, setSettled] = useState<{
    key: string;
    outcome: SettledOutcome;
  } | null>(null);

  // Đổi id hoặc bấm Thử lại thì khóa đổi, kết quả cũ không còn khớp nên tự về "loading".
  const requestKey = `${id ?? ""}#${reloadKey}`;

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    loadDetail(id).then((outcome) => {
      if (!cancelled) setSettled({ key: requestKey, outcome });
    });
    return () => {
      cancelled = true;
    };
  }, [id, requestKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  if (!id) return { status: "not-found" };
  if (!settled || settled.key !== requestKey) return { status: "loading" };
  if (settled.outcome.status === "error") {
    return { status: "error", message: settled.outcome.message, retry };
  }
  return settled.outcome;
}
