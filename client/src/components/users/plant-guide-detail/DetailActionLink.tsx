import { Link } from "react-router-dom";

interface DetailActionLinkProps {
  to: string;
  label: string;
  iconUrl: string;
  /** "dark": nút chính ở hero; "green": nút trong hộp CTA bên phải */
  variant?: "dark" | "green";
}

const VARIANT_CLASSES = {
  dark: "bg-[#064e3b] hover:bg-[#0b3d2c]",
  green: "bg-[#10b981] hover:bg-[#0e9f6e]",
};

export default function DetailActionLink({
  to,
  label,
  iconUrl,
  variant = "dark",
}: DetailActionLinkProps) {
  return (
    <Link
      to={to}
      className={`detail-action-link inline-flex items-center justify-center gap-2 rounded-xl px-[18px] py-2.5 text-[15px] font-semibold leading-5 text-white transition-colors ${VARIANT_CLASSES[variant]}`}
    >
      <img src={iconUrl} alt="" aria-hidden="true" className="shrink-0" />
      {label}
    </Link>
  );
}
