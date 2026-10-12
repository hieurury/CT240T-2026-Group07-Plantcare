import { Link } from "react-router-dom";
import helpIcon from "../../../assets/plant-guide/icons/help.svg";
import diagnoseIcon from "../../../assets/plant-guide/icons/diagnose.svg";
import { DIAGNOSIS_PATH } from "../../../constants/plantGuide";

export default function DiagnosisCtaBanner() {
  return (
    <section className="diagnosis-cta-banner flex flex-col gap-6 rounded-lg border border-[#10b981] bg-[#f6fcf8] px-5 pt-8 pb-6 md:flex-row md:items-center md:justify-between md:px-8 md:pt-11 md:pb-8">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-[#10b981]">
          <img src={helpIcon} alt="" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-[20px] font-semibold leading-[31px] text-[#064e3b]">
            Không tìm thấy triệu chứng bệnh trên cây của bạn?
          </h2>
          <p className="max-w-[560px] text-[14.5px] leading-[22px] text-[#1f4d3a]">
            Sử dụng công nghệ thị giác máy tính AI để phân tích ngay qua 1 bức
            ảnh chụp lá hoặc gửi yêu cầu tới trạm kỹ sư thực vật PlantCare.
          </p>
        </div>
      </div>

      <Link
        to={DIAGNOSIS_PATH}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-transparent bg-[#10b981] px-[18px] text-[15px] font-semibold leading-[23.25px] text-white transition-colors hover:bg-[#0e9f6e] md:self-auto"
      >
        <img src={diagnoseIcon} alt="" aria-hidden="true" className="shrink-0" />
        Chụp ảnh chẩn đoán
      </Link>
    </section>
  );
}
