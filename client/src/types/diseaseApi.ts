import type { DetailInfoRow, LabeledText } from "./plantGuideDetail";

export type DiseaseSeverityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/** Phản hồi của GET /disease và GET /disease/{diseaseCode} (khớp DiseaseResponse phía backend). */
export interface DiseaseApiResponse {
  id: number;
  diseaseCode: string;
  commonName: string | null;
  scientificName: string | null;
  symptoms: string | null;
  pathogenType: string | null;
  treatmentProtocol: string | null;
  sampleImageUrl: string | null;
  severityLevel: DiseaseSeverityLevel;
  /** Nội dung chi tiết cho trang Cẩm nang; null với dòng do AI tự tạo hoặc chưa biên soạn. */
  detail?: DiseaseApiDetail | null;
}

/** Phần biên soạn thêm của một bệnh (cột detail dạng JSON); mọi mục đều có thể thiếu. */
export interface DiseaseApiDetail {
  quickFacts?: DetailInfoRow[];
  symptoms?: LabeledText[];
  causeIntro?: string;
  causes?: string[];
  prevention?: string[];
  affectedPlants?: string[];
  /** diseaseCode của các bệnh liên quan */
  relatedIds?: string[];
}
