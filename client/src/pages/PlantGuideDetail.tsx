import { useEffect } from "react";
import { useParams } from "react-router-dom";
import CareGuideDetailView from "../components/users/plant-guide-detail/CareGuideDetailView";
import DetailNotFound from "../components/users/plant-guide-detail/DetailNotFound";
import DiseaseDetailView from "../components/users/plant-guide-detail/DiseaseDetailView";
import {
  GuideLoadError,
  GuideLoading,
} from "../components/users/plant-guide/GuideLoadState";
import usePlantGuideDetail from "../hooks/usePlantGuideDetail";

export default function PlantGuideDetail() {
  const { id } = useParams();
  const result = usePlantGuideDetail(id);

  // Cuộn lên đầu trang mỗi khi chuyển sang mục khác (ví dụ bấm thẻ liên quan).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  return (
    <main className="plant-guide-detail bg-[#e3f2e9]">
      <div className="mx-auto flex w-full max-w-[1284px] flex-col gap-5 px-4 pt-7 pb-16 sm:px-[34px] sm:pb-20">
        {result.status === "disease" && (
          <DiseaseDetailView
            key={result.item.id}
            item={result.item}
            detail={result.detail}
            related={result.related}
          />
        )}
        {result.status === "care" && (
          <CareGuideDetailView
            key={result.item.id}
            item={result.item}
            detail={result.detail}
            related={result.related}
          />
        )}
        {result.status === "loading" && <GuideLoading label="Đang tải nội dung…" />}
        {result.status === "error" && (
          <GuideLoadError message={result.message} onRetry={result.retry} />
        )}
        {result.status === "not-found" && <DetailNotFound />}
      </div>
    </main>
  );
}
