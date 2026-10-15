import alertWarningIcon from "../../../assets/plant-guide/detail/alert-warning.svg";

interface SafetyNoticeProps {
  title: string;
  message: string;
}

export default function SafetyNotice({ title, message }: SafetyNoticeProps) {
  return (
    <aside
      role="note"
      className="safety-notice flex w-full flex-col gap-2.5 rounded-xl border border-[#fde68a] bg-[#fef9c3] p-5"
    >
      <h2 className="flex items-center gap-2 text-[15px] font-semibold leading-[22px] text-[#854d0e]">
        <img src={alertWarningIcon} alt="" aria-hidden="true" />
        {title}
      </h2>
      <p className="text-[13px] leading-5 text-[#854d0e]">{message}</p>
    </aside>
  );
}
