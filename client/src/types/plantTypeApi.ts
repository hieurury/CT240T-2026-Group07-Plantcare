import type {
  DetailInfoRow,
  DetailStep,
} from "./plantGuideDetail";
import type { GuideCategory, GuideFootnote, GuideTag } from "./plantGuide";

/**
 * Phần `guide` trong payload của plant_types: nội dung riêng cho trang Cẩm nang.
 * Schema đầy đủ ở docs/PLANT_TYPE_PAYLOAD_SPEC.md. Mọi mục đều có thể thiếu nếu loại cây
 * do admin tạo tay chưa biên soạn.
 */
export interface PlantTypeGuidePayload {
  category?: GuideCategory;
  summary?: string;
  metaNote?: string;
  tag?: GuideTag;
  footnote?: GuideFootnote;
  imageAlt?: string;
  careTopics?: (DetailStep & { icon: "sun" | "droplet" | "sprout" | "leaf" | "check" })[];
  infoRows?: DetailInfoRow[];
  /** crop_code của các loại cây liên quan */
  relatedCropCodes?: string[];
}

/** Payload dùng chung cho AI chẩn đoán và trang Cẩm nang. */
export interface PlantTypePayload {
  quickParameters?: {
    light?: string;
    watering?: string;
    soil?: string;
    temperature?: string;
  };
  careSchedule?: string[];
  commonIssues?: string[];
  safetyNotes?: string[];
  guide?: PlantTypeGuidePayload;
}

/** Phản hồi của GET /plant-types (khớp PlantTypeResponse phía backend). */
export interface PlantTypeApiResponse {
  id: number;
  /** Mã chuẩn của mô hình (TOMATO, PEPPER...); null với loại cây admin tự thêm ngoài 14 loại. */
  cropCode: string | null;
  commonName: string;
  scienificName: string | null;
  description: string | null;
  defaultImageUrl: string | null;
  payload: PlantTypePayload | null;
  createdAt: string | null;
  updatedAt: string | null;
}
