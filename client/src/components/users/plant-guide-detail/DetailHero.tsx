import type { ReactNode } from "react";

interface DetailHeroProps {
  imageUrl: string;
  imageAlt: string;
  title: string;
  subtitle: string;
  description: string;
  pills: ReactNode;
  facts: ReactNode;
  actions?: ReactNode;
}

export default function DetailHero({
  imageUrl,
  imageAlt,
  title,
  subtitle,
  description,
  pills,
  facts,
  actions,
}: DetailHeroProps) {
  return (
    <section className="detail-hero flex flex-col gap-6 rounded-2xl border border-[#d2e6dc] bg-white p-4 sm:p-6 lg:flex-row lg:gap-8">
      <div className="h-[220px] w-full shrink-0 overflow-hidden rounded-xl bg-[#e2f2e8] sm:h-[340px] lg:w-[440px]">
        {/* Thiết kế phóng ảnh 125% và cắt bỏ phần trên của ảnh thẻ */}
        <img
          src={imageUrl}
          alt={imageAlt}
          className="size-full origin-bottom scale-125 object-cover object-bottom"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-start gap-3.5">
        <div className="flex flex-wrap items-center gap-2">{pills}</div>
        <h1 className="text-[28px] font-bold leading-[36px] text-[#0b3d2c] sm:text-[34px] sm:leading-[44px]">
          {title}
        </h1>
        <p className="whitespace-pre-wrap text-[13px] leading-[18px] text-[#4e6b5f]">
          {subtitle}
        </p>
        <p className="text-base leading-[26px] text-[#1f4d3a]">{description}</p>
        {facts}
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </section>
  );
}
