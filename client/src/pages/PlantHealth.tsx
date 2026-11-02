import { Link, useSearchParams } from "react-router-dom";
import PlantHealthAssessment from "../components/users/plant-health/PlantHealthAssessment";
import { MY_GARDEN_PATH } from "../constants/plantGuide";
import { usePlantHealth } from "../hooks/usePlantHealth";
import { plantHealthService } from "../services/plantHealthService";
import type {
  CareScheduleFormValues,
  DiaryNoteFormValues,
} from "../types/plantHealth";
import { toCareScheduleRequest } from "../utils/plantHealth";

const parsePlantId = (raw: string | null): number | null => {
  if (!raw) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : null;
};

const STATE_BOX_CLASS =
  "rounded-2xl border border-[#d2e6dc] bg-white p-8 text-center text-sm text-[#3f5048]";

function PlantHealthContent({ plantId }: { plantId: number | null }) {
  const { state, data, retry, refresh, loadTreatment, treatmentLoading, treatmentError } =
    usePlantHealth(plantId);

  if (state.phase === "loading") {
    return (
      <p role="status" className={STATE_BOX_CLASS}>
        Đang tải dữ liệu sức khỏe cây…
      </p>
    );
  }

  if (state.phase === "error") {
    return (
      <div role="alert" className={`${STATE_BOX_CLASS} flex flex-col items-center gap-3`}>
        <p className="font-semibold text-[#b91c1c]">{state.message}</p>
        <button
          type="button"
          onClick={retry}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-[#10b981] px-[18px] text-sm font-semibold text-white hover:bg-[#0e9f6e]"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (state.phase === "empty" || !data) {
    return (
      <div className={`${STATE_BOX_CLASS} flex flex-col items-center gap-3`}>
        <p>Bạn chưa có cây nào trong vườn để đánh giá sức khỏe.</p>
        <Link to={MY_GARDEN_PATH} className="font-semibold text-[#047857] hover:underline">
          Đến Vườn cây của tôi
        </Link>
      </div>
    );
  }

  const submitNote = async (values: DiaryNoteFormValues) => {
    // Modal đã validate nên careScheduleId luôn có giá trị ở đây.
    if (values.careScheduleId === null) {
      throw new Error("Thiếu careScheduleId");
    }
    await plantHealthService.createCareLog(values, values.careScheduleId);
    await refresh();
  };

  const submitSchedule = async (values: CareScheduleFormValues, scheduleId: number) => {
    await plantHealthService.updateCareSchedule(
      scheduleId,
      toCareScheduleRequest(values, data.plantId),
    );
    await refresh();
  };

  return (
    <PlantHealthAssessment
      data={data}
      onSubmitNote={submitNote}
      onSubmitSchedule={submitSchedule}
      onLoadTreatment={loadTreatment}
      treatmentLoading={treatmentLoading}
      treatmentError={treatmentError}
    />
  );
}

// Trang bọc mỏng để xem riêng hạng mục 2.1.7; trang Vườn cây của tôi sẽ
// dùng trực tiếp <PlantHealthAssessment /> trong tab "Đánh giá sức khỏe".
// Chọn cây bằng ?plantId=; nếu thiếu thì lấy cây đầu tiên trong GET /user-plants/my-plants.
export default function PlantHealth() {
  const [searchParams] = useSearchParams();
  const plantId = parsePlantId(searchParams.get("plantId"));

  return (
    <main className="plant-health bg-[#e3f2e9]">
      <div className="mx-auto w-full max-w-[1284px] px-4 pt-[26px] pb-11 sm:px-[34px]">
        {/* key: đổi cây thì mount lại để state tải dữ liệu tự reset */}
        <PlantHealthContent key={plantId ?? "first"} plantId={plantId} />
      </div>
    </main>
  );
}
