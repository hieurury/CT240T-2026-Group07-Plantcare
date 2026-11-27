import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  Droplets,
  Heart,
  Leaf,
  Loader2,
  Sprout,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { GardenPlantItem } from '../../../types/garden';
import { normalizeImageUrl } from '../../../services/gardenService';

export interface WaterNowResult {
  ok: boolean;
  message: string;
}

interface SelectedPlantWidgetProps {
  plant?: GardenPlantItem | null;
  onOpenDetail?: (plant: GardenPlantItem) => void;
  onWaterNow?: (plant: GardenPlantItem) => Promise<WaterNowResult>;
}

export const SelectedPlantWidget: React.FC<SelectedPlantWidgetProps> = ({
  plant,
  onOpenDetail,
  onWaterNow,
}) => {
  const navigate = useNavigate();
  const [isWatering, setIsWatering] = useState(false);
  const [justWatered, setJustWatered] = useState(false);
  const [waterFeedback, setWaterFeedback] = useState<WaterNowResult | null>(null);

  useEffect(() => {
    setJustWatered(false);
    setWaterFeedback(null);
  }, [plant?.id]);

  const handleWaterNow = async () => {
    if (!plant || isWatering) return;
    if (!onWaterNow) {
      setJustWatered(true);
      setTimeout(() => setJustWatered(false), 2500);
      return;
    }

    try {
      setIsWatering(true);
      const res = await onWaterNow(plant);
      setWaterFeedback(res);
      if (res.ok) {
        setJustWatered(true);
        setTimeout(() => setJustWatered(false), 3000);
      }
      setTimeout(() => setWaterFeedback(null), 4000);
    } finally {
      setIsWatering(false);
    }
  };

  if (!plant) {
    return (
      <div className="rounded-xl bg-surface p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-surface-muted pb-3.5">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
              <Sprout size={15} />
            </span>
            <h2 className="text-xs sm:text-sm font-bold text-ink">Hồ sơ cây trồng</h2>
          </div>
        </div>
        <div className="py-6 flex flex-col items-center justify-center text-center space-y-2">
          <Leaf size={28} className="text-ink-faint" />
          <p className="text-xs font-semibold text-ink">Chưa có cây nào trong vườn</p>
          <p className="text-[11px] text-ink-muted">
            Thêm cây vào vườn để kích hoạt theo dõi sinh trưởng và hồ sơ AI
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-surface p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-surface-muted pb-3.5">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
            <Sprout size={15} />
          </span>
          <h2 className="text-xs sm:text-sm font-bold text-ink">Hồ sơ cây trồng</h2>
        </div>
        <span className="rounded bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-muted">
          {plant.scientificName || plant.name}
        </span>
      </div>

      {/* Plant Main Info */}
      <div className="mt-3.5 flex items-center gap-3">
        <img
          src={normalizeImageUrl(plant.imageUrl)}
          alt={plant.name}
          className="size-14 rounded-lg object-cover shrink-0 cursor-pointer hover:opacity-90 transition"
          onClick={() => onOpenDetail?.(plant)}
        />
        <div className="min-w-0 flex-1">
          <h3
            onClick={() => onOpenDetail?.(plant)}
            className="truncate text-sm sm:text-base font-bold text-ink cursor-pointer hover:text-primary-700 transition"
          >
            {plant.name}
          </h3>
          <p className="text-[11px] text-ink-muted truncate">
            Tuổi cây: {plant.age || '1 năm 4 tháng'} • {plant.leafCount || '8 lá lớn'}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-primary-700">
            <Heart size={11} className="fill-primary-600 text-primary-600" />
            <span>Sức khỏe AI: {plant.aiHealthScore ?? plant.healthPercent}/100</span>
          </p>
        </div>
      </div>

      {/* 2 Status indicators */}
      <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-surface-muted/60 p-2.5">
          <p className="text-[11px] text-ink-faint">Tình trạng lá</p>
          <p className="mt-0.5 font-semibold text-primary-800 flex items-center gap-1">
            <Leaf size={12} className="text-primary-600 shrink-0" />
            <span className="truncate">{plant.leafStatus || 'Tốt (Bóng mượt)'}</span>
          </p>
        </div>

        <div className="rounded-lg bg-surface-muted/60 p-2.5">
          <p className="text-[11px] text-ink-faint">Độ ẩm đất</p>
          <p className="mt-0.5 font-semibold text-[#0369a1] flex items-center gap-1">
            <Droplets size={12} className="text-[#0284c7] shrink-0" />
            <span className="truncate">{plant.soilMoisture || 'Đủ ẩm (65%)'}</span>
          </p>
        </div>
      </div>

      {/* 2 Action Buttons */}
      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleWaterNow}
          disabled={isWatering}
          className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition active:scale-98 cursor-pointer disabled:opacity-60 ${
            justWatered
              ? 'bg-primary-100 border-primary-300 text-primary-800'
              : 'border-primary-200 bg-primary-50/50 text-primary-700 hover:bg-primary-100 hover:border-primary-300'
          }`}
        >
          {isWatering ? (
            <>
              <Loader2 size={14} className="animate-spin text-primary-600" />
              <span>Đang lưu...</span>
            </>
          ) : justWatered ? (
            <>
              <Check size={14} />
              <span>Đã tưới nước</span>
            </>
          ) : (
            <>
              <Droplets size={14} className="text-primary-600" />
              <span>Tưới ngay</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (plant?.id) {
              navigate(`/my-garden?tab=ai-diagnosis&plantId=${plant.id}&quick=true`);
            } else {
              navigate('/my-garden?tab=ai-diagnosis');
            }
          }}
          className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50/50 text-xs font-semibold text-primary-700 transition hover:bg-primary-100 hover:border-primary-300 active:scale-98 cursor-pointer"
        >
          <Camera size={14} className="text-primary-600" />
          <span>Chẩn đoán nhanh</span>
        </button>
      </div>

      {waterFeedback && (
        <p
          role="status"
          className={`mt-2 text-[11px] font-medium ${
            waterFeedback.ok ? 'text-primary-700' : 'text-amber-700'
          }`}
        >
          {waterFeedback.message}
        </p>
      )}
    </div>
  );
};

export default SelectedPlantWidget;
