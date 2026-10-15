import React, { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FlaskConical,
  Plus,
  Scissors,
  Sparkles,
  Sun,
  AlertTriangle,
  Clock,
  Radio,
  Coffee,
} from 'lucide-react';

interface ScheduleTask {
  id: string;
  type: 'water' | 'sunlight' | 'fertilizer' | 'ai-check' | 'mist' | 'prune' | 'garden-water';
  typeLabel: string;
  time: string;
  plantName: string;
  note: string;
  completed: boolean;
  isAlert?: boolean;
}

interface ScheduleDay {
  dayName: string;
  dateStr: string;
  isCompletedDay?: boolean;
  badgeCount?: string;
  isRestDay?: boolean;
  tasks: ScheduleTask[];
}

export const CareScheduleView: React.FC = () => {
  const [scheduleDays, setScheduleDays] = useState<ScheduleDay[]>([
    {
      dayName: 'Thứ 2',
      dateStr: '14/10',
      isCompletedDay: true,
      tasks: [
        {
          id: 'task-mon-1',
          type: 'water',
          typeLabel: 'Tưới nước',
          time: '08:30',
          plantName: 'Lưỡi Hổ',
          note: '150ml vòi phun sương',
          completed: true,
        },
      ],
    },
    {
      dayName: 'Thứ 3',
      dateStr: '15/10',
      isCompletedDay: true,
      tasks: [
        {
          id: 'task-tue-1',
          type: 'sunlight',
          typeLabel: 'Phơi nắng',
          time: '07:00',
          plantName: 'Sen Đá Ngọc',
          note: 'Ban công Đông (1.5h)',
          completed: true,
        },
      ],
    },
    {
      dayName: 'Thứ 4',
      dateStr: '16/10',
      badgeCount: '4 việc',
      tasks: [
        {
          id: 'task-wed-1',
          type: 'water',
          typeLabel: 'Tưới nước',
          time: '08:00',
          plantName: 'Monstera Deliciosa',
          note: '350ml nước lọc ẩm',
          completed: false,
        },
        {
          id: 'task-wed-2',
          type: 'fertilizer',
          typeLabel: 'Bón phân',
          time: '10:00',
          plantName: 'Cây Kim Tiền',
          note: 'NPK 20-20-20 pha loãng',
          completed: false,
        },
        {
          id: 'task-wed-3',
          type: 'ai-check',
          typeLabel: 'AI Kiểm tra',
          time: '15:00',
          plantName: 'Cây Lan Ý',
          note: 'Kiểm tra đốm nâu lá',
          completed: false,
          isAlert: true,
        },
        {
          id: 'task-wed-4',
          type: 'mist',
          typeLabel: 'Phun sương',
          time: '17:30',
          plantName: 'Trầu Bà Thạch',
          note: 'Cấp ẩm chiều ban công',
          completed: false,
        },
      ],
    },
    {
      dayName: 'Thứ 5',
      dateStr: '17/10',
      badgeCount: '1 việc',
      tasks: [
        {
          id: 'task-thu-1',
          type: 'water',
          typeLabel: 'Tưới nước',
          time: '08:30',
          plantName: 'Trầu Bà Cẩm Thạch',
          note: '200ml ẩm gốc, kiểm tra rễ',
          completed: false,
        },
      ],
    },
    {
      dayName: 'Thứ 6',
      dateStr: '18/10',
      badgeCount: '1 việc',
      tasks: [
        {
          id: 'task-fri-1',
          type: 'prune',
          typeLabel: 'Cắt tỉa',
          time: '16:30',
          plantName: 'Bàng Singapore',
          note: 'Tỉa lá già, vệ sinh kéo cồn',
          completed: false,
        },
      ],
    },
    {
      dayName: 'Thứ 7',
      dateStr: '19/10',
      badgeCount: '1 việc',
      tasks: [
        {
          id: 'task-sat-1',
          type: 'garden-water',
          typeLabel: 'Tưới vườn',
          time: '08:00',
          plantName: 'Toàn bộ Vườn Đứng',
          note: 'Chế độ tưới chậm 15 phút',
          completed: false,
        },
      ],
    },
    {
      dayName: 'Chủ Nhật',
      dateStr: '20/10',
      isRestDay: true,
      tasks: [],
    },
  ]);

  const toggleTask = (dayIndex: number, taskId: string) => {
    setScheduleDays((prev) =>
      prev.map((day, idx) => {
        if (idx !== dayIndex) return day;
        return {
          ...day,
          tasks: day.tasks.map((task) =>
            task.id === taskId ? { ...task, completed: !task.completed } : task
          ),
        };
      })
    );
  };

  const getTaskIcon = (type: ScheduleTask['type']) => {
    switch (type) {
      case 'water':
      case 'garden-water':
      case 'mist':
        return <Droplets size={12} className="text-[#0284c7]" />;
      case 'sunlight':
        return <Sun size={12} className="text-[#eab308]" />;
      case 'fertilizer':
        return <FlaskConical size={12} className="text-[#059669]" />;
      case 'ai-check':
        return <Sparkles size={12} className="text-danger" />;
      case 'prune':
        return <Scissors size={12} className="text-[#d97706]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header row with title & Create button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
              <span>Lịch chăm sóc vườn cây</span>
              <Calendar size={20} className="text-primary-600" />
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Quản lý chu kỳ nước, dinh dưỡng & sức khỏe từng cây theo lịch khoa học
          </p>
        </div>

        <button
          type="button"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-500 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-600 active:scale-98 shrink-0"
        >
          <Plus size={15} />
          <span>Tạo lịch chăm sóc mới</span>
        </button>
      </div>

      {/* 2. Main Calendar Week Board */}
      <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60 space-y-4">
        {/* Navigation & Status Indicators */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-surface-muted pb-3.5">
          {/* Week range */}
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-surface-muted bg-surface-muted/40 p-0.5">
              <button
                type="button"
                className="flex size-7 items-center justify-center rounded text-ink-muted hover:bg-surface hover:text-ink transition"
                aria-label="Tuần trước"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="flex size-7 items-center justify-center rounded text-ink-muted hover:bg-surface hover:text-ink transition"
                aria-label="Tuần sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-ink">
              14 Tháng 10 – 20 Tháng 10, 2026
            </h3>
          </div>

          {/* Legend dots */}
          <div className="flex items-center gap-4 text-xs text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary-600" />
              <span>Đang chờ thực hiện</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-surface-muted border border-ink-faint" />
              <span>Đã hoàn tất</span>
            </span>
          </div>
        </div>

        {/* 7 Days Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {scheduleDays.map((day, dayIdx) => (
            <div
              key={day.dayName}
              className={`flex flex-col rounded-xl border p-3 min-h-[290px] transition ${
                day.dayName === 'Thứ 4'
                  ? 'bg-surface border-primary-300 shadow-xs ring-1 ring-primary-100'
                  : 'bg-surface-muted/30 border-surface-muted/70 hover:bg-surface hover:border-primary-200'
              }`}
            >
              {/* Day Header */}
              <div className="flex items-center justify-between border-b border-surface-muted/70 pb-2 mb-2.5">
                <div>
                  <p className="text-xs font-semibold text-ink">{day.dayName}</p>
                  <p className="text-[11px] text-ink-faint font-medium">{day.dateStr}</p>
                </div>

                {day.isCompletedDay && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                )}

                {day.badgeCount && (
                  <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                    {day.badgeCount}
                  </span>
                )}

                {day.isRestDay && (
                  <span className="text-ink-faint">
                    <Coffee size={14} />
                  </span>
                )}
              </div>

              {/* Tasks List */}
              <div className="flex-1 space-y-2">
                {day.isRestDay ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-3 text-ink-faint border border-dashed border-surface-muted rounded-lg">
                    <span className="flex size-8 items-center justify-center rounded-full bg-surface-muted mb-2 text-ink-muted">
                      <Coffee size={16} />
                    </span>
                    <p className="text-xs font-bold text-ink">Ngày nghỉ của cây</p>
                    <p className="text-[11px] text-ink-muted mt-1 leading-snug">
                      Không có tác vụ nặng. Để đất thông thoáng tự nhiên.
                    </p>
                  </div>
                ) : (
                  day.tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => toggleTask(dayIdx, task.id)}
                      className={`group flex flex-col p-2.5 rounded-lg border text-xs transition cursor-pointer ${
                        task.completed
                          ? 'bg-surface-muted/60 border-transparent opacity-85'
                          : task.isAlert
                          ? 'bg-[#fff5f5] border-danger/30 hover:border-danger/60'
                          : 'bg-surface border-surface-muted hover:border-primary-200 hover:shadow-xs'
                      }`}
                    >
                      {/* Top line: Type + Time */}
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="flex items-center gap-1 font-semibold text-ink-muted">
                          {getTaskIcon(task.type)}
                          <span className={task.isAlert ? 'text-danger' : ''}>
                            {task.typeLabel}
                          </span>
                        </span>
                        <span className="text-[10px] text-ink-faint flex items-center gap-0.5">
                          <Clock size={10} />
                          {task.time}
                        </span>
                      </div>

                      {/* Plant name */}
                      <p
                        className={`font-bold text-xs truncate ${
                          task.completed
                            ? 'line-through text-ink-muted'
                            : task.isAlert
                            ? 'text-danger'
                            : 'text-ink'
                        }`}
                      >
                        {task.plantName}
                      </p>

                      {/* Instruction note */}
                      <p className="text-[10px] text-ink-faint mt-0.5 line-clamp-2 leading-tight">
                        {task.note}
                      </p>

                      {/* Completed button / checkbox */}
                      <div className="mt-2 pt-1 border-t border-surface-muted/50 flex items-center justify-between">
                        {task.completed ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700">
                            <Check size={11} strokeWidth={2.5} />
                            <span>Đã hoàn thành</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] text-ink-faint group-hover:text-primary-700">
                            <span className="size-3.5 rounded border border-ink-faint/50 group-hover:border-primary-500 flex items-center justify-center" />
                            <span>Chưa thực hiện</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Bottom 3 Summary Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Widget 1: Tiến độ tuần này */}
        <div className="rounded-xl bg-surface p-5 shadow-sm border border-surface-muted/60 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-ink flex items-center gap-1.5">
              <Calendar size={15} className="text-primary-600" />
              <span>Tiến độ tuần này</span>
            </h4>
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-bold text-primary-800">
              38% xong
            </span>
          </div>

          <div>
            <p className="text-2xl font-bold text-ink">
              3<span className="text-sm font-normal text-ink-faint">/8</span>{' '}
              <span className="text-xs font-medium text-ink-muted">
                Tác vụ đã hoàn tất đúng kế hoạch
              </span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div className="h-full bg-primary-500 rounded-full w-[38%]" />
            </div>
            <p className="mt-2 text-[11px] text-ink-faint">Còn 5 tác vụ trong 4 ngày tới</p>
          </div>
        </div>

        {/* Widget 2: Cần chú ý nhất hôm nay */}
        <div className="rounded-xl bg-[#fffaf5] p-5 shadow-sm border border-[#fed7aa]/60 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-[#c2410c] flex items-center gap-1.5">
              <AlertTriangle size={15} className="text-[#ea580c]" />
              <span>Cần chú ý nhất hôm nay</span>
            </h4>
            <span className="rounded-full bg-[#ffedd5] px-2 py-0.5 text-[11px] font-bold text-[#c2410c]">
              Ưu tiên cao
            </span>
          </div>

          <div>
            <p className="font-bold text-sm text-ink">Cây Lan Ý (Chậu 04)</p>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">
              Chẩn đoán bệnh Đốm lá Cercospora. Hẹn quét AI tái khám sinh học lúc 15:00 hôm nay sau 48h cách ly.
            </p>
            <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-[#fed7aa]/40">
              <span className="text-[11px] font-semibold text-[#c2410c]">
                Tình trạng: Đang theo dõi sát
              </span>
              <button
                type="button"
                className="text-xs font-bold text-danger hover:underline"
              >
                Xem hồ sơ bệnh
              </button>
            </div>
          </div>
        </div>

        {/* Widget 3: Dự báo vi khí hậu & Tưới AI */}
        <div className="rounded-xl bg-[#f0fdf4] p-5 shadow-sm border border-primary-200/60 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-primary-900 flex items-center gap-1.5">
              <Radio size={15} className="text-primary-600" />
              <span>Dự báo vi khí hậu & Tưới AI</span>
            </h4>
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-bold text-primary-800">
              Khuyến dùng
            </span>
          </div>

          <div>
            <div className="flex items-center gap-3 text-xs font-semibold text-primary-800">
              <span className="flex items-center gap-1">
                <Droplets size={12} className="text-[#0284c7]" />
                <span>76% Độ ẩm</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Sun size={12} className="text-[#eab308]" />
                <span>28°C Nhiệt độ</span>
              </span>
            </div>
            <p className="text-xs text-primary-950/90 mt-1.5 leading-relaxed">
              Độ ẩm không khí cao. <strong className="text-primary-900">Giảm 20% lượng nước tưới sáng nay</strong> để tránh ngập úng rễ và phòng ngừa nấm mốc.
            </p>
            <p className="mt-2 text-[10px] text-primary-700 italic">
              Cập nhật tự động từ trạm cảm biến ban công
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareScheduleView;
