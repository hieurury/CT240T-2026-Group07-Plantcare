export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type PathogenType = 'FUNGI' | 'BACTERIA' | 'VIRUS' | 'PEST' | 'NUTRIENT_DEFICIENCY';
export type DiagnosisStatus = 'PENDING_REVIEW' | 'VERIFIED' | 'USER_REPORTED_ERROR' | 'CORRECTED';

export interface TreatmentProtocol {
  step1Mechanical: string;
  step2Biological: string;
  step3Chemical: string;
}

export interface DiseaseInfo {
  diseaseCode: string;
  commonName: string;
  scientificName: string;
  pathogenType: PathogenType;
  severityLevel: SeverityLevel;
  symptoms: string;
  sampleImageUrl: string;
  treatmentProtocol: TreatmentProtocol;
}

export interface PredictionItem {
  label: string;
  commonName: string;
  confidence: number;
}

export interface DiagnosisRecord {
  id: number;
  diagnosisCode: string; // e.g. '#CD-10492'
  imageUrl: string;
  plantId?: number;
  plantName?: string;
  userId: number;
  userName: string;
  location?: string;
  leafDetected: boolean;
  confidenceScore: number; // e.g. 58 or 94.25
  isLowConfidence: boolean;
  disease: DiseaseInfo;
  top3Predictions: PredictionItem[];
  status: DiagnosisStatus;
  userFeedback?: boolean; // false if reported error
  userFeedbackNote?: string;
  adminNotes?: string;
  correctedDiseaseCode?: string;
  correctedDiseaseName?: string;
  sentToRetrainQueue?: boolean;
  notifyUser?: boolean;
  createdAt: string;
  inferenceTimeMs: number;
  modelVersion: string;
  suggestedCarePlan?: string;
}
