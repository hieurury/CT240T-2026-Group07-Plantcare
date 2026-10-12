import alertItemIcon from "../../../assets/plant-guide/detail/alert-item.svg";
import alertItemYellowIcon from "../../../assets/plant-guide/detail/alert-item-yellow.svg";
import checkIcon from "../../../assets/plant-guide/detail/check.svg";
import bulletDotIcon from "../../../assets/plant-guide/detail/bullet-dot.svg";
import type { LabeledText } from "../../../types/plantGuideDetail";

type MarkerType = "alert" | "warning" | "check" | "dot";

interface MarkerListProps {
  items: (string | LabeledText)[];
  /** alert: cảnh báo xanh; warning: cảnh báo vàng; check: dấu tích; dot: chấm tròn */
  marker: MarkerType;
  /** Khoảng cách giữa các mục, mặc định 12px */
  spacing?: "normal" | "loose";
}

const MARKER_ICONS: Record<MarkerType, string> = {
  alert: alertItemIcon,
  warning: alertItemYellowIcon,
  check: checkIcon,
  dot: bulletDotIcon,
};

export default function MarkerList({ items, marker, spacing = "normal" }: MarkerListProps) {
  // Mục dạng dấu tích hiển thị chữ đậm theo thiết kế "Cách phòng ngừa".
  const plainTextClass =
    marker === "check" ? "font-semibold text-[#064e3b]" : "text-[#1f4d3a]";

  return (
    <ul className={`marker-list flex flex-col ${spacing === "loose" ? "gap-3.5" : "gap-3"}`}>
      {items.map((item) => {
        const key = typeof item === "string" ? item : item.label;

        return (
          <li key={key} className="flex items-start gap-2.5">
            <img src={MARKER_ICONS[marker]} alt="" aria-hidden="true" className="shrink-0" />
            {typeof item === "string" ? (
              <p className={`min-w-0 flex-1 text-[14px] leading-[22px] ${plainTextClass}`}>
                {item}
              </p>
            ) : (
              <p className="min-w-0 flex-1 text-[14px] leading-[22px] text-[#1f4d3a]">
                <span className="font-semibold text-[#064e3b]">{item.label}: </span>
                {item.text}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
