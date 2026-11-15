import eyebrowIcon from "../../../assets/plant-guide/icons/eyebrow.svg";

export default function PlantGuideHeading() {
  return (
    <div className="plant-guide-heading flex flex-col items-start gap-3">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9bc7af] bg-[#e6f5eb] px-[9px] py-px text-[10.5px] font-semibold leading-[16.27px] tracking-[0.525px] text-[#064e3b]">
        <img src={eyebrowIcon} alt="" aria-hidden="true" className="shrink-0" />
        CƠ SỞ DỮ LIỆU THỰC VẬT HỌC VIỆT NAM
      </span>

      <h1 className="pt-[1.69px] text-[28px] font-bold leading-[36px] tracking-[-0.34px] text-[#0b3d2c] sm:text-[34px] sm:leading-[44px]">
        Thư viện bệnh & Cẩm nang cây trồng
      </h1>

      <p className="max-w-[770px] pb-8 text-base leading-[26px] text-[#1f4d3a]">
        Tra cứu dấu hiệu, nguyên nhân và phác đồ xử lý các bệnh thường gặp, kèm
        hướng dẫn chăm sóc 14 loại cây trồng phổ biến như cà chua, ớt, khoai
        tây, táo, nho, cam.
      </p>
    </div>
  );
}
