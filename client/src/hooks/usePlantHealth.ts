import { useCallback, useEffect, useMemo, useState } from "react";
import { getErrorMessage } from "../services/apiClient";
import { plantHealthService } from "../services/plantHealthService";
import type { CareLogResponse } from "../types/care";
import type { PlantHealthData } from "../types/plantHealth";
import {
  splitTreatmentSteps,
  toPlantHealthData,
  type PlantHealthSource,
} from "../utils/plantHealthData";

type LoadState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "empty" }
  | { phase: "ready"; source: PlantHealthSource };

const NO_TREATMENT_MESSAGE = "Chưa có phác đồ điều trị cho ca chẩn đoán này.";

/**
 * Gom dữ liệu của một cây từ BE: Plant, PlantType, CareSchedule và chẩn đoán gần nhất.
 * plantId null nghĩa là lấy cây đầu tiên trong GET /user-plants/my-plants.
 * Phụ (PlantType, chẩn đoán) lỗi thì bỏ qua; lịch chăm sóc lỗi thì báo lỗi cả trang.
 */
const loadSource = async (plantId: number | null): Promise<PlantHealthSource | null> => {
  const plant =
    plantId !== null
      ? await plantHealthService.getPlant(plantId)
      : ((await plantHealthService.getMyPlants())[0] ?? null);
  if (!plant) return null;

  const [plantType, schedules, latestDiagnosis] = await Promise.all([
    plant.plantTypeId
      ? plantHealthService.getPlantType(plant.plantTypeId).catch(() => null)
      : Promise.resolve(null),
    plantHealthService.getCareSchedules(plant.id),
    plantHealthService.getLatestDiagnosis(plant.id).catch(() => null),
  ]);

  // Nhật ký phụ như PlantType/chẩn đoán: lỗi tải nhật ký của một lịch thì bỏ qua lịch đó.
  const careLogs = (
    await Promise.all(
      schedules.map((schedule) =>
        plantHealthService.getCareLogs(schedule.id).catch((): CareLogResponse[] => []),
      ),
    )
  ).flat();

  return { plant, plantType, schedules, careLogs, latestDiagnosis, treatmentSteps: null };
};

export function usePlantHealth(plantId: number | null) {
  const [state, setState] = useState<LoadState>({ phase: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [treatmentLoading, setTreatmentLoading] = useState(false);
  const [treatmentError, setTreatmentError] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    loadSource(plantId)
      .then((source) => {
        if (!cancelled) setState(source ? { phase: "ready", source } : { phase: "empty" });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ phase: "error", message: getErrorMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [plantId, reloadKey]);

  /** Thử lại sau lỗi: quay về trạng thái đang tải. */
  const retry = useCallback(() => {
    setState({ phase: "loading" });
    setReloadKey((key) => key + 1);
  }, []);

  /** Tải lại dữ liệu sau khi lưu ghi chú/lịch, giữ nguyên giao diện (không nháy về trạng thái đang tải). */
  const refresh = useCallback(async () => {
    if (state.phase !== "ready") return;
    try {
      const fresh = await loadSource(state.source.plant.id);
      if (fresh) {
        setState((prev) =>
          prev.phase === "ready"
            ? { phase: "ready", source: { ...fresh, treatmentSteps: prev.source.treatmentSteps } }
            : prev,
        );
      }
    } catch {
      // Lưu đã thành công; làm mới thất bại thì giữ dữ liệu cũ.
    }
  }, [state]);

  /** Người dùng bấm "Xem phác đồ điều trị": mới gọi GET /ai/history/{id}. */
  const loadTreatment = useCallback(async () => {
    if (state.phase !== "ready" || !state.source.latestDiagnosis) return;
    setTreatmentLoading(true);
    setTreatmentError(undefined);
    try {
      const detail = await plantHealthService.getDiagnosisDetail(state.source.latestDiagnosis.id);
      const steps = splitTreatmentSteps(detail.treatmentProtocol);
      setState((prev) =>
        prev.phase === "ready"
          ? {
              phase: "ready",
              source: {
                ...prev.source,
                treatmentSteps: steps.length > 0 ? steps : [NO_TREATMENT_MESSAGE],
              },
            }
          : prev,
      );
    } catch (error) {
      setTreatmentError(getErrorMessage(error));
    } finally {
      setTreatmentLoading(false);
    }
  }, [state]);

  const data: PlantHealthData | null = useMemo(
    () => (state.phase === "ready" ? toPlantHealthData(state.source) : null),
    [state],
  );

  return { state, data, retry, refresh, loadTreatment, treatmentLoading, treatmentError };
}
