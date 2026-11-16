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
import type { DiseaseApiResponse } from "../types/diseaseApi";
import { toDiseaseCard, toDiseaseGuide } from "../utils/diseaseMapper";
import { hasCareGuide, toCareGuide, toCareId } from "../utils/plantTypeMapper";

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

const isNotFound = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 404;

// Cẩm nang chăm sóc: id trên URL là crop_code viết thường, dựng từ GET /plant-types.
// Trả về null khi không có loại cây nào khớp để loadDetail thử tiếp với mã bệnh.
const loadCare = async (id: string): Promise<SettledOutcome | null> => {
  const plantTypes = await guideService.getPlantTypes();
  const match = plantTypes
    .filter(hasCareGuide)
    .find((type) => toCareId(type.cropCode) === id.toLowerCase());
  if (!match) return null;

  const { item, detail, related } = toCareGuide(match, plantTypes);
  return { status: "care", item, detail, related };
};

// Bệnh: GET /disease/{diseaseCode}. Bệnh liên quan (nếu đã biên soạn) là diseaseCode, tra trong danh sách bệnh;
// tải danh sách lỗi thì vẫn hiện bài, chỉ ẩn mục liên quan.
const loadDisease = async (diseaseCode: string): Promise<SettledOutcome> => {
  const [api, diseases] = await Promise.all([
    guideService.getDisease(diseaseCode),
    guideService.getDiseases().catch((): DiseaseApiResponse[] => []),
  ]);
  const { detail, ...item } = toDiseaseGuide(api);
  const cards: GuideCardData[] = diseases.map(toDiseaseCard);
  return { status: "disease", item, detail, related: resolveRelated(detail.relatedIds, cards) };
};

const loadDetail = async (id: string): Promise<SettledOutcome> => {
  try {
    // Không khớp loại cây nào thì id là mã bệnh: thử tiếp /disease (404 ở đó nghĩa là not-found).
    return (await loadCare(id)) ?? (await loadDisease(id));
  } catch (error) {
    if (isNotFound(error)) return { status: "not-found" };
    return { status: "error", message: getErrorMessage(error) };
  }
};

/**
 * Lấy dữ liệu trang chi tiết theo id trên URL: crop_code viết thường (GET /plant-types) cho
 * cẩm nang chăm sóc, diseaseCode (GET /disease/{code}) cho bệnh.
 * Không có bài nào khớp là "not-found"; lỗi khác (mất mạng, BE tắt...) trả về "error" kèm retry.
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
