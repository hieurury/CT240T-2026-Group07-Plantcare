import AiDiagnosisView from '../../garden/ai/AiDiagnosisView';

export interface AIDiagnosisProps {
  initialImage?: string | null;
  initialPlantId?: number;
  onSaveToPlant?: (record: any) => void;
  onDiagnosisComplete?: (record: any) => void;
  onNavigateToReEvaluation?: () => void;
  className?: string;
}

export default function AIDiagnosis({ className = '' }: AIDiagnosisProps) {
  return (
    <div className={className}>
      <AiDiagnosisView />
    </div>
  );
}
