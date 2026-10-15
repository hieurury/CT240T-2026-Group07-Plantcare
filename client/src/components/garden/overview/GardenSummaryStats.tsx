import React from 'react';
import { Sprout, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import type { GardenStats } from '../../../types/garden';

interface GardenSummaryStatsProps {
  stats: GardenStats;
}

export const GardenSummaryStats: React.FC<GardenSummaryStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Tổng số cây */}
      <div className="flex items-center justify-between rounded-xl bg-surface p-5 shadow-sm transition hover:shadow-md">
        <div>
          <p className="text-xs font-medium text-ink-muted">Tổng số cây</p>
          <p className="mt-1 text-2xl font-bold text-ink">{stats.totalPlants}</p>
          <p className="mt-1 text-xs text-ink-faint flex items-center gap-1.5">
            <Sprout size={13} className="text-primary-600 shrink-0" />
            <span>{stats.totalSubtypesLabel}</span>
          </p>
        </div>
        <div className="flex size-11 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
          <Sprout size={22} />
        </div>
      </div>

      {/* 2. Cây khỏe mạnh */}
      <div className="flex items-center justify-between rounded-xl bg-surface p-5 shadow-sm transition hover:shadow-md">
        <div>
          <p className="text-xs font-medium text-ink-muted">Cây khỏe mạnh</p>
          <p className="mt-1 text-2xl font-bold text-primary-700">{stats.healthyCount}</p>
          <p className="mt-1 text-xs text-primary-700 flex items-center gap-1.5">
            <CheckCircle2 size={13} className="shrink-0" />
            <span>{stats.healthyRateLabel}</span>
          </p>
        </div>
        <div className="flex size-11 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
          <CheckCircle2 size={22} />
        </div>
      </div>

      {/* 3. Cây cần chú ý */}
      <div className="flex items-center justify-between rounded-xl bg-[#fffbf2] p-5 shadow-sm transition hover:shadow-md">
        <div>
          <p className="text-xs font-medium text-ink-muted">Cây cần chú ý</p>
          <p className="mt-1 text-2xl font-bold text-[#b45309]">{stats.attentionCount}</p>
          <p className="mt-1 text-xs text-[#b45309] flex items-center gap-1.5">
            <AlertTriangle size={13} className="shrink-0" />
            <span>{stats.attentionNote}</span>
          </p>
        </div>
        <div className="flex size-11 items-center justify-center rounded-lg bg-[#fef3c7] text-[#b45309]">
          <AlertTriangle size={22} />
        </div>
      </div>

      {/* 4. Cây nhiễm bệnh */}
      <div className="flex items-center justify-between rounded-xl bg-[#fff5f5] p-5 shadow-sm transition hover:shadow-md">
        <div>
          <p className="text-xs font-medium text-ink-muted">Cây nhiễm bệnh</p>
          <p className="mt-1 text-2xl font-bold text-danger">{stats.infectedCount}</p>
          <p className="mt-1 text-xs text-danger flex items-center gap-1.5">
            <ShieldAlert size={13} className="shrink-0" />
            <span>{stats.infectedNote}</span>
          </p>
        </div>
        <div className="flex size-11 items-center justify-center rounded-lg bg-danger-bg text-danger">
          <ShieldAlert size={22} />
        </div>
      </div>
    </div>
  );
};

export default GardenSummaryStats;
