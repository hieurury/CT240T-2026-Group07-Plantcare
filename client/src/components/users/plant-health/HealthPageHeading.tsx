import noteIcon from "../../../assets/plant-health/icon-note.svg";
import { PLANT_HEALTH_STATUS_META } from "../../../constants/plantHealth";
import type { PlantHealthStatus } from "../../../types/plantHealth";
import StatusPill from "./StatusPill";

interface HealthPageHeadingProps {
  status: PlantHealthStatus;
  onAddNote: () => void;
}

export default function HealthPageHeading({
  status,
  onAddNote,
}: HealthPageHeadingProps) {
  const meta = PLANT_HEALTH_STATUS_META[status];

  return (
    <div className="health-page-heading flex flex-wrap items-center justify-between gap-3 pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[26px] font-bold leading-[34px] text-[#0b3d2c] sm:text-[32px] sm:leading-10">
          Đánh giá sức khỏe cây trồng
        </h2>
        <StatusPill
          size="md"
          label={meta.label}
          colorClassName={meta.pill}
          dotClassName={meta.dot}
        />
      </div>

      <button
        type="button"
        onClick={onAddNote}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#9fb3a9] bg-white px-[18px] text-sm font-semibold leading-[21.7px] text-[#064e3b] transition-colors hover:bg-[#f2fbf6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]"
      >
        <span className="flex size-[18px] shrink-0 items-center justify-center">
          <img src={noteIcon} alt="" aria-hidden="true" />
        </span>
        Thêm ghi chú nhật ký
      </button>
    </div>
  );
}
