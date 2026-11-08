import PlantGuideHeading from "../components/users/plant-guide/PlantGuideHeading";
import GuideSearchBar from "../components/users/plant-guide/GuideSearchBar";
import CategoryChips from "../components/users/plant-guide/CategoryChips";
import GuideSortSelect from "../components/users/plant-guide/GuideSortSelect";
import GuideCard from "../components/users/plant-guide/GuideCard";
import GuideEmptyState from "../components/users/plant-guide/GuideEmptyState";
import GuidePagination from "../components/users/plant-guide/GuidePagination";
import DiagnosisCtaBanner from "../components/users/plant-guide/DiagnosisCtaBanner";
import {
  GuideLoadError,
  GuideLoading,
} from "../components/users/plant-guide/GuideLoadState";
import useGuideList from "../hooks/useGuideList";
import usePlantGuide from "../hooks/usePlantGuide";
import type { GuideCardData } from "../types/plantGuide";

// Tách riêng để chỉ gọi usePlantGuide khi danh sách đã tải xong từ API.
function GuideBrowser({ items }: { items: GuideCardData[] }) {
  const {
    keyword,
    setKeyword,
    category,
    setCategory,
    sort,
    setSort,
    page,
    setPage,
    pageItems,
    totalItems,
    totalPages,
  } = usePlantGuide(items);

  const resetFilters = () => {
    setKeyword("");
    setCategory("all");
  };

  return (
    <>
      <section
        aria-label="Tìm kiếm và lọc tài liệu"
        className="flex flex-col gap-[22px] rounded-2xl border border-[#d2e6dc] bg-white p-4 sm:p-6"
      >
        <GuideSearchBar keyword={keyword} onKeywordChange={setKeyword} />
        <CategoryChips value={category} onChange={setCategory} />
      </section>

      <GuideSortSelect value={sort} onChange={setSort} />

      {pageItems.length > 0 ? (
        <section
          aria-label="Danh sách bệnh và cẩm nang"
          className="grid grid-cols-1 gap-6 pt-3 pb-9 md:grid-cols-2 lg:grid-cols-3"
        >
          {pageItems.map((item) => (
            <GuideCard key={item.id} item={item} />
          ))}
        </section>
      ) : (
        <GuideEmptyState onReset={resetFilters} />
      )}

      {totalItems > 0 && (
        <GuidePagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setPage}
        />
      )}
    </>
  );
}

export default function PlantGuide() {
  const { state, retry } = useGuideList();

  return (
    <main className="plant-guide bg-[#e3f2e9]">
      <div className="mx-auto flex w-full max-w-[1284px] flex-col gap-3 px-4 pt-10 pb-16 sm:px-[34px] sm:pt-14 sm:pb-20">
        <PlantGuideHeading />

        {state.phase === "loading" && <GuideLoading label="Đang tải cẩm nang…" />}
        {state.phase === "error" && (
          <GuideLoadError message={state.message} onRetry={retry} />
        )}
        {state.phase === "ready" && <GuideBrowser items={state.items} />}

        <DiagnosisCtaBanner />
      </div>
    </main>
  );
}
