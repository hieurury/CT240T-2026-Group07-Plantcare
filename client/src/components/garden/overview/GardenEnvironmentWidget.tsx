import React from 'react';
import {
  Droplets,
  Sun,
  Thermometer,
  Wind,
  Radio,
  Sparkles,
} from 'lucide-react';
import type { GardenEnvironment } from '../../../types/garden';

interface GardenEnvironmentWidgetProps {
  environment: GardenEnvironment;
}

export const GardenEnvironmentWidget: React.FC<GardenEnvironmentWidgetProps> = ({
  environment,
}) => {
  return (
    <div className="rounded-xl bg-surface p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-surface-muted pb-3.5">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
            <Radio size={15} />
          </span>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-ink">Môi trường vườn</h2>
            <p className="text-[11px] text-ink-faint">Trạm cảm biến vi khí hậu</p>
          </div>
        </div>

        {/* Live indicator dot */}
        <div className="flex items-center gap-1.5 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-700">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-primary-500" />
          </span>
          <span>Online</span>
        </div>
      </div>

      {/* 2x2 Sensor Metric Cards */}
      <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
        {/* Nhiệt độ */}
        <div className="rounded-lg bg-surface-muted/50 p-2.5">
          <div className="flex items-center justify-between text-ink-faint text-[11px]">
            <span>Nhiệt độ</span>
            <Thermometer size={13} className="text-[#ef4444]" />
          </div>
          <p className="mt-1 text-base font-bold text-ink">{environment.temperature}</p>
          <p className="text-[11px] text-ink-muted">{environment.tempStatus}</p>
        </div>

        {/* Độ ẩm */}
        <div className="rounded-lg bg-surface-muted/50 p-2.5">
          <div className="flex items-center justify-between text-ink-faint text-[11px]">
            <span>Độ ẩm</span>
            <Droplets size={13} className="text-[#0284c7]" />
          </div>
          <p className="mt-1 text-base font-bold text-ink">{environment.humidity}</p>
          <p className="text-[11px] text-ink-muted">{environment.humidityStatus}</p>
        </div>

        {/* Ánh sáng */}
        <div className="rounded-lg bg-surface-muted/50 p-2.5">
          <div className="flex items-center justify-between text-ink-faint text-[11px]">
            <span>Ánh sáng</span>
            <Sun size={13} className="text-[#eab308]" />
          </div>
          <p className="mt-1 text-xs font-bold text-ink">{environment.light}</p>
          <p className="text-[10px] text-ink-muted truncate">{environment.lightLux}</p>
        </div>

        {/* Gió / Lưu thông */}
        <div className="rounded-lg bg-surface-muted/50 p-2.5">
          <div className="flex items-center justify-between text-ink-faint text-[11px]">
            <span>Gió / Lưu thông</span>
            <Wind size={13} className="text-[#64748b]" />
          </div>
          <p className="mt-1 text-base font-bold text-ink">{environment.wind}</p>
          <p className="text-[11px] text-ink-muted">{environment.windStatus}</p>
        </div>
      </div>

      {/* Weather Advice Box */}
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-primary-50/60 p-2.5 text-xs text-primary-900 border border-primary-100">
        <Sparkles size={14} className="text-primary-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px] text-primary-900">
          {environment.weatherAdvice}
        </p>
      </div>
    </div>
  );
};

export default GardenEnvironmentWidget;
