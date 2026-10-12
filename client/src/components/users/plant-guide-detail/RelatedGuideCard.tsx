import { Link } from "react-router-dom";
import arrowUpRightIcon from "../../../assets/plant-guide/detail/arrow-up-right.svg";
import { getPlantGuideDetailPath } from "../../../constants/plantGuide";
import type { GuideCardData } from "../../../types/plantGuide";
import DetailPill from "./DetailPill";
import SeverityPill from "./SeverityPill";

interface RelatedGuideCardProps {
  item: GuideCardData;
}

export default function RelatedGuideCard({ item }: RelatedGuideCardProps) {
  const actionLabel = item.kind === "disease" ? "Xem chi tiết" : "Xem cẩm nang";

  return (
    <article className="related-guide-card flex h-full flex-col items-start gap-2.5 rounded-2xl border border-[#d2e6dc] bg-white p-5">
      <div className="flex flex-wrap gap-2">
        {item.kind === "disease" ? (
          <SeverityPill severity={item.severity} />
        ) : (
          <>
            <DetailPill tone="care">Cẩm nang chăm sóc</DetailPill>
            <DetailPill>{item.tag.label}</DetailPill>
          </>
        )}
      </div>
      <h3 className="text-[17px] font-semibold leading-6 text-[#064e3b]">{item.title}</h3>
      <p className="text-[12px] leading-4 text-[#4e6b5f]">{item.scientificName}</p>
      <Link
        to={getPlantGuideDetailPath(item.id)}
        aria-label={`${actionLabel}: ${item.title}`}
        className="mt-auto flex items-center gap-1 rounded bg-[#e2f2e8] px-3 py-1 text-[13px] font-medium leading-5 text-[#0b3d2c] transition-colors hover:bg-[#d4ecdd]"
      >
        {actionLabel}
        <img src={arrowUpRightIcon} alt="" aria-hidden="true" />
      </Link>
    </article>
  );
}
