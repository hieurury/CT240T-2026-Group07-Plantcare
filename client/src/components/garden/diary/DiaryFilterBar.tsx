import React from 'react';
import {
  Calendar,
  Droplets,
  FlaskConical,
  HeartPulse,
  Scissors,
  Search,
  ShieldAlert,
  Sprout,
  X,
} from 'lucide-react';
import type { DiaryActivityType } from '../../../types/garden';

interface DiaryFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedType: DiaryActivityType;
  onTypeChange: (type: DiaryActivityType) => void;
  selectedMonth: string;
  availableMonths: string[];
  onMonthChange: (month: string) => void;
  counts?: Partial<Record<DiaryActivityType, number>>;
}

const formatMonthLabel = (yyyyMm: string): string => {
  const [year, month] = yyyyMm.split('-');
  if (!year || !month) return yyyyMm;
  return `Tháng ${Number(month)}, ${year}`;
};

export const DiaryFilterBar: React.FC<DiaryFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedMonth,
  availableMonths,
  onMonthChange,
  counts,
}) => {
  const chips: {
    key: DiaryActivityType;
    label: string;
    count: number;
    icon?: React.ReactNode;
  }[] = [
    { key: 'all', label: 'Tất cả hoạt động', count: counts?.all ?? 0 },
    {
      key: 'water',
      label: 'Tưới nước',
      count: counts?.water ?? 0,
      icon: <Droplets size={13} className="text-[#0284c7]" />,
    },
    {
      key: 'fertilizer',
      label: 'Bón phân',
      count: counts?.fertilizer ?? 0,
      icon: <FlaskConical size={13} className="text-[#059669]" />,
    },
    {
      key: 'prune',
      label: 'Cắt tỉa',
      count: counts?.prune ?? 0,
      icon: <Scissors size={13} className="text-[#d97706]" />,
    },
    {
      key: 'fungus',
      label: 'Xịt thuốc nấm',
      count: counts?.fungus ?? 0,
      icon: <ShieldAlert size={13} className="text-danger" />,
    },
    {
      key: 'health-check',
      label: 'Kiểm tra sức khỏe',
      count: counts?.['health-check'] ?? 0,
      icon: <HeartPulse size={13} className="text-[#0284c7]" />,
    },
    {
      key: 'repot',
      label: 'Thay chậu',
      count: counts?.repot ?? 0,
      icon: <Sprout size={13} className="text-ink-faint" />,
    },
  ];

  return (
    <div className="rounded-xl bg-surface p-5 shadow-sm space-y-3.5">
      {/* Row 1: Search + Time selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint">
            <Search size={15} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm kiếm trong nhật ký..."
            className="h-10 w-full rounded-lg bg-surface-muted/60 pl-9 pr-8 text-xs sm:text-sm text-ink placeholder:text-ink-faint focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary-200 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-2.5 flex items-center text-ink-faint hover:text-ink"
              aria-label="Xóa tìm kiếm"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Time Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="diary-month-select" className="text-xs text-ink-muted">
            Thời gian:
          </label>
          <div className="relative flex items-center">
            <select
              id="diary-month-select"
              aria-label="Lọc nhật ký theo tháng"
              value={selectedMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="h-10 appearance-none rounded-lg border border-surface-muted bg-surface-muted/60 pl-3 pr-8 text-xs font-semibold text-ink shadow-xs transition hover:bg-surface-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary-200 cursor-pointer"
            >
              <option value="all">Tất cả thời gian</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
            <Calendar
              size={14}
              className="pointer-events-none absolute right-2.5 text-ink-muted"
            />
          </div>
        </div>
      </div>

      {/* Row 2: Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {chips.map((chip) => {
          const isActive = selectedType === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => onTypeChange(chip.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'bg-[#18392b] text-white shadow-xs'
                  : 'bg-surface-muted/60 text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              {chip.icon}
              <span>{chip.label}</span>
              <span
                className={`text-[11px] ${
                  isActive ? 'text-primary-200 font-semibold' : 'text-ink-faint'
                }`}
              >
                ({chip.count})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DiaryFilterBar;
