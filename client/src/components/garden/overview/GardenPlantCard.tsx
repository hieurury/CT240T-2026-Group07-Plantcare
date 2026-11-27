import React from 'react';
import { ChevronRight, Droplets, MoreHorizontal, Sparkles, AlertCircle } from 'lucide-react';
import type { GardenPlantItem } from '../../../types/garden';
import { normalizeImageUrl } from '../../../services/gardenService';

interface GardenPlantCardProps {
  plant: GardenPlantItem;
  onSelectPlant?: (plant: GardenPlantItem) => void;
  onOpenTreatment?: (plant: GardenPlantItem) => void;
}

export const GardenPlantCard: React.FC<GardenPlantCardProps> = ({
  plant,
  onSelectPlant,
  onOpenTreatment,
}) => {
  const getBadgeStyle = () => {
    switch (plant.healthStatus) {
      case 'healthy':
        return {
          bg: 'bg-primary-50 text-primary-700 border-primary-200',
          dot: 'bg-primary-500',
          bar: 'bg-primary-500',
        };
      case 'attention':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          dot: 'bg-amber-500',
          bar: 'bg-amber-500',
        };
      case 'infected':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          dot: 'bg-rose-500',
          bar: 'bg-rose-500',
        };
    }
  };

  const style = getBadgeStyle();

  return (
    <div
      onClick={() => onSelectPlant?.(plant)}
      className="group flex flex-col overflow-hidden rounded-xl bg-surface shadow-sm transition hover:-translate-y-1 hover:shadow-md cursor-pointer border border-surface-muted/40"
    >
      {/* Plant Image Container */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-surface-muted">
        <img
          src={normalizeImageUrl(plant.imageUrl)}
          alt={plant.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-103"
          loading="lazy"
        />

        {/* Health status badge */}
        <div
          className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs border shadow-xs ${style.bg}`}
        >
          <span className={`size-1.5 rounded-full ${style.dot}`} />
          <span>{plant.healthBadgeLabel}</span>
        </div>
      </div>

      {/* Card Info */}
      <div className="flex flex-1 flex-col p-4">
        {/* Name & Location Tag */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-sm sm:text-base font-bold text-ink group-hover:text-primary-700 transition">
            {plant.name}
          </h3>
          <span className="shrink-0 rounded bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-muted">
            {plant.location}
          </span>
        </div>

        {/* Scientific name or Disease name */}
        <div className="mt-0.5">
          {plant.diseaseName ? (
            <p className="text-xs font-semibold text-danger truncate">
              {plant.diseaseName}
            </p>
          ) : (
            <p className="text-xs italic text-ink-faint truncate">
              {plant.scientificName}
            </p>
          )}
        </div>

        {/* Growth Index Progress Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-ink-muted">Chỉ số sinh trưởng</span>
            <span className="font-semibold text-ink">{plant.growthScore}/100</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
              style={{ width: `${plant.growthScore}%` }}
            />
          </div>
        </div>

        {/* Footer info & action */}
        <div className="mt-4 flex items-center justify-between border-t border-surface-muted pt-3 text-xs">
          <div className="flex items-center gap-1.5">
            {plant.healthStatus === 'infected' ? (
              <span className="flex items-center gap-1 font-semibold text-danger">
                <AlertCircle size={13} />
                <span>{plant.nextActionLabel}</span>
              </span>
            ) : plant.healthStatus === 'attention' ? (
              <span className="flex items-center gap-1 font-semibold text-amber-700">
                <Sparkles size={13} />
                <span>{plant.nextActionLabel}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-ink-muted">
                <Droplets size={13} className="text-primary-600" />
                <span>{plant.nextActionLabel}</span>
              </span>
            )}
          </div>

          <div>
            {plant.treatmentLink ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onOpenTreatment) {
                    onOpenTreatment(plant);
                  } else {
                    onSelectPlant?.(plant);
                  }
                }}
                className="inline-flex items-center gap-0.5 font-bold text-danger hover:underline cursor-pointer"
              >
                <span>Phác đồ</span>
                <ChevronRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectPlant?.(plant);
                }}
                className="flex size-6 items-center justify-center rounded text-ink-faint hover:bg-surface-muted hover:text-ink"
                aria-label="Tùy chọn khác"
              >
                <MoreHorizontal size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GardenPlantCard;
