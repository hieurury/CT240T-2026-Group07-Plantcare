import React from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Droplets,
  FlaskConical,
  MapPin,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { CareTaskItem } from '../../../types/garden';

interface TodayCareTasksProps {
  tasks: CareTaskItem[];
  onToggleTask: (taskId: string) => void;
}

export const TodayCareTasks: React.FC<TodayCareTasksProps> = ({ tasks, onToggleTask }) => {
  const completedCount = tasks.filter((t) => t.completed).length;

  const getTaskIcon = (type: CareTaskItem['type']) => {
    switch (type) {
      case 'water':
        return <Droplets size={16} className="text-[#0284c7]" />;
      case 'fertilizer':
        return <FlaskConical size={16} className="text-[#d97706]" />;
      case 'prune':
        return <Scissors size={16} className="text-[#0284c7]" />;
      case 'sunlight':
        return <Sun size={16} className="text-[#eab308]" />;
      case 'general':
        return <ShieldCheck size={16} className="text-primary-600" />;
      default:
        return <CheckCircle2 size={16} className="text-primary-600" />;
    }
  };

  const getTaskIconBg = (type: CareTaskItem['type']) => {
    switch (type) {
      case 'water':
        return 'bg-[#f0f9ff]';
      case 'fertilizer':
        return 'bg-[#fffbeb]';
      case 'prune':
        return 'bg-[#f0fdf4]';
      case 'sunlight':
        return 'bg-[#fefce8]';
      default:
        return 'bg-primary-50';
    }
  };

  return (
    <div className="rounded-xl bg-surface p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-surface-muted pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
              <Calendar size={15} />
            </span>
            <h2 className="text-base font-bold text-ink">Nhiệm vụ chăm sóc hôm nay</h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Đã hoàn thành {completedCount}/{tasks.length} lịch chăm bón
          </p>
        </div>

        <span className="rounded-md bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-muted">
          Hôm nay
        </span>
      </div>

      {/* Task list */}
      <div className="mt-3.5 space-y-2.5">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center text-ink-muted">
            <CheckCircle2 size={32} className="text-primary-600 mb-2 opacity-80" />
            <p className="text-xs sm:text-sm font-semibold text-ink">Không có nhiệm vụ cần làm hôm nay</p>
            <p className="text-[11px] text-ink-faint mt-0.5">
              Tất cả cây đã được chăm sóc chu đáo, hoặc bạn có thể thiết lập thêm lịch mới tại tab "Lịch chăm sóc".
            </p>
          </div>
        ) : (
          tasks.map((task) => {
            return (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`group flex items-center justify-between gap-3 rounded-lg p-3 transition cursor-pointer border ${
                  task.completed
                    ? 'border-transparent bg-surface-muted/50 opacity-90'
                    : 'border-surface-muted/60 bg-surface hover:bg-surface-muted/30 hover:border-primary-200'
                }`}
              >
              <div className="flex items-center gap-3 min-w-0">
                {/* Type Icon */}
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${getTaskIconBg(
                    task.type
                  )}`}
                >
                  {getTaskIcon(task.type)}
                </div>

                {/* Details */}
                <div className="min-w-0">
                  <p
                    className={`truncate text-xs sm:text-sm font-semibold ${
                      task.completed ? 'text-ink-muted line-through' : 'text-ink'
                    }`}
                  >
                    <span>{task.title}</span>
                    <span className="text-ink-muted font-normal"> — </span>
                    <span className="text-primary-700 font-semibold">{task.plantName}</span>
                  </p>
                  <div className="mt-0.5 flex items-center gap-3 text-[11px] text-ink-faint">
                    <span className="flex items-center gap-1">
                      <Clock size={11} />
                      <span>{task.time}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={11} className="text-primary-600" />
                      <span>{task.location}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Status / Check action */}
              <div className="shrink-0">
                {task.completed ? (
                  <button
                    type="button"
                    title="Bấm để hoàn tác"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTask(task.id);
                    }}
                    className="group/undo inline-flex items-center gap-1.5 rounded-md bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-800 transition hover:bg-warning-bg hover:text-warning cursor-pointer"
                  >
                    <Check size={13} strokeWidth={2.5} aria-hidden="true" className="group-hover/undo:hidden" />
                    <span className="group-hover/undo:hidden">Đã hoàn thành</span>
                    <RotateCcw size={13} aria-hidden="true" className="hidden group-hover/undo:inline" />
                    <span className="hidden group-hover/undo:inline">Hoàn tác</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTask(task.id);
                    }}
                    className="flex size-6 items-center justify-center rounded-md border-2 border-ink-faint/40 transition group-hover:border-primary-500 hover:bg-primary-50"
                    aria-label={`Hoàn thành ${task.title}`}
                  />
                )}
              </div>
            </div>
          );
        }))}
      </div>
    </div>
  );
};

export default TodayCareTasks;
