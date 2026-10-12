import type {
  GuideCategoryFilter,
  GuideSortOption,
  SelectOption,
} from "../types/plantGuide";

export const GUIDE_PAGE_SIZE = 6;

// TODO: trang chẩn đoán chưa được tạo, cập nhật khi có route chính thức.
export const DIAGNOSIS_PATH = "/diagnosis";

// TODO: trang chi tiết bệnh / cẩm nang chưa được tạo.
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

export const GUIDE_SORT_OPTIONS: SelectOption<GuideSortOption>[] = [
  { value: "newest", label: "Mới nhất" },
  { value: "name-asc", label: "Tên A-Z" },
  { value: "severity", label: "Mức độ nguy hiểm" },
];
