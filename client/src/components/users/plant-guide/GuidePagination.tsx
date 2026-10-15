import chevronLeftIcon from "../../../assets/plant-guide/icons/chevron-left.svg";
import chevronRightIcon from "../../../assets/plant-guide/icons/chevron-right.svg";

interface GuidePaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

type PageToken = number | "start-ellipsis" | "end-ellipsis";

// Luôn hiện trang đầu, trang cuối và các trang quanh trang hiện tại,
// ví dụ trang 1/8: 1 2 3 … 8.
function getPageTokens(page: number, totalPages: number): PageToken[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  if (page <= 3) {
    const end = Math.max(3, page + 1);
    return [...Array.from({ length: end }, (_, i) => i + 1), "end-ellipsis", totalPages];
  }
  if (page >= totalPages - 2) {
    const start = Math.min(totalPages - 2, page - 1);
    return [
      1,
      "start-ellipsis",
      ...Array.from({ length: totalPages - start + 1 }, (_, i) => start + i),
    ];
  }
  return [1, "start-ellipsis", page - 1, page, page + 1, "end-ellipsis", totalPages];
}

const NAV_BUTTON =
  "flex h-9 min-w-9 items-center gap-1.5 rounded-md px-2 text-[14px] font-medium leading-[21.7px] transition-colors";

export default function GuidePagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: GuidePaginationProps) {
  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  return (
    <div className="guide-pagination flex flex-col gap-3 border-t border-[#cfe3d6] pt-5 md:flex-row md:items-center md:justify-between">
      <p className="text-[13px] leading-[20.15px] text-[#4e6b5f]">
        Trang <b className="font-bold text-[#0b3d2c]">{page}</b> / {totalPages}{" "}
        (Tổng cộng {totalItems} tài liệu)
      </p>

      <nav aria-label="Phân trang" className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={isFirst}
          aria-label="Trang trước"
          className={`${NAV_BUTTON} ${
            isFirst
              ? "cursor-not-allowed text-[#a9b7b0]"
              : "cursor-pointer text-[#0b3d2c] hover:bg-[#d4ecdd]"
          }`}
        >
          {/* Icon thiết kế: chevron trái màu xám (vô hiệu) / chevron phải màu đậm lật ngang */}
          <img
            src={isFirst ? chevronLeftIcon : chevronRightIcon}
            alt=""
            aria-hidden="true"
            className={isFirst ? "" : "-scale-x-100"}
          />
          Trước
        </button>

        {getPageTokens(page, totalPages).map((token) =>
          typeof token === "number" ? (
            <button
              key={token}
              type="button"
              onClick={() => onPageChange(token)}
              aria-label={`Trang ${token}`}
              aria-current={token === page ? "page" : undefined}
              className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-md px-3 text-[14px] font-semibold leading-[21.7px] transition-colors ${
                token === page
                  ? "bg-[#10b981] text-white"
                  : "text-[#0b3d2c] hover:bg-[#d4ecdd]"
              }`}
            >
              {token}
            </button>
          ) : (
            <span
              key={token}
              aria-hidden="true"
              className="flex h-9 min-w-9 items-center justify-center text-[14px] font-medium leading-[21.7px] text-[#a9b7b0]"
            >
              …
            </span>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={isLast}
          aria-label="Trang tiếp theo"
          className={`${NAV_BUTTON} ${
            isLast
              ? "cursor-not-allowed text-[#a9b7b0]"
              : "cursor-pointer text-[#0b3d2c] hover:bg-[#d4ecdd]"
          }`}
        >
          Tiếp theo
          <img
            src={isLast ? chevronLeftIcon : chevronRightIcon}
            alt=""
            aria-hidden="true"
            className={isLast ? "-scale-x-100" : ""}
          />
        </button>
      </nav>
    </div>
  );
}
