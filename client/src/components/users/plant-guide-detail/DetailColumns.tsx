import type { ReactNode } from "react";

interface DetailColumnsProps {
  main: ReactNode;
  sidebar: ReactNode;
}

/** Thân trang hai cột; dưới breakpoint lg sidebar chuyển xuống dưới. */
export default function DetailColumns({ main, sidebar }: DetailColumnsProps) {
  return (
    <div className="detail-columns flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-5">{main}</div>
      <aside className="flex w-full shrink-0 flex-col gap-5 lg:w-[360px]">{sidebar}</aside>
    </div>
  );
}
