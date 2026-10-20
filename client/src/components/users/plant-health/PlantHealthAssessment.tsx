import { useState, type ReactNode } from "react";
import type {
  CareScheduleFormValues,
  DiaryNoteFormValues,
  PlantHealthData,
} from "../../../types/plantHealth";
import HealthPageHeading from "./HealthPageHeading";
import PlantOverviewCard from "./PlantOverviewCard";
import HealthScoreRing from "./HealthScoreRing";
import AiSummaryCard from "./AiSummaryCard";
import MetricGrid from "./MetricGrid";
import WaterMoistureChart from "./WaterMoistureChart";
import DrainageTempStats from "./DrainageTempStats";
import RecommendationPanel from "./RecommendationPanel";
import AddDiaryNoteModal from "./AddDiaryNoteModal";
import UpdateCareScheduleModal from "./UpdateCareScheduleModal";

export interface PlantHealthAssessmentProps {
  data: PlantHealthData;
  /** Gọi khi bấm "Thêm ghi chú nhật ký" (2.1.7.1), trước khi mở modal */
  onAddNote?: () => void;
  /** Gọi khi bấm "Cập nhật lịch chăm sóc mới" (2.1.7.2), trước khi mở modal */
  onUpdateSchedule?: () => void;
  /** Lưu ghi chú nhật ký (đổi sang FormData bằng toCareLogFormData); ném lỗi để giữ modal mở */
  onSubmitNote?: (values: DiaryNoteFormValues) => void | Promise<void>;
  /** Cập nhật lịch scheduleId (đổi sang CareScheduleRequest bằng toCareScheduleRequest); ném lỗi để giữ modal mở */
  onSubmitSchedule?: (
    values: CareScheduleFormValues,
    scheduleId: number,
  ) => void | Promise<void>;
  /** Nút "Thẩm định lại AI" mặc định, bỏ qua khi có reappraiseSlot */
  onReappraise?: () => void;
  /** Chỗ cắm nút thẩm định lại bằng AI của hạng mục 2.1.7.3 */
  reappraiseSlot?: ReactNode;
}

const noop = () => {};

type OpenModal = "note" | "schedule" | null;

// Component tích hợp cho tab "Đánh giá sức khỏe" trong trang Vườn cây của tôi.
// Chỉ nhận dữ liệu qua props, không tự gọi API; tự quản lý 2 modal 2.1.7.1 / 2.1.7.2.
export default function PlantHealthAssessment({
  data,
  onAddNote = noop,
  onUpdateSchedule = noop,
  onSubmitNote = noop,
  onSubmitSchedule = noop,
  onReappraise = noop,
  reappraiseSlot,
}: PlantHealthAssessmentProps) {
  const [openModal, setOpenModal] = useState<OpenModal>(null);
  const closeModal = () => setOpenModal(null);

  const handleAddNote = () => {
    onAddNote();
    setOpenModal("note");
  };

  const handleUpdateSchedule = () => {
    onUpdateSchedule();
    setOpenModal("schedule");
  };

  return (
    <div className="plant-health-assessment flex flex-col gap-4">
      <HealthPageHeading status={data.status} onAddNote={handleAddNote} />

      <section
        aria-label="Tổng quan sức khỏe cây"
        className="grid grid-cols-1 items-center rounded-2xl border border-[#d2e6dc] bg-white p-5 sm:px-8 sm:pt-[38px] sm:pb-8 md:grid-cols-[minmax(0,1fr)_262px] xl:grid-cols-[minmax(0,1fr)_262px_minmax(0,1fr)]"
      >
        <div className="self-stretch border-b border-[#9fb3a9] pb-6 md:flex md:items-center md:border-r md:border-b-0 md:py-4 md:pr-6">
          <PlantOverviewCard plant={data.plant} />
        </div>
        <div className="py-6 md:py-0 xl:self-stretch xl:flex xl:items-center xl:justify-center xl:border-r xl:border-[#9fb3a9]">
          <HealthScoreRing score={data.score} />
        </div>
        <div className="border-t border-[#9fb3a9] pt-6 md:col-span-2 md:mt-6 xl:col-span-1 xl:mt-0 xl:border-t-0 xl:pt-0 xl:pl-8">
          <AiSummaryCard summary={data.aiSummary} />
        </div>
      </section>

      <MetricGrid metrics={data.metrics} />

      <div className="grid grid-cols-1 items-start gap-6 pt-2 lg:grid-cols-2">
        <WaterMoistureChart chart={data.chart}>
          <DrainageTempStats stats={data.soilStats} />
        </WaterMoistureChart>
        <RecommendationPanel
          alert={data.alert}
          recommendations={data.recommendations}
          onUpdateSchedule={handleUpdateSchedule}
          onReappraise={onReappraise}
          reappraiseSlot={reappraiseSlot}
        />
      </div>

      <AddDiaryNoteModal
        open={openModal === "note"}
        plant={data.plant}
        careSchedules={data.careSchedules}
        defaultCareScheduleId={data.scheduleSuggestion.scheduleId}
        onClose={closeModal}
        onSubmit={onSubmitNote}
      />
      <UpdateCareScheduleModal
        open={openModal === "schedule"}
        plantName={data.plant.name}
        suggestion={data.scheduleSuggestion}
        onClose={closeModal}
        onSubmit={(values) =>
          onSubmitSchedule(values, data.scheduleSuggestion.scheduleId)
        }
      />
    </div>
  );
}
