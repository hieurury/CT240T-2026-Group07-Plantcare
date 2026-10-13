import type { ReactNode } from "react";

interface SectionCardProps {
  iconUrl: string;
  title: string;
  children: ReactNode;
}

export default function SectionCard({ iconUrl, title, children }: SectionCardProps) {
  return (
    <section className="section-card flex w-full flex-col gap-4 rounded-2xl border border-[#d2e6dc] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex shrink-0 rounded-[10px] bg-[#e2f2e8] p-[7px]">
          <img src={iconUrl} alt="" aria-hidden="true" />
        </span>
        <h2 className="text-[18px] font-semibold leading-normal text-[#064e3b]">{title}</h2>
      </div>
      {children}
    </section>
  );
}
