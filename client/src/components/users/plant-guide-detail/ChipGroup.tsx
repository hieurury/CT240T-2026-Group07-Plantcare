import DetailPill from "./DetailPill";

interface ChipGroupProps {
  chips: string[];
}

export default function ChipGroup({ chips }: ChipGroupProps) {
  return (
    <ul className="chip-group flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip}>
          <DetailPill>{chip}</DetailPill>
        </li>
      ))}
    </ul>
  );
}
