/** Nhóm cây của 14 loại chuẩn: cây ăn quả, rau củ quả, cây lương thực và đậu. */
export type GuideCategory = "fruit" | "vegetable" | "crop";

// "disease" lọc theo loại thẻ (bệnh), không phải nhóm cây: thẻ bệnh không có GuideCategory.
export type GuideCategoryFilter = "all" | "disease" | GuideCategory;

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
  /** Dữ liệu bệnh từ /disease không có nhóm cây nên là null: chỉ hiện ở mục "Tất cả" */
  category: GuideCategory | null;
}

export interface CareGuideCard extends GuideCardBase {
  kind: "care";
  category: GuideCategory;
  /** id bản ghi plant_types, dùng để gắn đúng loại cây khi thêm vào vườn */
  plantTypeId?: number;
}

export type GuideCardData = DiseaseGuideCard | CareGuideCard;

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}
