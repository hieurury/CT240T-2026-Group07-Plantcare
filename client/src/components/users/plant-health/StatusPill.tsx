type StatusPillSize = "xs" | "sm" | "md";

interface StatusPillProps {
  label: string;
  /** Lớp màu nền/chữ (và viền nếu có) lấy từ constants/plantHealth */
  colorClassName: string;
  /** xs: thẻ chỉ số, sm: mức ưu tiên đề xuất, md: trạng thái cạnh tiêu đề */
  size?: StatusPillSize;
  /** Khi có, hiển thị chấm tròn màu trước nhãn */
  dotClassName?: string;
}

const SIZE_CLASSES: Record<StatusPillSize, string> = {
  xs: "h-[18px] px-[9px] text-[11.5px] leading-[11.5px]",
  sm: "h-5 px-[9px] text-xs leading-3",
  md: "h-[26px] gap-[5px] border px-3 text-[13px] leading-[13px]",
};

export default function StatusPill({
  label,
  colorClassName,
  size = "xs",
  dotClassName,
}: StatusPillProps) {
  return (
    <span
      className={`status-pill inline-flex shrink-0 items-center whitespace-nowrap rounded-full font-semibold ${SIZE_CLASSES[size]} ${colorClassName}`}
    >
      {dotClassName && (
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-[3px] ${dotClassName}`}
        />
      )}
      {label}
    </span>
  );
}
