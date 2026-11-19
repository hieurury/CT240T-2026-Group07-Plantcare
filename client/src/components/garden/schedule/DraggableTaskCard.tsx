import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Check, Clock, Droplets, FlaskConical, Pencil, Scissors, ShieldCheck, Trash2 } from 'lucide-react';
import type { ScheduleTask } from './scheduleTypes';

export interface DraggableTaskCardProps {
  task: ScheduleTask;
  /** Ngày (yyyy-MM-dd) của cột đang chứa thẻ này */
  fullDate: string;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

// Thẻ một việc trong bảng tuần. Kéo sang cột ngày khác để dời cả lịch; việc đã xong thì khóa kéo.
// Bấm vào thẻ vẫn đánh dấu xong/chưa xong như cũ.
export const DraggableTaskCard: React.FC<DraggableTaskCardProps> = ({
  task,
  fullDate,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { fromDate: fullDate },
    disabled: task.completed,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const renderTaskIcon = (type: ScheduleTask['type']) => {
    switch (type) {
      case 'fertilizer':
        return <FlaskConical size={12} className="text-warning" />;
      case 'prune':
        return <Scissors size={12} className="text-primary-700" />;
      case 'general':
        return <ShieldCheck size={12} className="text-primary-600" />;
      default:
        return <Droplets size={12} className="text-primary-600" />;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onToggle}
      className={`group flex flex-col p-2.5 rounded-lg border text-xs transition ${
        isDragging
          ? 'relative z-50 cursor-grabbing bg-surface border-primary-400 shadow-lg ring-2 ring-primary-200'
          : task.completed
          ? 'bg-surface-muted/60 border-transparent opacity-85 cursor-pointer'
          : 'bg-surface border-surface-muted hover:border-primary-300 hover:shadow-xs cursor-grab'
      }`}
    >
      <div className="flex items-center justify-between text-[11px] mb-1">
        <span className="flex items-center gap-1 font-semibold text-primary-700">
          {renderTaskIcon(task.type)}
          <span>{task.typeLabel}</span>
        </span>
        <span className="text-[10px] text-ink-faint flex items-center gap-0.5">
          <Clock size={10} />
          {task.time}
        </span>
      </div>

      <p
        className={`font-bold text-xs truncate ${
          task.completed ? 'line-through text-ink-muted' : 'text-ink'
        }`}
      >
        {task.plantName}
      </p>

      <p className="text-[10px] text-ink-faint mt-0.5 line-clamp-2 leading-tight">{task.note}</p>

      <div className="mt-2 pt-1 border-t border-surface-muted/50 flex items-center justify-between">
        {task.completed ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700">
            <Check size={11} strokeWidth={2.5} />
            <span>Đã xong</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] text-ink-faint group-hover:text-primary-700">
            <span className="size-3.5 rounded border border-ink-faint/50 group-hover:border-primary-500 flex items-center justify-center" />
            <span>Chưa làm</span>
          </span>
        )}

        {/* keydown không nổi lên thẻ để Enter/Space trên nút không bật chế độ kéo bằng bàn phím */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            onKeyDown={(e) => e.stopPropagation()}
            title="Cập nhật lịch này"
            aria-label={`Cập nhật lịch chăm sóc ${task.plantName}`}
            className="text-ink-faint hover:text-primary-700 p-0.5 rounded transition cursor-pointer"
          >
            <Pencil size={12} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            onKeyDown={(e) => e.stopPropagation()}
            title="Xóa lịch này"
            aria-label={`Xóa lịch chăm sóc ${task.plantName}`}
            className="text-ink-faint hover:text-red-600 p-0.5 rounded transition cursor-pointer"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DraggableTaskCard;
