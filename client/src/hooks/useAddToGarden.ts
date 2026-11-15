import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../services/apiClient";
import { gardenApiService } from "../services/gardenService";
import { useAuth } from "../store";
import type { CareGuideCard } from "../types/plantGuide";
import { guideImageToFile } from "../utils/guideImage";
import { normalizeVietnamese } from "../utils/text";

export type AddToGardenStatus = "idle" | "adding" | "added" | "exists" | "error";

const SIGN_IN_PATH = "/sign-in";

const isSameName = (a: string | undefined, b: string): boolean =>
  Boolean(a) && normalizeVietnamese((a ?? "").trim()) === normalizeVietnamese(b.trim());

const buildNotes = (item: CareGuideCard): string =>
  ["Thêm từ Cẩm nang cây trồng", item.scientificName.trim()].filter(Boolean).join(" · ");

/**
 * Thêm cây của bài cẩm nang vào "Vườn cây của tôi": POST /plants (cùng luồng với form "Thêm cây"),
 * backend tự gắn cây vào tài khoản đang đăng nhập (bảng user_plants).
 * Chưa đăng nhập thì chuyển sang trang đăng nhập và quay lại đúng bài này sau khi đăng nhập.
 * Cây cùng tên đã có trong vườn thì không thêm trùng.
 */
export default function useAddToGarden(item: CareGuideCard) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState<AddToGardenStatus>("idle");
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);

  // Mở bài khi cây đã có trong vườn: hiện sẵn trạng thái "đã có" thay vì cho thêm trùng.
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    gardenApiService.getUserPlants().then((plants) => {
      if (cancelled) return;
      if (plants.some((plant) => isSameName(plant.plantName, item.title))) {
        setStatus((current) => (current === "idle" ? "exists" : current));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, item.title]);

  const addToGarden = useCallback(async () => {
    if (!isAuthenticated) {
      navigate(SIGN_IN_PATH, { state: { from: location } });
      return;
    }
    if (inFlight.current) return;

    inFlight.current = true;
    setStatus("adding");
    setMessage("");
    try {
      const plants = await gardenApiService.getUserPlants();
      if (plants.some((plant) => isSameName(plant.plantName, item.title))) {
        setStatus("exists");
        return;
      }

      const image = await guideImageToFile(item.imageUrl, item.id);
      await gardenApiService.createPlant({
        plantName: item.title,
        notes: buildNotes(item),
        healthStatus: "HEALTHY",
        // Gắn đúng loại cây (plant_types) để AI chẩn đoán đọc đúng cẩm nang chăm sóc của cây này.
        plantTypeId: item.plantTypeId,
        image,
      });
      setStatus("added");
    } catch (error) {
      setMessage(getErrorMessage(error));
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }, [isAuthenticated, item, location, navigate]);

  return { status, message, addToGarden };
}
