import { Link } from "react-router-dom";
import { MY_GARDEN_PATH } from "../../../constants/plantGuide";
import { usePlantHealth } from "../../../hooks/usePlantHealth";
import { plantHealthService } from "../../../services/plantHealthService";
import type {
  CareScheduleFormValues,
  DiaryNoteFormValues,
} from "../../../types/plantHealth";
import { toCareScheduleRequest } from "../../../utils/plantHealth";
import PlantHealthAssessment from "./PlantHealthAssessment";

const STATE_BOX_CLASS =
  "rounded-2xl border border-[#d2e6dc] bg-white p-8 text-center text-sm text-[#3f5048]";

interface PlantHealthPanelProps {
  /** null: lấy cây đầu tiên trong GET /user-plants/my-plants */
  plantId: number | null;
  /** Mở sẵn modal "Thêm ghi chú nhật ký" khi dữ liệu tải xong (từ nút "Cập nhật nhật ký") */
  autoOpenNote?: boolean;
}

// Tải dữ liệu sức khỏe của một cây từ BE rồi nối 2 modal ghi chú nhật ký (2.1.7.1)
// và cập nhật lịch (2.1.7.2) vào API. Dùng chung cho trang /plant-health và tab
// "Đánh giá sức khỏe" của Vườn cây của tôi. Đổi cây thì mount lại bằng `key`.
export default function PlantHealthPanel({ plantId, autoOpenNote = false }: PlantHealthPanelProps) {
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
      autoOpenNote={autoOpenNote}
      onSubmitNote={submitNote}
      onSubmitSchedule={submitSchedule}
      onLoadTreatment={loadTreatment}
      treatmentLoading={treatmentLoading}
      treatmentError={treatmentError}
    />
  );
}
