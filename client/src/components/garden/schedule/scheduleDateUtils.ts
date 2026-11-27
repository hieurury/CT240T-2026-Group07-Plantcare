import { gardenApiService } from '../../../services/gardenService';
import type { DiaryActivityType } from '../../../types/garden';
import { inferCareTaskType } from './defaultSchedulePresets';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Định dạng ngày theo múi giờ cục bộ YYYY-MM-DD (tránh lệch ngày do UTC). */
export const toLocalDateString = (date: Date = new Date()): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

/** Parse chuỗi YYYY-MM-DD về 00:00:00 giờ cục bộ. */
export const parseLocalDate = (dateStr?: string | null): Date | null => {
  if (!dateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/** Kiểm tra một lịch chăm sóc có đang bật và đến hạn vào ngày targetDateStr không. */
export const isScheduleDueOnDate = (
  schedule: { isActive: boolean; nextDueDate?: string | null; intervalDay: number },
  targetDateStr: string
): boolean => {
  if (!schedule.isActive || !schedule.nextDueDate) return false;
  if (schedule.nextDueDate === targetDateStr) return true;

  const dueDate = parseLocalDate(schedule.nextDueDate);
  const targetDate = parseLocalDate(targetDateStr);
  if (!dueDate || !targetDate) return false;

  const diffDays = Math.round((targetDate.getTime() - dueDate.getTime()) / MS_PER_DAY);
  return diffDays >= 0 && schedule.intervalDay > 0 && diffDays % schedule.intervalDay === 0;
};

/** Ánh xạ ghi chú liều lượng lịch chăm sóc sang loại hoạt động hiển thị ở Nhật ký. */
export const mapCareNotesToDiaryActivity = (
  dosageNotes?: string | null
): { type: DiaryActivityType; typeLabel: string } => {
  const raw = (dosageNotes ?? '').trim().toLowerCase();
  const inferred = inferCareTaskType(dosageNotes);

  switch (inferred.type) {
    case 'water':
      return { type: 'water', typeLabel: 'Tưới nước' };
    case 'fertilizer':
      return { type: 'fertilizer', typeLabel: 'Bón phân' };
    case 'prune':
      return { type: 'prune', typeLabel: 'Cắt tỉa' };
    default:
      if (/(thay chậu|đổi chậu|giá thể)/.test(raw)) {
        return { type: 'repot', typeLabel: 'Thay chậu' };
      }
      if (/(kiểm tra|đánh giá|quan sát)/.test(raw)) {
        return { type: 'health-check', typeLabel: 'Kiểm tra sức khỏe' };
      }
      return { type: 'fungus', typeLabel: inferred.typeLabel || 'Phòng & Trị bệnh' };
  }
};

/** Xóa nhật ký hoàn thành của một lịch trong ngày cụ thể (có fallback tải lại ID nếu cache chưa có). */
export const deleteCareLogsForDate = async (
  scheduleId: number,
  performedAt: string,
  cachedLogIds: number[] = []
): Promise<void> => {
  let idsToDelete = cachedLogIds.filter((id) => Number.isFinite(id) && id > 0);
  if (idsToDelete.length === 0) {
    const scheduleLogs = await gardenApiService.getCareLogsBySchedule(scheduleId);
    idsToDelete = scheduleLogs
      .filter((log) => log.performedAt === performedAt && log.id > 0)
      .map((log) => log.id);
  }
  if (idsToDelete.length > 0) {
    await Promise.all(idsToDelete.map((id) => gardenApiService.deleteCareLog(id)));
  }
};
