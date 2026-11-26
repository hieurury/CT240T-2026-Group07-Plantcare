import axios from 'axios';
import { apiClient, getErrorMessage } from './apiClient';
import type { AdminDiagnosisRow, SpringPage } from '../types/adminDiagnosis';

export interface DatasetExportResult {
  blob: Blob;
  filename: string;
}

/** dto.response.AIFeedbackResponse — GET /admin/ai-feedback/pending */
export interface AdminFeedbackRow {
  id: number;
  diagnosisHistoryId: number | null;
  imageUrl: string | null;
  originalPredictedCode: string | null;
  originalPredictedName: string | null;
  confidenceScore: number | null;
  userFeedback?: boolean | null;
  feedbackType: string | null;
  userComment: string | null;
  adminNote: string | null;
  correctedDiseaseId: number | null;
  correctedDiseaseName: string | null;
  isExported: boolean | null;
  createdAt: string | null;
  exportedAt: string | null;
}

// Backend tạo ZIP gồm ảnh + file annotation nên có thể lâu hơn timeout mặc định (15s)
const EXPORT_TIMEOUT_MS = 120_000;

const pad = (value: number): string => String(value).padStart(2, '0');

/** Tên file dự phòng, cùng mẫu với Backend: plantcare_dataset_yyyyMMdd_HHmmss.zip */
export const buildDatasetFilename = (now: Date = new Date()): string => {
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `plantcare_dataset_${date}_${time}.zip`;
};

// Header Content-Disposition có thể không đọc được khi gọi khác origin
// (Backend chưa khai báo exposedHeaders) nên luôn có tên file dự phòng.
const parseFilename = (disposition: unknown): string | null => {
  if (typeof disposition !== 'string') return null;
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  return match ? decodeURIComponent(match[1]) : null;
};

// Với responseType 'blob', body lỗi JSON của Backend cũng là Blob nên cần đọc lại
const readErrorMessage = async (error: unknown): Promise<string> => {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const body: unknown = JSON.parse(await error.response.data.text());
      if (body && typeof body === 'object') {
        if ('message' in body && typeof body.message === 'string') return body.message;
        if ('error' in body && typeof body.error === 'string') return body.error;
      }
    } catch {
      // Body không phải JSON: dùng thông báo mặc định bên dưới
    }
  }
  if (axios.isAxiosError(error)) {
    // Spring Security trả 401/403 không kèm header CORS nên trình duyệt chỉ thấy lỗi mạng
    if (!error.response) {
      return 'Không kết nối được máy chủ hoặc tài khoản không có quyền. Hãy kiểm tra Backend đang chạy và bạn đã đăng nhập bằng tài khoản Admin (ROLE_ADMIN).';
    }
    if (error.response.status === 403) {
      return 'Tài khoản hiện tại không có quyền Admin để xuất báo cáo.';
    }
  }
  return getErrorMessage(error);
};

// Tải theo trang để không vượt giới hạn size 200 của BE; MAX_PAGES chặn vòng lặp bất thường.
const REPORT_PAGE_SIZE = 200;
const REPORT_MAX_PAGES = 100;

/**
 * GET /admin/ai-diagnoses (ROLE_ADMIN), tải lần lượt mọi trang rồi gộp lại.
 * Dùng cho nút "Xuất Excel" (CSV) trong trang kết quả chẩn đoán.
 */
export const fetchAllAdminDiagnoses = async (): Promise<AdminDiagnosisRow[]> => {
  const rows: AdminDiagnosisRow[] = [];
  try {
    for (let page = 0; page < REPORT_MAX_PAGES; page += 1) {
      const response = await apiClient.get<SpringPage<AdminDiagnosisRow>>('/admin/ai-diagnoses', {
        params: { page, size: REPORT_PAGE_SIZE },
      });
      rows.push(...response.data.content);
      if (response.data.last) break;
    }
  } catch (error) {
    throw new Error(await readErrorMessage(error), { cause: error });
  }
  return rows;
};

export const fetchAdminDiagnosesPage = async (
  page = 0,
  size = 20,
): Promise<SpringPage<AdminDiagnosisRow>> => {
  try {
    const response = await apiClient.get<SpringPage<AdminDiagnosisRow>>('/admin/ai-diagnoses', {
      params: { page, size },
    });
    return response.data;
  } catch (error) {
    throw new Error(await readErrorMessage(error), { cause: error });
  }
};

export const fetchPendingFeedback = async (
  page = 0,
  size = 20,
): Promise<SpringPage<AdminFeedbackRow>> => {
  try {
    const response = await apiClient.get<SpringPage<AdminFeedbackRow>>('/admin/ai-feedback/pending', {
      params: { page, size },
    });
    return response.data;
  } catch (error) {
    throw new Error(await readErrorMessage(error), { cause: error });
  }
};

export interface VerifyFeedbackPayload {
  correctedDiseaseId: number;
  adminNote?: string;
}

export const verifyFeedback = async (
  feedbackId: number,
  payload: VerifyFeedbackPayload,
): Promise<AdminFeedbackRow> => {
  try {
    const response = await apiClient.put<AdminFeedbackRow>(
      `/admin/ai-feedback/${feedbackId}/verify`,
      payload,
    );
    return response.data;
  } catch (error) {
    throw new Error(await readErrorMessage(error), { cause: error });
  }
};

/**
 * GET /admin/ai-feedback/export-dataset (ROLE_ADMIN).
 * Trả về ZIP gồm images/, dataset_annotations.json và README_RETRAIN.md.
 */
export const exportTrainingDataset = async (): Promise<DatasetExportResult> => {
  try {
    const response = await apiClient.get<Blob>('/admin/ai-feedback/export-dataset', {
      responseType: 'blob',
      headers: { Accept: 'application/zip' },
      timeout: EXPORT_TIMEOUT_MS,
    });
    return {
      blob: response.data,
      filename: parseFilename(response.headers['content-disposition']) ?? buildDatasetFilename(),
    };
  } catch (error) {
    throw new Error(await readErrorMessage(error), { cause: error });
  }
};
