import type { AdminDiagnosisRow, AdminDiagnosisStatus } from '../types/adminDiagnosis';

// Nhãn trạng thái chẩn đoán của BE (enums.DiagnosisStatus)
export const DIAGNOSIS_STATUS_LABELS: Record<AdminDiagnosisStatus, string> = {
  PENDING: 'Đang xử lý',
  COMPLETED: 'Hoàn tất',
  FAILED: 'Thất bại',
};

const GUEST_LABEL = 'Khách';

const FEEDBACK_LABELS = {
  correct: 'Đúng',
  wrong: 'Báo sai',
  none: 'Chưa đánh giá',
} as const;

const CSV_HEADERS = [
  'Mã chẩn đoán',
  'Thời gian',
  'Người dùng',
  'Loại cây',
  'Khu vực',
  'Kết quả AI',
  'Độ tin cậy (%)',
  'Trạng thái',
  'Phản hồi người dùng',
];

// Excel cần BOM để nhận file CSV là UTF-8 (nếu không, tiếng Việt bị lỗi font)
const UTF8_BOM = String.fromCharCode(0xfeff);

// Ô bắt đầu bằng các ký tự này bị Excel hiểu là công thức (CSV injection)
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

const toCell = (value: string | number | undefined): string => {
  if (value === undefined) return '';
  if (typeof value === 'number') return String(value);
  const safe = FORMULA_PREFIX.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

const pad = (value: number): string => String(value).padStart(2, '0');

/** "2026-11-01T16:19:37.123" -> "01/11/2026 16:19:37"; không đọc được thì giữ nguyên chuỗi gốc. */
const formatDateTime = (iso: string | null): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return `${day} ${time}`;
};

/** Họ tên, nếu trống thì email; không có user thì "Khách". */
const toUserLabel = (row: AdminDiagnosisRow): string =>
  row.userFullName?.trim() || row.userEmail?.trim() || GUEST_LABEL;

const toFeedbackLabel = (userFeedback: boolean | null): string => {
  if (userFeedback === true) return FEEDBACK_LABELS.correct;
  if (userFeedback === false) return FEEDBACK_LABELS.wrong;
  return FEEDBACK_LABELS.none;
};

/**
 * Dựng nội dung CSV (UTF-8 có BOM để Excel đọc đúng tiếng Việt, xuống dòng CRLF)
 * từ danh sách chẩn đoán lấy từ GET /admin/ai-diagnoses.
 */
export const buildDiagnosisCsv = (rows: AdminDiagnosisRow[]): string => {
  const lines = [
    CSV_HEADERS,
    ...rows.map((row) => [
      row.id,
      formatDateTime(row.createdAt),
      toUserLabel(row),
      row.plantName ?? undefined,
      row.plantLocation ?? undefined,
      row.diseaseName ?? undefined,
      row.confidenceScore ?? undefined,
      row.diagnosisStatus ? DIAGNOSIS_STATUS_LABELS[row.diagnosisStatus] : undefined,
      toFeedbackLabel(row.userFeedback),
    ]),
  ].map((cells) => cells.map(toCell).join(','));
  return `${UTF8_BOM}${lines.join('\r\n')}\r\n`;
};

export const buildDiagnosisCsvFilename = (now: Date = new Date()): string => {
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `ket-qua-chan-doan_${date}_${time}.csv`;
};
