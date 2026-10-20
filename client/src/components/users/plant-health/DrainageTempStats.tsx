import drainageIcon from "../../../assets/plant-health/icon-drainage.svg";
import thermometerIcon from "../../../assets/plant-health/icon-thermometer.svg";
import type { SoilStats } from "../../../types/plantHealth";

interface DrainageTempStatsProps {
  stats: SoilStats;
}

export default function DrainageTempStats({ stats }: DrainageTempStatsProps) {
  const items = [
    { label: "Độ thoát nước", value: stats.drainage, icon: drainageIcon },
    {
      label: "Nhiệt độ vùng rễ",
      value: stats.rootTemperature,
      icon: thermometerIcon,
    },
  ];

  return (
    <dl className="drainage-temp-stats grid grid-cols-1 gap-3 pt-[19px] sm:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-3 rounded-md border border-[#6cc9a1] bg-[#e8f8f0] p-3"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded bg-white">
            <img src={item.icon} alt="" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <dt className="text-[11.5px] leading-[17.83px] text-[#4e6b5f]">
              {item.label}
            </dt>
            <dd className="text-[15px] font-semibold leading-[23.25px] text-[#0b3d2c]">
              {item.value}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
