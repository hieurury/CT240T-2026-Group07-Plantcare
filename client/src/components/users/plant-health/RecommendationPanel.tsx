import type { ReactNode } from "react";
import brainIcon from "../../../assets/plant-health/icon-brain.svg";
import calendarEditIcon from "../../../assets/plant-health/icon-calendar-edit.svg";
import scanIcon from "../../../assets/plant-health/icon-scan.svg";
import { RECOMMENDATION_SECTION_ID } from "../../../constants/plantHealth";
import type { Recommendation } from "../../../types/plantHealth";

interface RecommendationPanelProps {
  recommendations: Recommendation[];
  /** Có chẩn đoán nhưng chưa tải phác đồ: hiện nút "Xem phác đồ điều trị" */
  canLoadTreatment: boolean;
  treatmentLoading: boolean;
  treatmentError?: string;
  /** false khi cây chưa có lịch chăm sóc nào để cập nhật */
  canUpdateSchedule: boolean;
  onLoadTreatment: () => void;
  onUpdateSchedule: () => void;
  onReappraise: () => void;
  /** Thay nút "Thẩm định lại AI" mặc định (hạng mục 2.1.7.3) */
  reappraiseSlot?: ReactNode;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]";

export default function RecommendationPanel({
  recommendations,
  canLoadTreatment,
  treatmentLoading,
  treatmentError,
  canUpdateSchedule,
  onLoadTreatment,
  onUpdateSchedule,
  onReappraise,
  reappraiseSlot,
}: RecommendationPanelProps) {
  return (
    <section
      id={RECOMMENDATION_SECTION_ID}
      aria-labelledby="recommendation-title"
      className="recommendation-panel flex scroll-mt-4 flex-col gap-3 rounded-2xl border border-[#d2e6dc] bg-white p-4 sm:p-6"
    >
      <div className="flex items-center gap-3 pb-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded bg-[#d9f1fc]">
          <img src={brainIcon} alt="" aria-hidden="true" />
        </span>
        <div className="flex flex-col">
          <h3
            id="recommendation-title"
            className="text-[17px] font-semibold leading-[26.35px] text-[#047857]"
          >
            Khuyến nghị chăm sóc
          </h3>
          <p className="text-[12.5px] leading-[19.38px] text-[#3f5048]">
            Dựa trên lịch chăm sóc và chẩn đoán AI gần nhất của cây
          </p>
        </div>
      </div>

      {canLoadTreatment && (
        <button
          type="button"
          onClick={onLoadTreatment}
          disabled={treatmentLoading}
          className={`inline-flex h-10 items-center justify-center self-start rounded-xl border border-[#9fb3a9] bg-white px-[18px] text-sm font-semibold text-[#064e3b] transition-colors hover:bg-[#f2fbf6] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
        >
          {treatmentLoading ? "Đang tải phác đồ…" : "Xem phác đồ điều trị"}
        </button>
      )}

      {treatmentError && (
        <p role="alert" className="text-[13px] font-semibold text-[#b91c1c]">
          {treatmentError}
        </p>
      )}

      {recommendations.length > 0 ? (
        <>
          <h4 className="pt-[11px] text-[14.5px] font-semibold uppercase leading-[22.48px] tracking-[0.58px] text-[#0b3d2c]">
            {recommendations.length} mục khuyến nghị
          </h4>

          <ol className="flex flex-col gap-3">
            {recommendations.map((item, index) => (
              <li
                key={item.id}
                className="flex items-start gap-4 rounded-md border border-[#6cc9a1] bg-[#f2fbf6] p-4 last:pb-6"
              >
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-[14px] bg-[#10b981] text-[12.5px] font-semibold leading-[19.38px] text-white"
                >
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <b className="text-[15px] font-semibold leading-[23.25px] text-[#0b3d2c]">
                    {item.title}
                  </b>
                  <p className="text-[12.5px] leading-5 text-[#3f5048]">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="rounded-md border border-dashed border-[#9fb3a9] bg-[#f6fcf8] p-4 text-[12.5px] leading-5 text-[#3f5048]">
          Chưa có khuyến nghị. Hãy ghi liều lượng vào lịch chăm sóc hoặc chẩn đoán
          cây bằng AI để xem phác đồ điều trị.
        </p>
      )}

      <div className="flex flex-col gap-3 border-t border-[#c9e3d3] pt-3 sm:flex-row">
        <button
          type="button"
          onClick={onUpdateSchedule}
          disabled={!canUpdateSchedule}
          title={canUpdateSchedule ? undefined : "Cây chưa có lịch chăm sóc để cập nhật"}
          className={`inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-transparent bg-[#10b981] px-[18px] text-[15px] font-semibold leading-[23.25px] text-white transition-colors hover:bg-[#0e9f6e] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
        >
          <span className="flex size-[18px] shrink-0 items-center justify-center">
            <img src={calendarEditIcon} alt="" aria-hidden="true" />
          </span>
          Cập nhật lịch chăm sóc mới
        </button>

        {reappraiseSlot ?? (
          <button
            type="button"
            onClick={onReappraise}
            className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-transparent bg-[#dbeedf] px-[18px] text-[15px] font-semibold leading-[23.25px] text-[#064e3b] transition-colors hover:bg-[#c9e3d3] sm:min-w-[164px] ${FOCUS_RING}`}
          >
            <span className="flex size-[18px] shrink-0 items-center justify-center">
              <img src={scanIcon} alt="" aria-hidden="true" />
            </span>
            Thẩm định lại AI
          </button>
        )}
      </div>
    </section>
  );
}
