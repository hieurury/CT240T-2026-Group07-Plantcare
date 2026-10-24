import type { DiagnosisRecord, DiagnosisStatus } from '../types/ai-diagnosis';

// Nhãn trạng thái giống badge trong bảng kết quả chẩn đoán
export const DIAGNOSIS_STATUS_LABELS: Record<DiagnosisStatus, string> = {
  PENDING_REVIEW: 'Chờ xem xét',
  USER_REPORTED_ERROR: 'Báo sai',
  VERIFIED: 'Đã xác nhận',
  CORRECTED: 'Đã hiệu chỉnh',
};

const CSV_HEADERS = [
  'Mã chẩn đoán',
  'Thời gian',
  'Người dùng',
  'Loại cây',
  'Khu vực',
  'Kết quả AI',
  'Độ tin cậy (%)',
  'Trạng thái',
  'Nhãn hiệu chỉnh',
  'Ghi chú quản trị viên',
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

/**
 * Dựng nội dung CSV (UTF-8 có BOM để Excel đọc đúng tiếng Việt, xuống dòng CRLF)
 * từ danh sách chẩn đoán đang hiển thị.
 */
export const buildDiagnosisCsv = (records: DiagnosisRecord[]): string => {
  const rows = records.map((record) => [
    record.diagnosisCode,
    record.createdAt,
    record.userName,
    record.plantName,
    record.location,
    record.disease.commonName,
    record.confidenceScore,
    DIAGNOSIS_STATUS_LABELS[record.status],
    record.correctedDiseaseName,
    record.adminNotes,
  ]);

  const lines = [CSV_HEADERS, ...rows].map((row) => row.map(toCell).join(','));
  return `${UTF8_BOM}${lines.join('\r\n')}\r\n`;
};

const pad = (value: number): string => String(value).padStart(2, '0');

export const buildDiagnosisCsvFilename = (now: Date = new Date()): string => {
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `ket-qua-chan-doan_${date}_${time}.csv`;
};
