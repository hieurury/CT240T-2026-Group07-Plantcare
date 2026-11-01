import { getCategoryLabel, SEVERITY_META } from "../../constants/plantGuide";
import type {
  CareGuideCard,
  DiseaseGuideCard,
  GuideFootnoteIcon,
} from "../../types/plantGuide";
import type {
  CareFactIcon,
  CareGuideDetail,
  DiseaseDetail,
} from "../../types/plantGuideDetail";

// Chi tiết cho mục CHƯA có nội dung biên soạn riêng (xem details/*.ts).
// Chỉ lấy lại dữ liệu có sẵn trên thẻ; các phần cần nội dung nông học (dấu hiệu, nguyên nhân,
// phác đồ, phòng ngừa, hướng dẫn chăm sóc, vấn đề thường gặp, an toàn) để trống và được ẩn trên giao diện.

export function buildBasicDiseaseDetail(
  card: DiseaseGuideCard,
  relatedIds: string[],
): DiseaseDetail {
  const categoryLabel = getCategoryLabel(card.category);
  const severityLabel = SEVERITY_META[card.severity].label;

  return {
    id: card.id,
    description: card.summary,
    quickFacts: [
      { label: "Nhóm tác nhân", value: card.tag.label },
      { label: "Điều kiện thường gặp", value: card.metaNote },
      { label: "Mức độ", value: severityLabel },
    ],
    symptoms: [],
    causeIntro: "",
    causes: [],
    treatmentSteps: [],
    prevention: [],
    infoRows: [
      { label: "Tác nhân", value: card.scientificName },
      { label: "Loại bệnh", value: card.tag.label },
      { label: "Mức độ", value: severityLabel },
      { label: "Phổ biến ở", value: categoryLabel },
      { label: "Khuyến nghị", value: card.footnote.text.replace(/^Phác đồ:\s*/, "") },
    ],
    affectedPlants: [categoryLabel],
    relatedIds,
  };
}

const FOOTNOTE_TO_FACT_ICON: Partial<Record<GuideFootnoteIcon, CareFactIcon>> = {
  water: "droplet",
  light: "sun",
};

export function buildBasicCareDetail(
  card: CareGuideCard,
  relatedIds: string[],
): CareGuideDetail {
  return {
    id: card.id,
    description: card.summary,
    careFacts: [
      { icon: "sprout", label: "Nhóm cây", value: card.tag.label },
      { icon: "sun", label: "Đặc điểm", value: card.metaNote },
      {
        icon: FOOTNOTE_TO_FACT_ICON[card.footnote.icon] ?? "droplet",
        label: "Lưu ý",
        value: card.footnote.text,
      },
    ],
    careTopics: [],
    commonIssues: [],
    schedule:
      card.footnote.icon === "water"
        ? [{ label: "Tưới nước", value: card.footnote.text }]
        : [],
    infoRows: [
      { label: "Tên khoa học", value: card.scientificName },
      { label: "Nhóm", value: card.tag.label },
      { label: "Danh mục", value: getCategoryLabel(card.category) },
      { label: "Đặc điểm", value: card.metaNote },
    ],
    relatedIds,
  };
}
