import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Radio,
  Coffee,
  Loader2,
  X,
} from 'lucide-react';
import {
  gardenApiService,
  type CareScheduleDTO,
  type PlantDTO,
} from '../../../services/gardenService';
import { getErrorMessage } from '../../../services/apiClient';
import { plantHealthService } from '../../../services/plantHealthService';
import UpdateCareScheduleModal from '../../users/plant-health/UpdateCareScheduleModal';
import type { CareScheduleResponse } from '../../../types/care';
import type { CareScheduleFormValues } from '../../../types/plantHealth';
import { toCareScheduleRequest, toDateInputValue } from '../../../utils/plantHealth';
import type { ScheduleDay, ScheduleTask } from './scheduleTypes';
import WeekDndBoard from './WeekDndBoard';
import DroppableDayColumn from './DroppableDayColumn';
import DraggableTaskCard from './DraggableTaskCard';

export const CareScheduleView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const [schedules, setSchedules] = useState<CareScheduleDTO[]>([]);
  // Tuần đang xem so với tuần này: 0 = tuần này, -1 = tuần trước, 1 = tuần sau
  const [weekOffset, setWeekOffset] = useState(0);
  // Các tác vụ đã đánh dấu xong (id gồm cả ngày nên không lẫn giữa các tuần)
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(() => new Set());

  // Modal tạo lịch mới
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newPlantId, setNewPlantId] = useState<number>(0);
  const [newInterval, setNewInterval] = useState<number>(3);
  const [newTime, setNewTime] = useState<string>('08:00');
  const [newDosage, setNewDosage] = useState<string>('Tưới 200ml nước đều quanh gốc cây');
  const [newStartDate, setNewStartDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal sửa lịch (2.1.7.2): id lịch đang sửa, null khi đóng
  const [editingScheduleId, setEditingScheduleId] = useState<number | null>(null);

  // Lỗi của thao tác xóa lịch, hiện ngay trên bảng thay vì chỉ ghi console
  const [actionError, setActionError] = useState<string | null>(null);
  // Thông báo thành công của thao tác kéo thả dời lịch
  const [notice, setNotice] = useState<string | null>(null);
  // Cờ "vừa thả xong": trình duyệt vẫn bắn "click" sau khi kéo xong, cần bỏ qua để không đánh dấu xong nhầm
  const justDragged = useRef(false);
  const markDragEnded = () => {
    justDragged.current = true;
    setTimeout(() => {
      justDragged.current = false;
    }, 150);
  };

  // Thứ 2 của tuần đang xem (tuần này + weekOffset tuần)
  const monday = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDay();
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const start = new Date(now);
    start.setDate(now.getDate() + distanceToMonday + weekOffset * 7);
    return start;
  }, [weekOffset]);

  // Sinh 7 ngày của tuần đang xem từ lịch đã tải; đổi tuần không cần gọi lại API
  const scheduleDays = useMemo<ScheduleDay[]>(() => {
    const plantMap = new Map<number, PlantDTO>(plants.map((p) => [p.id, p]));
    const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];
    const todayStr = toDateInputValue(new Date());
    const days: ScheduleDay[] = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const fullDate = `${yyyy}-${mm}-${dd}`;
      const dateStr = `${dd}/${mm}`;

      // Lọc các lịch trùng ngày đến hạn hoặc theo chu kỳ
      const dayTasks: ScheduleTask[] = [];

      schedules.forEach((sch) => {
        if (!sch.isActive) return;
        const p = plantMap.get(sch.plantId);
        if (!p) return; // Chỉ lấy lịch chăm sóc cho các cây thuộc sở hữu của người dùng hiện tại

        let matches = false;
        if (sch.nextDueDate === fullDate) {
          matches = true;
        } else if (sch.nextDueDate) {
          const dueDate = new Date(sch.nextDueDate);
          const diffDays = Math.round((d.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays >= 0 && sch.intervalDay > 0 && diffDays % sch.intervalDay === 0) {
            matches = true;
          }
        }

        if (matches) {
          const taskId = `task-${sch.id}-${fullDate}`;
          dayTasks.push({
            id: taskId,
            scheduleId: sch.id,
            plantId: sch.plantId,
            type: 'water',
            typeLabel: 'Tưới nước',
            time: sch.reminderTime ? sch.reminderTime.substring(0, 5) : '08:00',
            plantName: p.plantName,
            note: sch.dosageNotes || 'Tưới ẩm gốc và kiểm tra lá',
            completed: completedTaskIds.has(taskId),
          });
        }
      });

      days.push({
        dayName: dayNames[i],
        dateStr,
        fullDate,
        isPast: fullDate < todayStr,
        badgeCount: dayTasks.length > 0 ? `${dayTasks.length} việc` : undefined,
        isRestDay: dayTasks.length === 0,
        tasks: dayTasks,
      });
    }

    return days;
  }, [monday, schedules, plants, completedTaskIds]);

  // Nhãn khoảng ngày của tuần đang xem, ví dụ "02/11 – 08/11/2026"
  const weekRangeLabel = useMemo(() => {
    const first = scheduleDays[0];
    const last = scheduleDays[scheduleDays.length - 1];
    if (!first || !last) return '';
    return `${first.dateStr} – ${last.dateStr}/${last.fullDate.slice(0, 4)}`;
  }, [scheduleDays]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [allPlants, allSchedules] = await Promise.all([
        gardenApiService.getUserPlants(),
        gardenApiService.getCareSchedules(),
      ]);

      setPlants(allPlants);
      setSchedules(allSchedules);
      if (allPlants.length > 0 && newPlantId === 0) {
        setNewPlantId(allPlants[0].id);
      }
    } catch (err) {
      console.error('Lỗi khi tải lịch chăm sóc:', err);
    } finally {
      setLoading(false);
    }
  }, [newPlantId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Đánh dấu hoàn thành task và ghi nhận Care Log lên backend
  const toggleTask = async (dayIndex: number, taskId: string, scheduleId: number) => {
    // Bỏ qua cú click do trình duyệt bắn ngay sau khi thả thẻ
    if (justDragged.current) return;
    const day = scheduleDays[dayIndex];
    const task = day?.tasks.find((t) => t.id === taskId);
    const newStatus = !task?.completed;

    setCompletedTaskIds((prev) => {
      const next = new Set(prev);
      if (newStatus) next.add(taskId);
      else next.delete(taskId);
      return next;
    });

    if (newStatus) {
      try {
        await gardenApiService.createCareLog({
          careScheduleId: scheduleId,
          performedAt: day.fullDate,
          healthNote: `Hoàn tất chăm sóc theo lịch ngày ${day.dateStr}`,
        });
      } catch (err) {
        console.warn('Lỗi khi tạo nhật ký:', err);
      }
    }
  };

  // Kéo một việc sang ngày khác: dời cả lịch bằng cách đặt lại nextDueDate = ngày thả (giữ nguyên chu kỳ)
  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    markDragEnded();
    if (!over) return;

    const sourceDay = scheduleDays.find((d) => d.tasks.some((t) => t.id === active.id));
    const task = sourceDay?.tasks.find((t) => t.id === active.id);
    const targetDay = scheduleDays.find((d) => d.fullDate === over.id);
    if (!sourceDay || !task || !targetDay) return;
    if (targetDay.isPast || targetDay.fullDate === sourceDay.fullDate) return;

    const schedule = schedules.find((s) => s.id === task.scheduleId);
    if (!schedule) return;

    const previousDueDate = schedule.nextDueDate;
    const setDueDate = (dueDate: string) =>
      setSchedules((prev) =>
        prev.map((s) => (s.id === schedule.id ? { ...s, nextDueDate: dueDate } : s))
      );

    setActionError(null);
    setNotice(null);
    // Cập nhật lạc quan: thẻ chuyển ngày ngay, lỗi thì trả về chỗ cũ
    setDueDate(targetDay.fullDate);
    try {
      await plantHealthService.updateCareSchedule(schedule.id, {
        intervalDay: schedule.intervalDay,
        reminderTime: schedule.reminderTime,
        dosageNotes: schedule.dosageNotes ?? '',
        nextDueDate: targetDay.fullDate,
        isActive: schedule.isActive,
        plantId: schedule.plantId,
      });
      setNotice(
        `Đã dời lịch ${task.plantName} sang ${targetDay.dayName} (${targetDay.dateStr}), lặp mỗi ${schedule.intervalDay} ngày.`
      );
    } catch (err) {
      console.error('Lỗi khi dời lịch chăm sóc:', err);
      setDueDate(previousDueDate);
      setActionError(`Không thể dời lịch chăm sóc. ${getErrorMessage(err)}`);
    }
  };

  // Tạo lịch chăm sóc mới vào server
  const handleCreateSchedule =async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlantId) return;

    try {
      setIsSubmitting(true);
      await gardenApiService.createCareSchedule({
        plantId: Number(newPlantId),
        intervalDay: Number(newInterval),
        reminderTime: `${newTime}:00`,
        dosageNotes: newDosage.trim(),
        nextDueDate: newStartDate,
        isActive: true,
      });

      setIsCreateModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Không thể tạo lịch chăm sóc:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xóa lịch chăm sóc
  const handleDeleteSchedule = async (scheduleId: number) => {
    if (
      !window.confirm(
        'Bạn có chắc chắn muốn xóa lịch chăm sóc này? Toàn bộ nhật ký của lịch này cũng sẽ bị xóa.'
      )
    )
      return;
    setActionError(null);
    try {
      await gardenApiService.deleteCareSchedule(scheduleId);
      await loadData();
    } catch (err) {
      console.error('Lỗi khi xóa lịch chăm sóc:', err);
      setActionError(`Không thể xóa lịch chăm sóc. ${getErrorMessage(err)}`);
    }
  };

  // Cập nhật lịch chăm sóc đã có (PUT /care-schedule/{id}); ném lỗi để modal giữ nguyên và báo lỗi
  const handleUpdateSchedule = async (
    scheduleId: number,
    plantId: number,
    values: CareScheduleFormValues
  ) => {
    await plantHealthService.updateCareSchedule(
      scheduleId,
      toCareScheduleRequest(values, plantId)
    );
    // Đóng modal trước khi tải lại: loadData() bật màn hình tải nên modal sẽ bị gỡ.
    setEditingScheduleId(null);
    await loadData();
  };

  // Lịch đang sửa, đổi từ CareScheduleDTO sang kiểu modal cần (dosageNotes bắt buộc là chuỗi)
  const editingSchedule: CareScheduleResponse | null = (() => {
    const found = schedules.find((s) => s.id === editingScheduleId);
    return found
      ? {
          id: found.id,
          plantId: found.plantId,
          intervalDay: found.intervalDay,
          reminderTime: found.reminderTime,
          dosageNotes: found.dosageNotes ?? '',
          nextDueDate: found.nextDueDate,
          isActive: found.isActive,
          createdAt: found.createdAt ?? '',
        }
      : null;
  })();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang tải bảng lịch chu kỳ chăm sóc từ máy chủ...</p>
      </div>
    );
  }

  const totalTasksInWeek = scheduleDays.reduce((acc, d) => acc + d.tasks.length, 0);
  const completedTasksInWeek = scheduleDays.reduce(
    (acc, d) => acc + d.tasks.filter((t) => t.completed).length,
    0
  );
  const completionPercent =
    totalTasksInWeek > 0 ? Math.round((completedTasksInWeek / totalTasksInWeek) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề và nút Tạo lịch mới */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
            <span>Lịch chăm sóc vườn cây</span>
            <Calendar size={20} className="text-primary-600" />
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Quản lý chu kỳ nước, dinh dưỡng & sức khỏe từng cây theo dữ liệu thực từ máy chủ
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 px-3.5 text-xs font-semibold text-white shadow-sm transition active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus size={15} />
          <span>Tạo lịch chăm sóc mới</span>
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-semibold text-danger"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Đóng thông báo lỗi"
            className="shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-xs font-semibold text-primary-800"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
            className="shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 2. Bảng Lịch Tuần (Main Week Board) */}
      <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-surface-muted/60 space-y-4">
        {/* Navigation & Thống kê tuần */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-surface-muted pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-surface-muted bg-surface-muted/40 p-0.5">
              <button
                type="button"
                onClick={() => setWeekOffset((offset) => offset - 1)}
                className="flex size-7 items-center justify-center rounded text-ink-muted hover:bg-surface hover:text-ink transition cursor-pointer"
                aria-label="Tuần trước"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((offset) => offset + 1)}
                className="flex size-7 items-center justify-center rounded text-ink-muted hover:bg-surface hover:text-ink transition cursor-pointer"
                aria-label="Tuần sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-ink">
              {weekOffset === 0 ? 'Lịch trình 7 ngày tuần này' : 'Lịch trình 7 ngày'}
              <span className="ml-2 text-xs font-medium text-ink-muted">{weekRangeLabel}</span>
            </h3>
            {weekOffset !== 0 && (
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                className="rounded-lg border border-surface-muted px-2.5 py-1 text-[11px] font-semibold text-primary-700 hover:bg-primary-50 transition cursor-pointer"
              >
                Về tuần này
              </button>
            )}
          </div>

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

        {/* 7 Cột Ngày */}
        <WeekDndBoard
          onDragEnd={handleDragEnd}
          onDragCancel={markDragEnded}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3"
        >
          {scheduleDays.map((day, dayIdx) => (
            <DroppableDayColumn key={day.dayName} day={day}>
              {/* Tiêu đề ngày */}
              <div className="flex items-center justify-between border-b border-surface-muted/70 pb-2 mb-2.5">
                <div>
                  <p className="text-xs font-semibold text-ink">{day.dayName}</p>
                  <p className="text-[11px] text-ink-faint font-medium">{day.dateStr}</p>
                </div>

                {day.badgeCount && (
                  <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold text-primary-800">
                    {day.badgeCount}
                  </span>
                )}

                {day.isRestDay && (
                  <span className="text-ink-faint">
                    <Coffee size={14} />
                  </span>
                )}
              </div>

              {/* Danh sách nhiệm vụ trong ngày */}
              <div className="flex-1 space-y-2">
                {day.isRestDay ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-3 text-ink-faint border border-dashed border-surface-muted rounded-lg">
                    <span className="flex size-7 items-center justify-center rounded-full bg-surface-muted mb-1 text-ink-muted">
                      <Coffee size={14} />
                    </span>
                    <p className="text-xs font-semibold text-ink">Ngày nghỉ</p>
                    <p className="text-[10px] text-ink-faint mt-0.5">
                      Đất thông thoáng tự nhiên.
                    </p>
                  </div>
                ) : (
                  day.tasks.map((task) => (
                    <DraggableTaskCard
                      key={task.id}
                      task={task}
                      fullDate={day.fullDate}
                      onToggle={() => toggleTask(dayIdx, task.id, task.scheduleId)}
                      onEdit={() => setEditingScheduleId(task.scheduleId)}
                      onDelete={() => handleDeleteSchedule(task.scheduleId)}
                    />
                  ))
                )}
              </div>
            </DroppableDayColumn>
          ))}
        </WeekDndBoard>
        <p className="text-[11px] text-ink-faint">
          Mẹo: kéo một việc sang ngày khác để dời cả lịch chăm sóc đó (chu kỳ giữ nguyên). Không thả
          được vào ngày đã qua.
        </p>
      </div>

      {/* 3. Khối tóm tắt tiến độ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-surface p-5 shadow-sm border border-surface-muted/60 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-ink flex items-center gap-1.5">
              <Calendar size={15} className="text-primary-600" />
              <span>Tiến độ chăm sóc tuần này</span>
            </h4>
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-bold text-primary-800">
              {completionPercent}% hoàn thành
            </span>
          </div>

          <div>
            <p className="text-2xl font-bold text-ink">
              {completedTasksInWeek}
              <span className="text-sm font-normal text-ink-faint">/{totalTasksInWeek}</span>{' '}
              <span className="text-xs font-medium text-ink-muted">
                Tác vụ đã hoàn tất và ghi log
              </span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full bg-primary-500 rounded-full transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-ink-faint">
              Còn {totalTasksInWeek - completedTasksInWeek} tác vụ đang chờ thực hiện
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-primary-50/40 p-5 shadow-sm border border-primary-200/50 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-primary-900 flex items-center gap-1.5">
              <Radio size={15} className="text-primary-600" />
              <span>Tổng số lịch đang hoạt động</span>
            </h4>
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-bold text-primary-800">
              {schedules.filter((s) => s.isActive && plants.some((p) => p.id === s.plantId)).length} chu kỳ
            </span>
          </div>

          <div>
            <p className="text-xs text-primary-950/90 leading-relaxed">
              Các lịch chăm sóc được đồng bộ tự động với máy chủ cơ sở dữ liệu. Bấm vào từng tác vụ để xác nhận hoàn thành và lưu vào nhật ký chăm sóc.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Modal Tạo Lịch Chăm Sóc Mới */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-surface-muted p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-surface-muted pb-3">
              <h3 className="text-base font-bold text-ink">Thiết lập lịch chăm sóc mới</h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-ink-faint hover:text-ink rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="space-y-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-ink">Chọn cây cần lập lịch</label>
                {plants.length === 0 ? (
                  <p className="text-xs text-danger py-2">
                    Vườn chưa có cây nào. Hãy thêm cây vào vườn trước khi thiết lập lịch!
                  </p>
                ) : (
                  <select
                    value={newPlantId}
                    onChange={(e) => setNewPlantId(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-surface-muted bg-surface text-ink text-xs focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                  >
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.plantName} ({p.location || 'Trong nhà'})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-ink">Chu kỳ (Số ngày/lần)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={newInterval}
                    onChange={(e) => setNewInterval(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-surface-muted bg-surface text-ink text-xs focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-ink">Giờ nhắc nhở</label>
                  <input
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-surface-muted bg-surface text-ink text-xs focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-ink">Ngày bắt đầu áp dụng</label>
                <input
                  type="date"
                  required
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-surface-muted bg-surface text-ink text-xs focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-ink">Ghi chú liều lượng / dặn dò</label>
                <textarea
                  rows={2}
                  value={newDosage}
                  onChange={(e) => setNewDosage(e.target.value)}
                  placeholder="Ví dụ: Tưới 200ml nước đều quanh chậu"
                  className="w-full p-2.5 rounded-xl border border-surface-muted bg-surface text-ink text-xs focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-surface-muted">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-ink-muted hover:bg-surface-muted transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Đang lưu...' : 'Lưu lịch chăm sóc'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Modal Cập nhật lịch chăm sóc mới (2.1.7.2) */}
      {editingSchedule && (
        <UpdateCareScheduleModal
          open
          plantName={
            plants.find((p) => p.id === editingSchedule.plantId)?.plantName ?? 'cây này'
          }
          schedule={editingSchedule}
          onClose={() => setEditingScheduleId(null)}
          onSubmit={(values) =>
            handleUpdateSchedule(editingSchedule.id, editingSchedule.plantId, values)
          }
        />
      )}
    </div>
  );
};

export default CareScheduleView;
