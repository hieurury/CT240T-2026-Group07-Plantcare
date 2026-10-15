import type { ReactNode } from "react";

interface SidebarCtaProps {
  iconUrl: string;
  title: string;
  description: string;
  action: ReactNode;
}

export default function SidebarCta({ iconUrl, title, description, action }: SidebarCtaProps) {
  return (
    <section className="sidebar-cta flex w-full flex-col items-start gap-3 rounded-lg border border-[#10b981] bg-[#f6fcf8] p-6">
      <img src={iconUrl} alt="" aria-hidden="true" />
      <h2 className="text-[17px] font-semibold leading-6 text-[#064e3b]">{title}</h2>
      <p className="text-[14px] leading-[22px] text-[#1f4d3a]">{description}</p>
      {action}
    </section>
  );
}
