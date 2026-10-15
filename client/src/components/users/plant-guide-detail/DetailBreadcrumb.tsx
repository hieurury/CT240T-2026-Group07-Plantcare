import { Link } from "react-router-dom";
import arrowLeftIcon from "../../../assets/plant-guide/detail/arrow-left.svg";
import chevronRightIcon from "../../../assets/plant-guide/detail/chevron-right.svg";
import { PLANT_GUIDE_PATH } from "../../../constants/plantGuide";

interface DetailBreadcrumbProps {
  /** Nhóm nội dung, ví dụ "Thư viện bệnh" hoặc "Cẩm nang chăm sóc" */
  sectionLabel: string;
  currentLabel: string;
}

export default function DetailBreadcrumb({
  sectionLabel,
  currentLabel,
}: DetailBreadcrumbProps) {
  return (
    <div className="detail-breadcrumb flex flex-wrap items-center gap-x-3.5 gap-y-2">
      <Link
        to={PLANT_GUIDE_PATH}
        className="flex items-center gap-1.5 rounded-lg bg-[#e2f2e8] py-1.5 pl-2.5 pr-3 text-[13px] font-medium leading-[18px] text-[#0b3d2c] transition-colors hover:bg-[#d4ecdd]"
      >
        <img src={arrowLeftIcon} alt="" aria-hidden="true" />
        Quay lại Cẩm nang
      </Link>

      <nav aria-label="Đường dẫn trang">
        <ol className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[13px] leading-[18px] text-[#4e6b5f]">
          <li>
            <Link
              to={PLANT_GUIDE_PATH}
              className="transition-colors hover:text-[#064e3b] hover:underline"
            >
              Cẩm nang cây trồng
            </Link>
          </li>
          <li className="flex items-center gap-3.5">
            <img src={chevronRightIcon} alt="" aria-hidden="true" />
            {sectionLabel}
          </li>
          <li
            aria-current="page"
            className="flex items-center gap-3.5 font-medium text-[#064e3b]"
          >
            <img src={chevronRightIcon} alt="" aria-hidden="true" />
            {currentLabel}
          </li>
        </ol>
      </nav>
    </div>
  );
}
