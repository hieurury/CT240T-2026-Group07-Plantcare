import verifiedIcon from "../../../assets/plant-health/icon-verified.svg";
import sunIcon from "../../../assets/plant-health/icon-sun.svg";
import hourglassIcon from "../../../assets/plant-health/icon-hourglass.svg";
import soilIcon from "../../../assets/plant-health/icon-soil.svg";
import type { PlantInfoIcon, PlantOverview } from "../../../types/plantHealth";

interface PlantOverviewCardProps {
  plant: PlantOverview;
}

const INFO_ICONS: Record<PlantInfoIcon, string> = {
  sun: sunIcon,
  age: hourglassIcon,
  soil: soilIcon,
};

export default function PlantOverviewCard({ plant }: PlantOverviewCardProps) {
  return (
    <div className="plant-overview-card flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative size-36 shrink-0">
        <img
          src={plant.imageUrl}
          alt={plant.imageAlt}
          className="size-full rounded-lg border border-[#dce3dd] object-cover"
        />
        <span className="absolute top-2 left-2 rounded bg-[#064e3b] px-2 py-0.5 text-[11.5px] font-semibold leading-[17.83px] tracking-[0.46px] text-white">
          Mã {plant.code}
        </span>
      </div>

      <div className="flex min-w-0 max-w-[254px] flex-col gap-px">
        <h3 className="text-xl font-semibold leading-[31px] text-[#0b3d2c]">
          {plant.name}
          {plant.verified && (
            <span className="ml-1.5 inline-flex size-[18px] items-center justify-center align-[-2px]">
              <img src={verifiedIcon} alt="Đã xác minh" />
            </span>
          )}
        </h3>
        <em className="text-[12.5px] leading-[19.38px] text-[#047857]">
          {plant.scientificName}
        </em>

        <ul className="flex flex-col gap-1 pt-[9px]">
          {plant.info.map((item) => (
            <li key={item.icon} className="flex items-start gap-2">
              <span className="flex w-4 shrink-0 justify-center">
                <img
                  src={INFO_ICONS[item.icon]}
                  alt=""
                  aria-hidden="true"
                  className="-mt-0.5"
                />
              </span>
              <span className="text-[12.5px] leading-[18px] text-[#2f3e37]">
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
