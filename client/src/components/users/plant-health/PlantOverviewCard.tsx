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
      <div className="size-36 shrink-0">
        {plant.imageUrl ? (
          <img
            src={plant.imageUrl}
            alt={plant.imageAlt}
            className="size-full rounded-lg border border-[#dce3dd] object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={plant.imageAlt}
            className="flex size-full items-center justify-center rounded-lg border border-[#dce3dd] bg-[#f2fbf6] text-5xl font-semibold text-[#047857]"
          >
            {plant.name.trim().charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className="flex min-w-0 max-w-[254px] flex-col gap-px">
        <h3 className="text-xl font-semibold leading-[31px] text-[#0b3d2c]">
          {plant.name}
        </h3>
        {plant.scientificName && (
          <em className="text-[12.5px] leading-[19.38px] text-[#047857]">
            {plant.scientificName}
          </em>
        )}

        {plant.info.length > 0 && (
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
        )}
      </div>
    </div>
  );
}
