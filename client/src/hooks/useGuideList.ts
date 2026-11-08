import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../services/apiClient";
import { guideService } from "../services/guideService";
import type { GuideCardData } from "../types/plantGuide";

export type GuideListState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "ready"; items: GuideCardData[] };

/** Tải toàn bộ thẻ cẩm nang từ GET /guides; lọc, sắp xếp, phân trang do usePlantGuide làm ở client. */
export default function useGuideList() {
  const [state, setState] = useState<GuideListState>({ phase: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    guideService
      .getGuides()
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
