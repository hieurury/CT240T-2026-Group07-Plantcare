import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { ScheduleDay } from './scheduleTypes';

export interface DroppableDayColumnProps {
  day: ScheduleDay;
  children: React.ReactNode;
}

// Một cột ngày của bảng tuần. Id của vùng thả chính là ngày yyyy-MM-dd;
// ngày đã qua không nhận thả và mờ đi khi đang kéo.
export const DroppableDayColumn: React.FC<DroppableDayColumnProps> = ({ day, children }) => {
  const { setNodeRef, isOver, active } = useDroppable({
    id: day.fullDate,
    disabled: day.isPast,
  });

  const isDraggingAny = active !== null;
  const stateClass =
    isOver && !day.isPast
      ? 'bg-primary-50 border-primary-500 ring-2 ring-primary-200'
      : isDraggingAny && day.isPast
      ? 'bg-surface-muted/30 border-surface-muted/70 opacity-50'
      : day.tasks.length > 0
      ? 'bg-surface border-primary-200/80 shadow-xs ring-1 ring-primary-100/50'
      : 'bg-surface-muted/30 border-surface-muted/70';

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl border p-3 min-h-[280px] transition ${stateClass}`}
    >
      {children}
    </div>
  );
};

export default DroppableDayColumn;
