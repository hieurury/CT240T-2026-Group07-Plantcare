import type { GuideCardData } from "../../../types/plantGuide";
import RelatedGuideCard from "./RelatedGuideCard";

interface RelatedGuidesProps {
  title: string;
  items: GuideCardData[];
}

export default function RelatedGuides({ title, items }: RelatedGuidesProps) {
  if (items.length === 0) return null;

  return (
    <section className="related-guides flex flex-col gap-5">
      <h2 className="text-[22px] font-bold leading-[30px] text-[#0b3d2c]">{title}</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <RelatedGuideCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
