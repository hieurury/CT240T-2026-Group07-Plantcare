/* eslint-disable react-refresh/only-export-components */
import { Sprout } from "lucide-react";

export type SortState<F extends string> = {
  field: F;
  order: "ascend" | "descend";
};

export const PAGE_SIZE_OPTIONS = [10, 20, 50];

const THUMB_GRADIENTS = [
  "from-lime-400 to-emerald-600",
  "from-emerald-400 to-teal-600",
  "from-green-400 to-lime-600",
  "from-teal-400 to-cyan-600",
  "from-slate-400 to-slate-600",
];

// eslint-disable-next-line react-refresh/only-export-components
export const categoryCodeOf = (id: number) =>
  `LC-${String(id).padStart(3, "0")}`;

export const plantCodeOf = (id: number) => `CT-${String(id).padStart(3, "0")}`;

export const formatDate = (iso?: string) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("vi-VN");
};

const hashOf = (s: string) =>
  [...s].reduce((acc, c) => acc + c.charCodeAt(0), 0);

export function Thumb({ src, name }: { src?: string; name: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
      />
    );
  }
  return (
    <div
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-sm ${
        THUMB_GRADIENTS[hashOf(name) % THUMB_GRADIENTS.length]
      }`}
    >
      <Sprout className="h-4 w-4" />
    </div>
  );
}

export const PLANT_TABLE_CSS = `
  .plant-row-selected > td:first-child { box-shadow: inset 3px 0 0 0 #10b981; }
  .plant-row-selected:hover > td { background: #d1fae5 !important; }
`;
