import React from 'react';
import {
  Calendar,
  Check,
  Eye,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import type { DiaryDateGroup, DiaryItem } from '../../../types/garden';
import { normalizeImageUrl } from '../../../services/gardenService';

interface DiaryTimelineFeedProps {
  groups: DiaryDateGroup[];
  onViewItemDetail?: (item: DiaryItem) => void;
}

export const DiaryTimelineFeed: React.FC<DiaryTimelineFeedProps> = ({
  groups,
  onViewItemDetail,
}) => {
  const getTypeTagStyle = (type: DiaryItem['type']) => {
    switch (type) {
      case 'water':
        return 'bg-[#f0f9ff] text-[#0284c7] border-[#bae6fd]';
      case 'fertilizer':
        return 'bg-[#ecfdf5] text-[#059669] border-[#a7f3d0]';
      case 'prune':
        return 'bg-[#fffbeb] text-[#d97706] border-[#fde68a]';
      case 'fungus':
        return 'bg-[#fff1f2] text-danger border-[#fecdd3]';
      default:
        return 'bg-surface-muted text-ink-muted border-surface-muted';
    }
  };

  return (
    <div className="relative pl-6 sm:pl-8 space-y-8">
      {/* Vertical Timeline Guide Line */}
      <div className="absolute left-2.5 sm:left-3.5 top-3 bottom-3 w-0.5 bg-primary-200/70" />

      {groups.map((group) => {
        const isDangerGroup = group.badgeType === 'danger';

        return (
          <div key={group.id} className="relative space-y-4">
            {/* Timeline Dot & Date Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {/* Node Dot on Timeline */}
                <div
                  className={`absolute -left-6 sm:-left-8 flex size-6 items-center justify-center rounded-full bg-surface border-2 shadow-xs ${
                    isDangerGroup
                      ? 'border-danger text-danger'
                      : 'border-primary-500 text-primary-600'
                  }`}
                >
                  <Calendar size={12} />
                </div>

                {/* Date title */}
                <h3 className="text-sm sm:text-base font-bold text-ink">
                  {group.dateTitle}
                </h3>
              </div>

              {/* Date Group Badge */}
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isDangerGroup
                    ? 'bg-danger-bg text-danger'
                    : 'bg-primary-50 text-primary-700'
                }`}
              >
                {group.badgeLabel}
              </span>
            </div>

            {/* List of items in this date */}
            <div className="space-y-3">
              {group.items.map((item) => {
                const isQuarantine = item.isQuarantine;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl bg-surface p-4 sm:p-5 shadow-sm transition hover:shadow-md border ${
                      isQuarantine
                        ? 'border-danger/30 bg-[#fffdfd]'
                        : 'border-surface-muted/60'
                    }`}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      {/* Left: Thumbnail + Main Content */}
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        {/* Thumbnail */}
                        <img
                          src={normalizeImageUrl(item.thumbnailUrl)}
                          alt={item.plantName}
                          className="size-16 sm:size-18 rounded-lg object-cover shrink-0 shadow-2xs"
                        />

                        {/* Content */}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          {/* Tags row */}
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            {/* Type tag */}
                            <span
                              className={`rounded-md border px-2 py-0.5 font-semibold text-[11px] ${getTypeTagStyle(
                                item.type
                              )}`}
                            >
                              {item.typeLabel}
                            </span>

                            {/* Time */}
                            <span className="text-[11px] text-ink-faint">
                              {item.time}
                            </span>

                            {/* Status tag */}
                            {item.statusLabel && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                  item.statusType === 'completed'
                                    ? 'bg-primary-100 text-primary-800'
                                    : 'bg-[#fef3c7] text-[#92400e]'
                                }`}
                              >
                                {item.statusType === 'completed' && (
                                  <Check size={11} strokeWidth={2.5} />
                                )}
                                {item.statusType === 'warning' && (
                                  <AlertTriangle size={11} />
                                )}
                                <span>{item.statusLabel}</span>
                              </span>
                            )}

                            {/* AI suggested tag */}
                            {item.isAiSuggested && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-[#e0f2fe] px-2 py-0.5 text-[11px] font-semibold text-[#0369a1]">
                                <Sparkles size={11} />
                                <span>AI đề xuất</span>
                              </span>
                            )}
                          </div>

                          {/* Plant name & scientific name */}
                          <div>
                            <h4 className="text-sm sm:text-base font-bold text-ink">
                              <span>{item.plantName}</span>{' '}
                              <span className="text-xs sm:text-sm font-normal text-ink-muted italic">
                                ({item.scientificName})
                              </span>
                            </h4>
                          </div>

                          {/* Description */}
                          <p className="text-xs sm:text-[13px] leading-relaxed text-ink-muted">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Right: Location & Action Button */}
                      <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start gap-2.5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-surface-muted">
                        <div className="text-left md:text-right">
                          <p className="text-[11px] text-ink-faint">Vị trí chậu</p>
                          <p
                            className={`text-xs font-semibold ${
                              isQuarantine ? 'text-danger' : 'text-ink'
                            }`}
                          >
                            {item.location}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onViewItemDetail?.(item)}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition active:scale-98 ${
                            isQuarantine
                              ? 'border-danger/30 text-danger bg-danger-bg/40 hover:bg-danger-bg'
                              : 'border-surface-muted bg-surface text-ink hover:bg-surface-muted'
                          }`}
                        >
                          <Eye size={13} />
                          <span>Xem chi tiết</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DiaryTimelineFeed;
