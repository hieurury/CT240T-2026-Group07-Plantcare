import { useState, type ReactNode } from "react";
import type {
  CareScheduleFormValues,
  DiaryNoteFormValues,
  PlantHealthData,
} from "../../../types/plantHealth";
import HealthPageHeading from "./HealthPageHeading";
import PlantOverviewCard from "./PlantOverviewCard";
import AiSummaryCard from "./AiSummaryCard";
import RecommendationPanel from "./RecommendationPanel";
import RecentNotesPanel from "./RecentNotesPanel";
import AddDiaryNoteModal from "./AddDiaryNoteModal";
import UpdateCareScheduleModal from "./UpdateCareScheduleModal";

export interface PlantHealthAssessmentProps {
  data: PlantHealthData;
  /** Mở sẵn modal "Thêm ghi chú nhật ký" khi component hiện lần đầu (chỉ khi cây đã có lịch chăm sóc) */
  autoOpenNote?: boolean;
  /** Gọi khi bấm "Thêm ghi chú nhật ký" (2.1.7.1), trước khi mở modal */
  onAddNote?: () => void;
  /** Gọi khi bấm "Cập nhật lịch chăm sóc mới" (2.1.7.2), trước khi mở modal */
  onUpdateSchedule?: () => void;
  /** Lưu ghi chú nhật ký (POST /care-logs); ném lỗi để giữ modal mở */
  onSubmitNote?: (values: DiaryNoteFormValues) => void | Promise<void>;
  /** Cập nhật lịch scheduleId (PUT /care-schedule/{id}); ném lỗi để giữ modal mở */
  onSubmitSchedule?: (
    values: CareScheduleFormValues,
    scheduleId: number,
  ) => void | Promise<void>;
  /** Người dùng bấm "Xem phác đồ điều trị" (mới gọi GET /ai/history/{id}) */
  onLoadTreatment?: () => void;
  treatmentLoading?: boolean;
  treatmentError?: string;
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
  autoOpenNote = false,
  onAddNote = noop,
  onUpdateSchedule = noop,
  onSubmitNote = noop,
  onSubmitSchedule = noop,
  onLoadTreatment = noop,
  treatmentLoading = false,
  treatmentError,
  onReappraise = noop,
  reappraiseSlot,
}: PlantHealthAssessmentProps) {
  const [openModal, setOpenModal] = useState<OpenModal>(() =>
    autoOpenNote && data.careSchedules.length > 0 ? "note" : null,
  );
  const closeModal = () => setOpenModal(null);

  const { currentSchedule } = data;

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
      <HealthPageHeading
        status={data.status}
        onAddNote={handleAddNote}
        addNoteDisabled={data.careSchedules.length === 0}
      />

      <section
        aria-label="Tổng quan sức khỏe cây"
        className={`grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#d2e6dc] bg-white p-5 sm:p-8 ${data.aiSummary ? "md:grid-cols-2" : ""}`}
      >
        <PlantOverviewCard plant={data.plant} />
        {data.aiSummary && (
          <div className="border-t border-[#9fb3a9] pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <AiSummaryCard summary={data.aiSummary} />
          </div>
        )}
      </section>

      <RecentNotesPanel notes={data.recentNotes} />

      <RecommendationPanel
        recommendations={data.recommendations}
        canLoadTreatment={data.canLoadTreatment}
        treatmentLoading={treatmentLoading}
        treatmentError={treatmentError}
        canUpdateSchedule={currentSchedule !== null}
        onLoadTreatment={onLoadTreatment}
        onUpdateSchedule={handleUpdateSchedule}
        onReappraise={onReappraise}
        reappraiseSlot={reappraiseSlot}
      />

      <AddDiaryNoteModal
        open={openModal === "note"}
        plant={data.plant}
        careSchedules={data.careSchedules}
        defaultCareScheduleId={currentSchedule?.id}
        onClose={closeModal}
        onSubmit={onSubmitNote}
      />
      {currentSchedule && (
        <UpdateCareScheduleModal
          open={openModal === "schedule"}
          plantName={data.plant.name}
          schedule={currentSchedule}
          onClose={closeModal}
          onSubmit={(values) => onSubmitSchedule(values, currentSchedule.id)}
        />
      )}
    </div>
  );
}
