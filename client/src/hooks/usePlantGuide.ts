import { useMemo, useState } from "react";
import { GUIDE_PAGE_SIZE } from "../constants/plantGuide";
import type {
  DiseaseSeverity,
  GuideCardData,
  GuideCategoryFilter,
  GuideSortOption,
} from "../types/plantGuide";
import { normalizeVietnamese } from "../utils/text";

const SEVERITY_RANK: Record<DiseaseSeverity, number> = {
  severe: 3,
  moderate: 2,
  mild: 1,
};

const getSeverityRank = (item: GuideCardData) =>
  item.kind === "disease" ? SEVERITY_RANK[item.severity] : 0;

const compareTitle = (a: GuideCardData, b: GuideCardData) =>
  a.title.localeCompare(b.title, "vi");

const SORTERS: Record<
  GuideSortOption,
  (a: GuideCardData, b: GuideCardData) => number
> = {
  newest: (a, b) => b.publishedAt.localeCompare(a.publishedAt),
  "name-asc": compareTitle,
  severity: (a, b) =>
    getSeverityRank(b) - getSeverityRank(a) || compareTitle(a, b),
};

/**
 * Lọc, sắp xếp và phân trang danh sách cẩm nang ở phía client.
 * Danh sách lấy một lần từ GET /disease và GET /plant-types (vài chục thẻ, không kèm detail) nên chưa cần
 * đưa lọc/phân trang về server; nếu sau này danh sách lớn lên thì đổi tại đây và giữ
 * nguyên giá trị trả về để các component không phải sửa.
 */
export default function usePlantGuide(
  items: GuideCardData[],
  pageSize: number = GUIDE_PAGE_SIZE,
) {
  const [keyword, setKeywordState] = useState("");
  const [category, setCategoryState] = useState<GuideCategoryFilter>("all");
  const [sort, setSortState] = useState<GuideSortOption>("newest");
  const [page, setPageState] = useState(1);

  const filteredItems = useMemo(() => {
    const query = normalizeVietnamese(keyword);

    return items
      .filter((item) => {
        if (category === "all") return true;
        // Thẻ bệnh không có nhóm cây nên chỉ chip "Bệnh cây trồng" mới hiện chúng.
        if (category === "disease") return item.kind === "disease";
        return item.category === category;
      })
      .filter(
        (item) =>
          query === "" ||
          normalizeVietnamese(item.title).includes(query) ||
          normalizeVietnamese(item.scientificName).includes(query),
      )
      .sort(SORTERS[sort]);
  }, [items, keyword, category, sort]);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(page, totalPages);

  const pageItems = filteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  // Đổi từ khóa / bộ lọc / sắp xếp thì quay về trang 1.
  const setKeyword = (value: string) => {
    setKeywordState(value);
    setPageState(1);
  };

  const setCategory = (value: GuideCategoryFilter) => {
    setCategoryState(value);
    setPageState(1);
  };

  const setSort = (value: GuideSortOption) => {
    setSortState(value);
    setPageState(1);
  };

  const setPage = (value: number) => {
    setPageState(Math.min(Math.max(1, value), totalPages));
  };

  return {
    keyword,
    setKeyword,
    category,
    setCategory,
    sort,
    setSort,
    page: currentPage,
    setPage,
    pageItems,
    totalItems,
    totalPages,
  };
}
