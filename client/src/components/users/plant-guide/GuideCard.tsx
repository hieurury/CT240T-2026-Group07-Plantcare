import { Link } from "react-router-dom";
import arrowOutIcon from "../../../assets/plant-guide/icons/arrow-out.svg";
import careGuideIcon from "../../../assets/plant-guide/icons/care-guide.svg";
import tagFungusIcon from "../../../assets/plant-guide/icons/tag-fungus.svg";
import tagInsectIcon from "../../../assets/plant-guide/icons/tag-insect.svg";
import tagSoilIcon from "../../../assets/plant-guide/icons/tag-soil.svg";
import tagLeafIcon from "../../../assets/plant-guide/icons/tag-leaf.svg";
import tagAirIcon from "../../../assets/plant-guide/icons/tag-air.svg";
import footerTreatmentIcon from "../../../assets/plant-guide/icons/footer-treatment.svg";
import footerWarningIcon from "../../../assets/plant-guide/icons/footer-warning.svg";
import footerNeemIcon from "../../../assets/plant-guide/icons/footer-neem.svg";
import footerWaterIcon from "../../../assets/plant-guide/icons/footer-water.svg";
import footerLightIcon from "../../../assets/plant-guide/icons/footer-light.svg";
import { getPlantGuideDetailPath } from "../../../constants/plantGuide";
import type {
  DiseaseSeverity,
  GuideCardData,
  GuideFootnoteIcon,
  GuideTagIcon,
} from "../../../types/plantGuide";

interface GuideCardProps {
  item: GuideCardData;
}

const TAG_ICONS: Record<GuideTagIcon, string> = {
  fungus: tagFungusIcon,
  insect: tagInsectIcon,
  soil: tagSoilIcon,
  leaf: tagLeafIcon,
  air: tagAirIcon,
};

// "alert" hiển thị bằng dấu "!" theo thiết kế nên không có icon.
const FOOTNOTE_ICONS: Record<Exclude<GuideFootnoteIcon, "alert">, string> = {
  treatment: footerTreatmentIcon,
  warning: footerWarningIcon,
  neem: footerNeemIcon,
  water: footerWaterIcon,
  light: footerLightIcon,
};

const SEVERITY_STYLES: Record<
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

const PILL_BASE =
  "absolute top-[13px] flex h-[22px] items-center gap-[5px] rounded-full px-[9px] text-[11px] font-medium leading-[11px]";

export default function GuideCard({ item }: GuideCardProps) {
  const isDisease = item.kind === "disease";
  const { footnote } = item;
  const footnoteColor =
    footnote.tone === "danger" ? "text-[#b91c1c]" : "text-[#064e3b]";
  const actionLabel = isDisease ? "Xem chi tiết" : "Xem cẩm nang";

  return (
    <article className="guide-card flex h-full flex-col overflow-hidden rounded-lg border border-[#9fb3a9] bg-white">
      <div className="relative">
        <div className="aspect-[387.33/240.58] w-full overflow-hidden bg-[#e2f2e8]">
          <img
            src={item.imageUrl}
            alt={item.imageAlt}
            loading="lazy"
            className="size-full object-cover"
          />
        </div>

        {item.kind === "disease" ? (
          <span
            className={`${PILL_BASE} left-[13px] border ${SEVERITY_STYLES[item.severity].pill}`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-[3px] ${SEVERITY_STYLES[item.severity].dot}`}
            />
            Mức độ: {SEVERITY_STYLES[item.severity].label}
          </span>
        ) : (
          <span
            className={`${PILL_BASE} left-[13px] border border-[#b9e6cb] bg-[#dcf5e5] text-[#064e3b]`}
          >
            <img src={careGuideIcon} alt="" aria-hidden="true" />
            Cẩm nang chăm sóc
          </span>
        )}

        <span
          className={`${PILL_BASE} right-3 bg-white/95 text-[#0b3d2c] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]`}
        >
          <img src={TAG_ICONS[item.tag.icon]} alt="" aria-hidden="true" />
          {item.tag.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3 text-[11px] leading-[17px] text-[#4e6b5f]">
          <span>{item.scientificName}</span>
          <span className="text-right">{item.metaNote}</span>
        </div>

        <h3 className="py-2 text-[17px] font-semibold leading-[26.35px] text-[#064e3b]">
          {item.title}
        </h3>

        <p className="text-[12.5px] leading-5 text-[#2f3e37]">
          <span className="text-[13px] font-semibold text-[#064e3b]">
            {isDisease ? "Dấu hiệu:" : "Cẩm nang:"}
          </span>{" "}
          {item.summary}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-[#dce3dd] pt-4">
            <span
              className={`flex min-w-0 items-center gap-1 text-[11.5px] font-medium leading-[17.83px] ${footnoteColor}`}
            >
              {footnote.icon === "alert" ? (
                <b
                  aria-hidden="true"
                  className="text-[14px] font-bold leading-[21.7px]"
                >
                  !
                </b>
              ) : (
                <img
                  src={FOOTNOTE_ICONS[footnote.icon]}
                  alt=""
                  aria-hidden="true"
                  className="shrink-0"
                />
              )}
              {footnote.text}
            </span>

            <Link
              to={getPlantGuideDetailPath(item.id)}
              aria-label={`${actionLabel}: ${item.title}`}
              className="flex h-7 shrink-0 items-center gap-1 rounded bg-[#e2f2e8] px-3 text-[13px] font-medium leading-[20.15px] text-[#0b3d2c] transition-colors hover:bg-[#d4ecdd]"
            >
              {actionLabel}
              <img src={arrowOutIcon} alt="" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
