interface StepListItem {
  title: string;
  description: string;
  /** Có icon thì hiện icon tròn, không có thì hiện số thứ tự */
  iconUrl?: string;
}

interface StepListProps {
  items: StepListItem[];
  /** Danh sách bước đánh số (phác đồ) hay danh sách mục có icon (hướng dẫn chăm sóc) */
  numbered?: boolean;
}

export default function StepList({ items, numbered = true }: StepListProps) {
  const List = numbered ? "ol" : "ul";

  return (
    <List className={`step-list flex flex-col ${numbered ? "gap-3" : "gap-3.5"}`}>
      {items.map((item, index) => (
        <li key={item.title} className="flex items-start gap-3.5">
          {numbered || !item.iconUrl ? (
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#10b981] text-[13px] font-semibold leading-4 text-white"
            >
              {index + 1}
            </span>
          ) : (
            <span className="flex shrink-0 rounded-full bg-[#e2f2e8] p-[7px]">
              <img src={item.iconUrl} alt="" aria-hidden="true" />
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[22px]">
            <h3 className="text-[15px] font-semibold text-[#064e3b]">{item.title}</h3>
            <p className="text-[14px] text-[#1f4d3a]">{item.description}</p>
          </div>
        </li>
      ))}
    </List>
  );
}
