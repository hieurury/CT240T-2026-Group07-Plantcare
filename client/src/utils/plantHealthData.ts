import { API_BASE_URL } from "../services/apiClient";
import { SEVERITY_LABELS } from "../constants/plantHealth";
import type { CareLogResponse, CareScheduleResponse } from "../types/care";
import type {
  AiSummary,
  DiaryNoteItem,
  PlantHealthData,
  PlantInfoItem,
  PlantOverview,
  Recommendation,
} from "../types/plantHealth";
import type {
  DiagnosisHistoryItemApi,
  PlantApi,
  PlantTypeApi,
} from "../types/plantHealthApi";

/** Dữ liệu thô lấy từ BE trước khi ghép thành PlantHealthData */
export interface PlantHealthSource {
  plant: PlantApi;
  plantType: PlantTypeApi | null;
  schedules: CareScheduleResponse[];
  /** Nhật ký của mọi lịch thuộc cây này (gộp lại) */
  careLogs: CareLogResponse[];
  latestDiagnosis: DiagnosisHistoryItemApi | null;
  /** Các dòng phác đồ điều trị, null nếu chưa tải */
  treatmentSteps: string[] | null;
}

const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/** URL ảnh tuyệt đối giữ nguyên; đường dẫn tương đối ("/uploads/...") nối vào base URL của BE. */
export const resolveImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${API_BASE_URL.replace(/\/$/, "")}${url.startsWith("/") ? "" : "/"}${url}`;
};

/** Tuổi cây từ ngày trồng: "12 ngày", "6 tháng", "1 năm 2 tháng". null nếu ngày không hợp lệ hoặc ở tương lai. */
export const formatPlantAge = (plantingDate: string, now = new Date()): string | null => {
  const planted = new Date(`${plantingDate}T00:00:00`);
  if (Number.isNaN(planted.getTime()) || planted.getTime() > now.getTime()) return null;

  const totalMonths =
    (now.getFullYear() - planted.getFullYear()) * 12 +
    (now.getMonth() - planted.getMonth()) -
    (now.getDate() < planted.getDate() ? 1 : 0);

  if (totalMonths < 1) {
    const days = Math.floor((now.getTime() - planted.getTime()) / MS_PER_DAY);
    return `${days} ngày`;
  }
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years === 0) return `${months} tháng`;
  return months === 0 ? `${years} năm` : `${years} năm ${months} tháng`;
};

/** "2026-11-01T16:19:37" -> "5 phút trước" / "2 giờ trước" / "3 ngày trước" */
export const formatTimeAgo = (iso: string, now = new Date()): string => {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "—";
  const diff = Math.max(0, now.getTime() - time);
  if (diff < MS_PER_MINUTE) return "vừa xong";
  if (diff < MS_PER_HOUR) return `${Math.floor(diff / MS_PER_MINUTE)} phút trước`;
  if (diff < MS_PER_DAY) return `${Math.floor(diff / MS_PER_HOUR)} giờ trước`;
  return `${Math.floor(diff / MS_PER_DAY)} ngày trước`;
};

/** Lịch đang bật đầu tiên (id nhỏ nhất), nếu không có thì lịch đầu tiên. */
export const pickCurrentSchedule = (
  schedules: CareScheduleResponse[],
): CareScheduleResponse | null => {
  const sorted = [...schedules].sort((a, b) => a.id - b.id);
  return sorted.find((schedule) => schedule.isActive) ?? sorted[0] ?? null;
};

const toPlantInfo = (source: PlantHealthSource, now: Date): PlantInfoItem[] => {
  const { plant, plantType } = source;
  const info: PlantInfoItem[] = [];

  const placeAndLight = [
    plant.location ? `Vị trí: ${plant.location}` : null,
    plantType?.lightRequirement ? `Ánh sáng: ${plantType.lightRequirement}` : null,
  ].filter(Boolean);
  if (placeAndLight.length > 0) {
    info.push({ icon: "sun", text: placeAndLight.join(" · ") });
  }

  const age = plant.plantingDate ? formatPlantAge(plant.plantingDate, now) : null;
  if (age) info.push({ icon: "age", text: `Tuổi cây: ${age}` });

  if (plantType?.soilType) {
    info.push({ icon: "soil", text: `Loại đất: ${plantType.soilType}` });
  }
  return info;
};

export const toPlantOverview = (source: PlantHealthSource, now = new Date()): PlantOverview => ({
  id: source.plant.id,
  name: source.plant.plantName,
  scientificName: source.plantType?.scienificName ?? source.plantType?.commonName ?? "",
  imageUrl: resolveImageUrl(source.plant.imageUrl),
  imageAlt: `Ảnh cây ${source.plant.plantName}`,
  info: toPlantInfo(source, now),
});

export const buildAiSummary = (
  diagnosis: DiagnosisHistoryItemApi | null,
  now = new Date(),
): AiSummary | null => {
  if (!diagnosis) return null;

  const parts = [`Chẩn đoán gần nhất: ${diagnosis.commonName ?? "chưa xác định"}`];
  if (diagnosis.severityLevel) parts.push(`mức độ ${SEVERITY_LABELS[diagnosis.severityLevel]}`);
  if (typeof diagnosis.confidenceScore === "number") {
    parts.push(`độ tin cậy ${diagnosis.confidenceScore}%`);
  }
  return {
    text: parts.join(" · "),
    scannedAgo: diagnosis.createdAt ? formatTimeAgo(diagnosis.createdAt, now) : "—",
  };
};

/** Tách phác đồ nhiều dòng của BE ("Bước 1 (Cơ học): ...") thành từng bước. */
export const splitTreatmentSteps = (protocol: string | null | undefined): string[] =>
  (protocol ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const STEP_PATTERN = /^([^:]{1,40}):\s*(.+)$/;

export const buildRecommendations = (
  schedules: CareScheduleResponse[],
  treatmentSteps: string[] | null,
): Recommendation[] => {
  const recommendations: Recommendation[] = [];

  (treatmentSteps ?? []).forEach((step, index) => {
    const match = STEP_PATTERN.exec(step);
    recommendations.push({
      id: `treatment-${index}`,
      title: match ? match[1] : "Phác đồ điều trị",
      description: match ? match[2] : step,
    });
  });

  schedules
    .filter((schedule) => schedule.isActive && schedule.dosageNotes?.trim())
    .forEach((schedule) => {
      recommendations.push({
        id: `schedule-${schedule.id}`,
        title: `Lịch chăm sóc · mỗi ${schedule.intervalDay} ngày`,
        description: schedule.dosageNotes.trim(),
      });
    });

  return recommendations;
};

export const RECENT_NOTES_LIMIT = 5;

/** Nhật ký mới nhất trước (theo ngày thực hiện, cùng ngày thì id lớn hơn trước), lấy tối đa `limit`. */
export const toRecentNotes = (
  logs: CareLogResponse[],
  limit = RECENT_NOTES_LIMIT,
): DiaryNoteItem[] =>
  [...logs]
    .sort((a, b) => b.performedAt.localeCompare(a.performedAt) || b.id - a.id)
    .slice(0, limit)
    .map((log) => ({
      id: log.id,
      performedAt: log.performedAt,
      note: log.healthNote?.trim() ?? "",
      imageUrl: resolveImageUrl(log.logImageUrl),
    }));

export const toPlantHealthData = (
  source: PlantHealthSource,
  now = new Date(),
): PlantHealthData => ({
  plantId: source.plant.id,
  status: source.plant.healthStatus ?? null,
  plant: toPlantOverview(source, now),
  aiSummary: buildAiSummary(source.latestDiagnosis, now),
  recommendations: buildRecommendations(source.schedules, source.treatmentSteps),
  careSchedules: source.schedules,
  recentNotes: toRecentNotes(source.careLogs),
  currentSchedule: pickCurrentSchedule(source.schedules),
  canLoadTreatment: source.latestDiagnosis !== null && source.treatmentSteps === null,
});
