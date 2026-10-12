import { Link } from "react-router-dom";
import arrowLeftIcon from "../../../assets/plant-guide/detail/arrow-left.svg";
import searchIcon from "../../../assets/plant-guide/icons/search.svg";
import { PLANT_GUIDE_PATH } from "../../../constants/plantGuide";

export default function DetailNotFound() {
  return (
    <section
      role="status"
      className="detail-not-found flex flex-col items-center gap-3 rounded-2xl border border-[#d2e6dc] bg-white px-6 py-16 text-center"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[#e2f2e8]">
        <img src={searchIcon} alt="" aria-hidden="true" />
      </span>
      <h1 className="text-[22px] font-bold leading-[30px] text-[#0b3d2c]">
        Không tìm thấy nội dung
      </h1>
      <p className="max-w-[440px] text-[14px] leading-[22px] text-[#4e6b5f]">
        Tài liệu bạn tìm không tồn tại hoặc đã bị gỡ. Hãy quay lại Cẩm nang để
        tra cứu bệnh và hướng dẫn chăm sóc khác.
      </p>
      <Link
        to={PLANT_GUIDE_PATH}
        className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#e2f2e8] py-1.5 pl-2.5 pr-3 text-[13px] font-medium leading-[18px] text-[#0b3d2c] transition-colors hover:bg-[#d4ecdd]"
      >
        <img src={arrowLeftIcon} alt="" aria-hidden="true" />
        Quay lại Cẩm nang
      </Link>
    </section>
  );
}
