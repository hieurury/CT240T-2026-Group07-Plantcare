/** Mục có nhãn đậm đứng trước, ví dụ "Quầng vàng: viền đốm có vòng vàng rõ…" */
export interface LabeledText {
  label: string;
  text: string;
}

/** Hàng "nhãn – giá trị" (thông tin nhanh, lịch chăm sóc, ô thông tin ở hero) */
export interface DetailInfoRow {
  label: string;
  value: string;
}

export interface DetailStep {
  title: string;
  description: string;
}

export interface DiseaseDetail {
  id: string;
  description: string;
  quickFacts: DetailInfoRow[];
  symptoms: LabeledText[];
  causeIntro: string;
  causes: string[];
  treatmentSteps: DetailStep[];
  prevention: string[];
  infoRows: DetailInfoRow[];
  affectedPlants: string[];
  /** id (slug) của các thẻ trong danh sách */
  relatedIds: string[];
}

export type CareFactIcon = "sun" | "droplet" | "thermo" | "sprout";

export type CareTopicIcon = "sun" | "droplet" | "sprout" | "leaf" | "check";

export interface CareFact extends DetailInfoRow {
  icon: CareFactIcon;
}

export interface CareTopic extends DetailStep {
  icon: CareTopicIcon;
}

export interface CareGuideDetail {
  id: string;
  description: string;
  careFacts: CareFact[];
  careTopics: CareTopic[];
  /** Chuỗi thường hoặc mục có nhãn đậm (MarkerList hiển thị được cả hai) */
  commonIssues: (string | LabeledText)[];
  /** Bỏ trống thì ẩn khối "Lưu ý an toàn" */
  safetyNote?: string;
  schedule: DetailInfoRow[];
  infoRows: DetailInfoRow[];
  /** id (slug) của các thẻ trong danh sách */
  relatedIds: string[];
}
