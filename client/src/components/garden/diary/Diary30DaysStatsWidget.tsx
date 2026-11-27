import React from 'react';
import { BarChart2 } from 'lucide-react';
import type { Diary30DaysStats } from '../../../types/garden';

interface Diary30DaysStatsWidgetProps {
  stats: Diary30DaysStats;
}

export const Diary30DaysStatsWidget: React.FC<Diary30DaysStatsWidgetProps> = ({ stats }) => {
  const total =
    stats.waterCount +
    stats.fertilizerCount +
    stats.pruneCount +
    stats.aiCheckCount;

  const waterPercent = total > 0 ? (stats.waterCount / total) * 100 : 0;
  const fertilizerPercent = total > 0 ? (stats.fertilizerCount / total) * 100 : 0;
  const prunePercent = total > 0 ? (stats.pruneCount / total) * 100 : 0;
  const aiPercent = total > 0 ? (stats.aiCheckCount / total) * 100 : 0;

  return (
    <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header & Legend */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-surface-muted pb-4">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
            <BarChart2 size={16} />
          </span>
          <h3 className="text-sm sm:text-base font-bold text-ink">
            Hoạt động chăm sóc trong 30 ngày qua
          </h3>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#064e3b]" />
            <span>Tưới nước ({stats.waterCount})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#10b981]" />
            <span>Bón phân ({stats.fertilizerCount})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#0284c7]" />
            <span>Cắt tỉa ({stats.pruneCount})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#b91c1c]" />
            <span>Kiểm tra AI ({stats.aiCheckCount})</span>
          </span>
        </div>
      </div>

      {/* Multi-color Proportional Bar */}
      <div className="h-3 w-full overflow-hidden rounded-full flex gap-0.5 bg-surface-muted">
        <div
          style={{ width: `${waterPercent}%` }}
          className="bg-[#064e3b] h-full transition-all duration-500 rounded-l-full"
          title={`Tưới nước: ${stats.waterCount}`}
        />
        <div
          style={{ width: `${fertilizerPercent}%` }}
          className="bg-[#10b981] h-full transition-all duration-500"
          title={`Bón phân: ${stats.fertilizerCount}`}
        />
        <div
          style={{ width: `${prunePercent}%` }}
          className="bg-[#0284c7] h-full transition-all duration-500"
          title={`Cắt tỉa: ${stats.pruneCount}`}
        />
        <div
          style={{ width: `${aiPercent}%` }}
          className="bg-[#b91c1c] h-full transition-all duration-500 rounded-r-full"
          title={`Kiểm tra AI: ${stats.aiCheckCount}`}
        />
      </div>

      {/* 4 Metric cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* Card 1: Tưới ẩm đều */}
        <div className="rounded-xl bg-[#ecfdf5] p-4 text-center">
          <p className="text-2xl font-bold text-[#064e3b]">{stats.waterCount}</p>
          <p className="mt-1 text-xs font-medium text-ink-muted">Lần tưới ẩm đều</p>
        </div>

        {/* Card 2: Dinh dưỡng vi sinh */}
        <div className="rounded-xl bg-[#f0fdfa] p-4 text-center">
          <p className="text-2xl font-bold text-[#0f766e]">{stats.fertilizerCount}</p>
          <p className="mt-1 text-xs font-medium text-ink-muted">Lần dinh dưỡng vi sinh</p>
        </div>

        {/* Card 3: Tạo tán thông thoáng */}
        <div className="rounded-xl bg-[#f0f9ff] p-4 text-center">
          <p className="text-2xl font-bold text-[#0284c7]">{stats.pruneCount}</p>
          <p className="mt-1 text-xs font-medium text-ink-muted">Lần tạo tán thông thoáng</p>
        </div>

        {/* Card 4: Quét chẩn đoán lá AI */}
        <div className="rounded-xl bg-[#fef2f2] p-4 text-center">
          <p className="text-2xl font-bold text-danger">{stats.aiCheckCount}</p>
          <p className="mt-1 text-xs font-medium text-ink-muted">Quét chẩn đoán lá AI</p>
        </div>
      </div>
    </div>
  );
};

export default Diary30DaysStatsWidget;
