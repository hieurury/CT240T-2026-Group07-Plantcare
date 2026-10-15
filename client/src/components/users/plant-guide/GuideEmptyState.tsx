import searchIcon from "../../../assets/plant-guide/icons/search.svg";

interface GuideEmptyStateProps {
  onReset: () => void;
}

export default function GuideEmptyState({ onReset }: GuideEmptyStateProps) {
  return (
    <div
      role="status"
      className="guide-empty-state mt-3 mb-9 flex flex-col items-center gap-3 rounded-lg border border-dashed border-[#9fb3a9] bg-white px-6 py-14 text-center"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[#e2f2e8]">
        <img src={searchIcon} alt="" aria-hidden="true" />
      </span>
      <h3 className="text-[17px] font-semibold leading-[26.35px] text-[#064e3b]">
        Không tìm thấy kết quả
      </h3>
      <p className="max-w-[420px] text-[13px] leading-5 text-[#4e6b5f]">
        Không có tài liệu nào khớp với từ khóa hoặc danh mục đã chọn. Hãy thử
        từ khóa khác hoặc xóa bộ lọc.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-1 flex h-7 cursor-pointer items-center rounded bg-[#e2f2e8] px-3 text-[13px] font-medium leading-[20.15px] text-[#0b3d2c] transition-colors hover:bg-[#d4ecdd]"
      >
        Xóa bộ lọc
      </button>
    </div>
  );
}
