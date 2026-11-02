import type { MouseEvent } from "react";
import aiSproutIcon from "../../../assets/plant-health/icon-ai-sprout.svg";
import historyIcon from "../../../assets/plant-health/icon-history.svg";
import arrowRightIcon from "../../../assets/plant-health/icon-arrow-right.svg";
import { RECOMMENDATION_SECTION_ID } from "../../../constants/plantHealth";
import type { AiSummary } from "../../../types/plantHealth";
import { scrollToSection } from "../../../utils/plantHealth";

interface AiSummaryCardProps {
  summary: AiSummary;
}

export default function AiSummaryCard({ summary }: AiSummaryCardProps) {
  const handleViewSolution = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection(RECOMMENDATION_SECTION_ID);
  };

  return (
    <div className="ai-summary-card flex w-full flex-col gap-3 rounded-md border border-[#6cc9a1] bg-[#f2fbf6] p-5">
      <h3 className="flex items-center gap-1.5 text-base font-semibold leading-[24.8px] text-[#064e3b]">
        <span className="flex size-[18px] shrink-0 items-center justify-center">
          <img src={aiSproutIcon} alt="" aria-hidden="true" />
        </span>
        Chẩn đoán AI gần nhất
      </h3>

      <p className="text-[12.5px] leading-5 text-[#2f3e37]">{summary.text}</p>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c9e3d3] pt-3.5">
        <span className="inline-flex items-center gap-[3px] text-[11.5px] font-semibold leading-[17.83px] text-[#0b3d2c]">
          <img src={historyIcon} alt="" aria-hidden="true" />
          Chẩn đoán: {summary.scannedAgo}
        </span>
        <a
          href={`#${RECOMMENDATION_SECTION_ID}`}
          onClick={handleViewSolution}
          className="inline-flex items-center gap-[3px] text-[11.5px] font-semibold leading-[17.83px] text-[#0b3d2c] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]"
        >
          Xem giải pháp
          <img src={arrowRightIcon} alt="" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
