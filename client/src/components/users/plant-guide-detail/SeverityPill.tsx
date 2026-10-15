import { SEVERITY_META } from "../../../constants/plantGuide";
import type { DiseaseSeverity } from "../../../types/plantGuide";
import DetailPill from "./DetailPill";

interface SeverityPillProps {
  severity: DiseaseSeverity;
}

export default function SeverityPill({ severity }: SeverityPillProps) {
  const meta = SEVERITY_META[severity];

  return (
    <DetailPill colorClassName={meta.pill}>
      <span aria-hidden="true" className={`size-1.5 rounded-[3px] ${meta.dot}`} />
      Mức độ: {meta.label}
    </DetailPill>
  );
}
