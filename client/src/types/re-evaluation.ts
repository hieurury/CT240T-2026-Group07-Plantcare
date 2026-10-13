import type { DiagnosisRecord } from './ai-diagnosis';

export type RecoveryVerdict = 'EXCELLENT_RECOVERY' | 'MODERATE_RECOVERY' | 'STAGNANT' | 'RELAPSE';
export type PlantHealthStatus = 'HEALTHY' | 'MONITORING' | 'DISEASED';

export interface ReEvaluationRecord {
  id: string;
  plantId: number;
  plantName: string;
  plantTypeName: string;
  initialDiagnosis: DiagnosisRecord;
  reEvaluatedAt: string;
  newImageUrl: string;
  lesionAreaReductionPct: number; // e.g. 85%
  previousSeverity: string;
  currentSeverity: string;
  detectedStatus: 'CLEAR_OF_PATHOGEN' | 'MINOR_RESIDUAL' | 'ACTIVE_INFECTION';
  confidenceScore: number;
  careLogCorrelation: {
    wateringDaysCount: number;
    targetWateringDays: number;
    organicSpraysCount: number;
    sunlightCompliance: boolean;
    complianceScore: number; // 0 - 100
  };
  overallHealthScore: number; // 0 - 100
  recoveryVerdict: RecoveryVerdict;
  aiConclusion: string;
  recommendedAction: string;
  recommendedPlantStatus: PlantHealthStatus;
}
