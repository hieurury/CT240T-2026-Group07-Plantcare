import leafIcon from "../../../assets/plant-health/metric-leaf.svg";
import waterIcon from "../../../assets/plant-health/metric-water.svg";
import nutritionIcon from "../../../assets/plant-health/metric-nutrition.svg";
import diseaseIcon from "../../../assets/plant-health/metric-disease.svg";
import scheduleIcon from "../../../assets/plant-health/metric-schedule.svg";
import { METRIC_STATUS_META } from "../../../constants/plantHealth";
import type { MetricIcon, MetricItem } from "../../../types/plantHealth";
import { clampPercent } from "../../../utils/plantHealth";
import StatusPill from "./StatusPill";

interface MetricCardProps {
  metric: MetricItem;
}

const METRIC_ICONS: Record<MetricIcon, string> = {
  leaf: leafIcon,
  water: waterIcon,
  nutrition: nutritionIcon,
  disease: diseaseIcon,
  schedule: scheduleIcon,
};

export default function MetricCard({ metric }: MetricCardProps) {
  const meta = METRIC_STATUS_META[metric.status];
  const percent = clampPercent(metric.value);

  return (
    <article
      className={`metric-card flex flex-col gap-1.5 rounded-[14px] border p-4 ${meta.card}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-[13px] leading-[20.15px] text-[#0b3d2c]">
          {metric.label}
        </h4>
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded ${meta.iconBox}`}
        >
          <img src={METRIC_ICONS[metric.icon]} alt="" aria-hidden="true" />
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2">
        <b className={`text-xl font-semibold leading-[31px] ${meta.value}`}>
          {percent}%
        </b>
        <StatusPill label={meta.label} colorClassName={meta.pill} />
      </div>

      <div
        role="progressbar"
        aria-label={metric.label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}%, ${meta.label}`}
        className={`h-2 w-full overflow-hidden rounded-full ${meta.track}`}
      >
        <div
          className={`h-full rounded-full ${meta.bar}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p
        className={`pt-0.5 text-[12.5px] leading-[17px] ${meta.description}`}
      >
        {metric.description}
      </p>
    </article>
  );
}
