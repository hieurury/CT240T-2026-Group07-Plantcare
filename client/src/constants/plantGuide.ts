import type {
  DiseaseSeverity,
  GuideCategory,
  GuideCategoryFilter,
  GuideSortOption,
  SelectOption,
} from "../types/plantGuide";

export const GUIDE_PAGE_SIZE = 6;

export const PLANT_GUIDE_PATH = "/plant-guide";

export const MY_GARDEN_PATH = "/my-garden";

// Chẩn đoán AI là tab trong Vườn cây của tôi (App.tsx chuyển /diagnose về đây).
export const DIAGNOSIS_PATH = `${MY_GARDEN_PATH}?tab=ai-diagnosis`;

// TODO: chưa có route lịch chăm sóc, tạm dẫn về Vườn cây của tôi.
export const CARE_SCHEDULE_PATH = MY_GARDEN_PATH;

export const PLANT_GUIDE_DETAIL_PATH = "/plant-guide/:id";

export const getPlantGuideDetailPath = (id: string) =>
  PLANT_GUIDE_DETAIL_PATH.replace(":id", encodeURIComponent(id));

export const GUIDE_CATEGORY_OPTIONS: SelectOption<GuideCategoryFilter>[] = [
  { value: "all", label: "Tất cả" },
  { value: "indoor", label: "Cây trong nhà" },
  { value: "succulent", label: "Sen đá & Mọng nước" },
  { value: "bonsai", label: "Bonsai" },
  { value: "aquatic", label: "Cây thủy sinh" },
  { value: "fruit", label: "Cây ăn quả" },
];

export const getCategoryLabel = (category: GuideCategory) =>
  GUIDE_CATEGORY_OPTIONS.find((option) => option.value === category)?.label ??
  category;

// Màu nhãn mức độ dùng chung cho thẻ danh sách và trang chi tiết.
export const SEVERITY_META: Record<
  DiseaseSeverity,
  { label: string; pill: string; dot: string }
> = {
  mild: {
    label: "Nhẹ",
    pill: "border-[#b9e6cb] bg-[#dcf5e5] text-[#064e3b]",
    dot: "bg-[#064e3b]",
  },
  moderate: {
    label: "Trung bình",
    pill: "border-[#fde68a] bg-[#fef9c3] text-[#854d0e]",
    dot: "bg-[#eab308]",
  },
  severe: {
    label: "Nguy hiểm",
    pill: "border-[#fbcfd5] bg-[#ffe4e6] text-[#9f1239]",
    dot: "bg-[#e11d48]",
  },
};

export const GUIDE_SORT_OPTIONS: SelectOption<GuideSortOption>[] = [
  { value: "newest", label: "Mới nhất" },
  { value: "name-asc", label: "Tên A-Z" },
  { value: "severity", label: "Mức độ nguy hiểm" },
];
