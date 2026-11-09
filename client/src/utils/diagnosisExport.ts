import * as XLSX from 'xlsx';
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

export interface UserDiagnosisExportItem {
  id: number;
  plantId?: number;
  plantName: string;
  scientificName?: string;
  date: string;
  createdAt?: string;
  issue: string;
  confidence: number | null;
  status?: string;
  symptoms?: string;
  treatment?: string;
}

const USER_CSV_HEADERS = [
  'Mã ca chẩn đoán',
  'Thời gian quét',
  'Cây trồng',
  'Nguồn cây',
  'Vấn đề phát hiện',
  'Tên khoa học',
  'Độ tin cậy (%)',
  'Trạng thái',
  'Triệu chứng ghi nhận',
  'Phác đồ điều trị & Khuyến nghị',
];

/**
 * Xuất trực tiếp ra file Excel (.xlsx) chuẩn với độ rộng cột được định dạng sẵn,
 * khắc phục hoàn toàn lỗi tràn ô "#########" ở cột Thời gian chẩn đoán trong Excel.
 */
export function exportUserDiagnosesToExcel(
  items: UserDiagnosisExportItem[],
  fileName = 'lich-su-chan-doan-ai',
): string {
  const rows = items.map((item) => {
    const isUnlinked =
      !item.plantId ||
      item.plantName === 'Chưa gắn với cây' ||
      item.plantName === 'Chẩn đoán tự do';
    const sourceLabel = isUnlinked ? 'Chẩn đoán tự do' : `Cây trong vườn (#${item.plantId})`;
    const timeStr = item.createdAt ? formatDateTime(item.createdAt) : item.date;

    return {
      'Mã ca': `#${item.id}`,
      'Thời gian quét': timeStr,
      'Cây trồng': item.plantName,
      'Nguồn cây': sourceLabel,
      'Vấn đề phát hiện': item.issue,
      'Tên khoa học': item.scientificName || '',
      'Độ tin cậy': item.confidence != null ? `${item.confidence}%` : '',
      'Trạng thái': item.status || 'Hoàn tất',
      'Triệu chứng ghi nhận': item.symptoms || '',
      'Phác đồ điều trị': item.treatment || '',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Thiết lập độ rộng cột (wch) đủ rộng để Excel không bao giờ bị hiển thị #########
  worksheet['!cols'] = [
    { wch: 12 }, // Mã ca
    { wch: 22 }, // Thời gian quét (Độ rộng 22 đảm bảo hiển thị hoàn chỉnh ngày giờ)
    { wch: 26 }, // Cây trồng
    { wch: 22 }, // Nguồn cây
    { wch: 32 }, // Vấn đề phát hiện
    { wch: 28 }, // Tên khoa học
    { wch: 14 }, // Độ tin cậy
    { wch: 16 }, // Trạng thái
    { wch: 45 }, // Triệu chứng ghi nhận
    { wch: 60 }, // Phác đồ điều trị
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Lịch sử chẩn đoán');

  const now = new Date();
  const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const finalFilename = `${fileName}_${dateStr}.xlsx`;

  XLSX.writeFile(workbook, finalFilename);
  return finalFilename;
}

/**
 * Dựng nội dung CSV lịch sử chẩn đoán của người dùng (UTF-8 có BOM để Excel hiển thị tiếng Việt chuẩn).
 */
export const buildUserDiagnosisCsv = (items: UserDiagnosisExportItem[]): string => {
  const lines = [
    USER_CSV_HEADERS,
    ...items.map((item) => {
      const isUnlinked =
        !item.plantId ||
        item.plantName === 'Chưa gắn với cây' ||
        item.plantName === 'Chẩn đoán tự do';
      const sourceLabel = isUnlinked ? 'Chẩn đoán tự do' : `Cây trong vườn (#${item.plantId})`;
      const cleanTreatment = item.treatment ? item.treatment.replace(/\r?\n/g, ' | ') : '';
      const cleanSymptoms = item.symptoms ? item.symptoms.replace(/\r?\n/g, ' ') : '';
      const timeStr = item.createdAt ? formatDateTime(item.createdAt) : item.date;

      return [
        `#${item.id}`,
        // Đặt dấu ' ở trước để Excel hiểu là chuỗi văn bản, không ép kiểu ngày hẹp làm sinh ra #########
        `'${timeStr}`,
        item.plantName,
        sourceLabel,
        item.issue,
        item.scientificName || '',
        item.confidence != null ? item.confidence : '',
        item.status || 'Hoàn tất',
        cleanSymptoms,
        cleanTreatment,
      ];
    }),
  ].map((cells) => cells.map(toCell).join(','));
  return `${UTF8_BOM}${lines.join('\r\n')}\r\n`;
};

export const buildUserDiagnosisCsvFilename = (now: Date = new Date()): string => {
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `lich-su-chan-doan-ai_${date}_${time}.csv`;
};

/**
 * Tạo báo cáo chi tiết phiếu chẩn đoán y tế thực vật dạng văn bản (.txt) cho một ca cụ thể.
 */
export const buildSingleDiagnosisTextReport = (item: UserDiagnosisExportItem): string => {
  const isUnlinked =
    !item.plantId ||
    item.plantName === 'Chưa gắn với cây' ||
    item.plantName === 'Chẩn đoán tự do';
  const sourceLabel = isUnlinked ? 'Chẩn đoán tự do' : `Cây trong vườn (#${item.plantId})`;
  const timeStr = item.createdAt ? formatDateTime(item.createdAt) : item.date;

  return `======================================================================
           PHIẾU KẾT QUẢ CHẨN ĐOÁN BỆNH THỰC VẬT - PLANTCARE AI
======================================================================
Mã ca bệnh       : #${item.id}
Thời gian quét   : ${timeStr}
Cây trồng        : ${item.plantName}
Phân loại nguồn  : ${sourceLabel}

[KẾT QUẢ PHÂN TÍCH THỊ GIÁC MÁY TÍNH]
----------------------------------------------------------------------
Vấn đề nhận diện : ${item.issue}
Tên khoa học     : ${item.scientificName || 'Chưa xác định'}
Độ tin cậy AI    : ${item.confidence != null ? `${item.confidence}%` : 'Chưa xác định'}
Trạng thái       : ${item.status || 'Hoàn tất'}

[TRIỆU CHỨNG GHI NHẬN TRÊN LÁ]
----------------------------------------------------------------------
${item.symptoms || 'Chưa có thông tin'}

[KHUYẾN NGHỊ XỬ LÝ & PHÁC ĐỒ ĐIỀU TRỊ CHUYÊN GIA]
----------------------------------------------------------------------
${item.treatment || 'Chưa có thông tin'}

======================================================================
Hệ thống Hỗ trợ Chăm sóc & Bảo vệ Thực vật Thông minh PlantCare
Tài liệu được xuất tự động từ ứng dụng PlantCare AI.
======================================================================`;
};

export const buildSingleDiagnosisReportFilename = (item: UserDiagnosisExportItem): string => {
  const safeName = item.plantName.replace(/[^a-zA-Z0-9À-ɏẠ-ỹ_-]/g, '_');
  return `phieu-chan-doan-ai_ca-${item.id}_${safeName}.txt`;
};
