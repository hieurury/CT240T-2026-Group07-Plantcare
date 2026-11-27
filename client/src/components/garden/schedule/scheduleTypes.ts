// Kiểu dữ liệu của bảng lịch tuần (tab "Lịch chăm sóc"), dùng chung cho
// CareScheduleView, DraggableTaskCard và DroppableDayColumn.

export interface ScheduleTask {
  /** `task-<scheduleId>-<yyyy-MM-dd>`: gồm cả ngày nên không lẫn giữa các tuần */
  id: string;
  scheduleId: number;
  plantId: number;
  type: 'water' | 'fertilizer' | 'prune' | 'general';
  typeLabel: string;
  time: string;
  plantName: string;
  note: string;
  completed: boolean;
  isAlert?: boolean;
}

export interface ScheduleDay {
  dayName: string;
  dateStr: string;
  fullDate: string; // YYYY-MM-DD
  /** Ngày đã qua: không thả được việc vào đây */
  isPast: boolean;
  /** Ngày trong tương lai: chưa thể đánh dấu đã chăm sóc */
  isFuture: boolean;
  isCompletedDay?: boolean;
  badgeCount?: string;
  isRestDay?: boolean;
  tasks: ScheduleTask[];
}
