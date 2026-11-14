import { SEVERITY_META } from "../constants/plantGuide";
import type { DiseaseApiResponse, DiseaseSeverityLevel } from "../types/diseaseApi";
import type {
  DiseaseGuideCard,
  DiseaseSeverity,
  GuideFootnote,
  GuideTag,
  GuideTagIcon,
} from "../types/plantGuide";
import type { DiseaseGuideResponse } from "../types/plantGuideApi";
import type { DetailInfoRow, DetailStep } from "../types/plantGuideDetail";
import { normalizeVietnamese } from "./text";

export const DISEASE_PLACEHOLDER_IMAGE = "/plant-guide/disease-placeholder.svg";

const SUMMARY_MAX_LENGTH = 140;
const FOOTNOTE_MAX_LENGTH = 34;
const DEFAULT_TAG_LABEL = "Bệnh cây trồng";

const SEVERITY_BY_LEVEL: Record<DiseaseSeverityLevel, DiseaseSeverity> = {
  LOW: "mild",
  MEDIUM: "moderate",
  HIGH: "severe",
  // Giao diện chỉ có 3 mức: CRITICAL hiển thị chung nhãn "Nguy hiểm" với HIGH.
  CRITICAL: "severe",
};

// Thứ tự quan trọng: khớp từ khóa đầu tiên (không dấu, chữ thường) trong loại tác nhân.
const TAG_ICON_RULES: { keywords: string[]; icon: GuideTagIcon }[] = [
  { keywords: ["nam", "fung", "mold", "mildew"], icon: "fungus" },
  { keywords: ["con trung", "insect", "pest", "sau hai", "rep", "nhen", "mite"], icon: "insect" },
  { keywords: ["dat", "soil", "root", "re cay"], icon: "soil" },
  { keywords: ["moi truong", "khi hau", "environment", "abiotic"], icon: "air" },
];

const clean = (value: string | null | undefined): string => value?.trim() ?? "";

/** Bỏ số thứ tự hoặc dấu gạch đầu dòng ở đầu dòng ("1. ", "2) ", "- ", "• "). */
const stripListMarker = (line: string): string =>
  line.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, "").trim();

/** Cắt chuỗi dài ở ranh giới từ và thêm "…" để vừa thẻ danh sách. */
const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
};

const resolveTagIcon = (pathogenType: string): GuideTagIcon => {
  const normalized = normalizeVietnamese(pathogenType);
  // Khớp ở đầu từ để từ khóa ngắn không trúng giữa một từ khác.
  const rule = TAG_ICON_RULES.find(({ keywords }) =>
    keywords.some((keyword) => new RegExp(`(^|\\s)${keyword}`).test(normalized)),
  );
  return rule?.icon ?? "leaf";
};

// Cột pathogen_type lưu mã tiếng Anh (FUNGI, BACTERIA, VIRUS, PEST, NUTRIENT_DEFICIENCY, NONE, UNKNOWN)
// và giao diện dịch sang tiếng Việt tại đây. Giá trị ngoài bảng (chữ tiếng Việt nhập tay từ trước,
// "PATHOGEN" do phiên bản pipeline cũ) vẫn hiển thị nguyên văn.
const PATHOGEN_LABEL_BY_CODE: Record<string, string> = {
  FUNGI: "Nấm",
  BACTERIA: "Vi khuẩn",
  VIRUS: "Virus",
  PEST: "Côn trùng gây hại",
  NUTRIENT_DEFICIENCY: "Thiếu dinh dưỡng",
  NONE: "Không có tác nhân",
  UNKNOWN: "Chưa xác định",
  PATHOGEN: "Tác nhân gây bệnh",
};

const pathogenLabel = (value: string | null | undefined): string => {
  const raw = clean(value);
  return PATHOGEN_LABEL_BY_CODE[raw.toUpperCase()] ?? raw;
};

const buildTag = (api: DiseaseApiResponse): GuideTag => {
  const label = pathogenLabel(api.pathogenType) || DEFAULT_TAG_LABEL;
  return { label, icon: resolveTagIcon(label) };
};

const buildFootnote = (api: DiseaseApiResponse): GuideFootnote => {
  const protocol = clean(api.treatmentProtocol);
  const tone = SEVERITY_BY_LEVEL[api.severityLevel] === "severe" ? "danger" : "default";

  if (!protocol) {
    return { text: "Chưa có phác đồ", icon: "warning", tone };
  }

  const firstLine = stripListMarker(protocol.split(/\r?\n/)[0]);
  return {
    text: `Phác đồ: ${truncate(firstLine, FOOTNOTE_MAX_LENGTH)}`,
    icon: "treatment",
    tone,
  };
};

/** Tách phác đồ thành các bước: ưu tiên xuống dòng, không có thì tách theo câu. */
const splitTreatmentSteps = (protocol: string): DetailStep[] => {
  let chunks = protocol.split(/\r?\n/).map(stripListMarker).filter(Boolean);
  if (chunks.length < 2) {
    chunks = protocol
      .split(/(?<=[.;])\s+/)
      .map(stripListMarker)
      .filter(Boolean);
  }

  return chunks.map((description, index) => ({
    title: `Bước ${index + 1}`,
    description,
  }));
};

const buildInfoRows = (api: DiseaseApiResponse): DetailInfoRow[] => {
  const rows: DetailInfoRow[] = [
    { label: "Mã bệnh", value: api.diseaseCode },
    { label: "Tên khoa học", value: clean(api.scientificName) },
    { label: "Loại tác nhân", value: pathogenLabel(api.pathogenType) },
    { label: "Mức độ", value: SEVERITY_META[SEVERITY_BY_LEVEL[api.severityLevel]].label },
  ];
  return rows.filter((row) => row.value !== "");
};

/** Thẻ trong danh sách cẩm nang, dựng từ một bản ghi GET /disease. */
export const toDiseaseCard = (api: DiseaseApiResponse): DiseaseGuideCard => {
  const title = clean(api.commonName) || api.diseaseCode;
  const symptoms = clean(api.symptoms);

  return {
    id: api.diseaseCode,
    kind: "disease",
    title,
    scientificName: clean(api.scientificName),
    // /disease không có ghi chú phụ, ngày đăng hay nhóm cây.
    metaNote: "",
    category: null,
    publishedAt: "",
    imageUrl: clean(api.sampleImageUrl) || DISEASE_PLACEHOLDER_IMAGE,
    imageAlt: title,
    tag: buildTag(api),
    summary: symptoms ? truncate(symptoms, SUMMARY_MAX_LENGTH) : "Chưa có mô tả triệu chứng.",
    footnote: buildFootnote(api),
    severity: SEVERITY_BY_LEVEL[api.severityLevel],
  };
};

/**
 * Thẻ kèm detail cho trang chi tiết, dựng từ GET /disease/{diseaseCode}.
 * Các mục /disease không có (nguyên nhân, phòng ngừa, cây bị ảnh hưởng, bài liên quan,
 * thông tin nhanh) để rỗng; giao diện tự ẩn những khối này.
 */
export const toDiseaseGuide = (api: DiseaseApiResponse): DiseaseGuideResponse => {
  // Phần biên soạn thêm (cột detail) có thể thiếu: mục nào thiếu thì để rỗng và giao diện tự ẩn.
  const extra = api.detail ?? {};

  return {
    ...toDiseaseCard(api),
    detail: {
      id: api.diseaseCode,
      description: clean(api.symptoms),
      quickFacts: extra.quickFacts ?? [],
      symptoms: extra.symptoms ?? [],
      causeIntro: clean(extra.causeIntro),
      causes: extra.causes ?? [],
      treatmentSteps: splitTreatmentSteps(clean(api.treatmentProtocol)),
      prevention: extra.prevention ?? [],
      infoRows: buildInfoRows(api),
      affectedPlants: extra.affectedPlants ?? [],
      relatedIds: extra.relatedIds ?? [],
    },
  };
};
