export type GuideCategory =
  | "indoor"
  | "succulent"
  | "bonsai"
  | "aquatic"
  | "fruit";

export type GuideCategoryFilter = "all" | GuideCategory;

export type GuideSortOption = "newest" | "name-asc" | "severity";

export type DiseaseSeverity = "mild" | "moderate" | "severe";

export type GuideTagIcon = "fungus" | "insect" | "soil" | "leaf" | "air";

export type GuideFootnoteIcon =
  | "treatment"
  | "warning"
  | "neem"
  | "water"
  | "light"
  | "alert";

export interface GuideTag {
  label: string;
  icon: GuideTagIcon;
}

export interface GuideFootnote {
  text: string;
  icon: GuideFootnoteIcon;
  tone: "default" | "danger";
}

interface GuideCardBase {
  id: string;
  title: string;
  scientificName: string;
  /** Ghi chú ngắn hiển thị bên phải dòng tên khoa học */
  metaNote: string;
  category: GuideCategory;
  imageUrl: string;
  imageAlt: string;
  tag: GuideTag;
  /** Nội dung sau nhãn "Dấu hiệu:" (bệnh) hoặc "Cẩm nang:" (chăm sóc) */
  summary: string;
  footnote: GuideFootnote;
  /** Ngày đăng, định dạng ISO (YYYY-MM-DD) */
  publishedAt: string;
}

export interface DiseaseGuideCard extends GuideCardBase {
  kind: "disease";
  severity: DiseaseSeverity;
}

export interface CareGuideCard extends GuideCardBase {
  kind: "care";
}

export type GuideCardData = DiseaseGuideCard | CareGuideCard;

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}
