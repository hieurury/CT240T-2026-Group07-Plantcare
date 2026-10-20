import metricsIcon from "../../../assets/plant-health/icon-metrics.svg";
import type { MetricItem } from "../../../types/plantHealth";
import MetricCard from "./MetricCard";

interface MetricGridProps {
  metrics: MetricItem[];
}

export default function MetricGrid({ metrics }: MetricGridProps) {
  return (
    <section
      aria-labelledby="plant-health-metrics-title"
      className="metric-grid flex flex-col gap-4"
    >
      <h3
        id="plant-health-metrics-title"
        className="flex items-center gap-2 pt-3 text-[17px] font-semibold leading-[26.35px] text-[#0b3d2c]"
      >
        <span className="flex size-5 shrink-0 items-center justify-center">
          <img src={metricsIcon} alt="" aria-hidden="true" />
        </span>
        Các chỉ số sinh trưởng & môi trường
      </h3>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>
    </section>
  );
}
