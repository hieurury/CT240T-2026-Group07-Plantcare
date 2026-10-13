import { GUIDE_CATEGORY_OPTIONS } from "../../../constants/plantGuide";
import type { GuideCategoryFilter } from "../../../types/plantGuide";

interface CategoryChipsProps {
  value: GuideCategoryFilter;
  onChange: (value: GuideCategoryFilter) => void;
}

export default function CategoryChips({ value, onChange }: CategoryChipsProps) {
  return (
    <div
      role="group"
      aria-label="Lọc theo danh mục"
      className="category-chips flex w-full flex-wrap gap-x-2.5 gap-y-2"
    >
      {GUIDE_CATEGORY_OPTIONS.map((option) => {
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`flex h-7 cursor-pointer items-center rounded-full border px-3.5 text-[13.5px] leading-[20.93px] transition-colors ${
              isActive
                ? "border-[#2c6a48] bg-[#2c6a48] font-semibold text-white"
                : "border-[#c6e3d0] bg-[#e2f2e8] font-medium text-[#064e3b] hover:bg-[#d4ecdd]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
