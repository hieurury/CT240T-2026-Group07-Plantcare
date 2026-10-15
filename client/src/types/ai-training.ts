export interface DatasetFile {
  id: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  uploadedBy: string;
  diseaseName: string;
  plantType: string;
  totalImages: number;
  status: 'VERIFIED' | 'PROCESSING' | 'LABEL_ERROR';
  progress?: number;
  sha256: string;
  split: {
    trainPct: number;
    trainCount: number;
    valPct: number;
    valCount: number;
    testPct: number;
    testCount: number;
  };
  labelDistribution: {
    label: string;
    count: number;
    percentage: number;
  }[];
  sampleImages: string[];
  qualityCheck: {
    standardizedSizePct: number; // 100%
    missingLabelsCount: number;
    duplicatesCount: number;
    blurredOrDarkCount: number;
  };
  usedInVersions: string[];
}

export interface TrainingLogEntry {
  timestamp: string;
  epoch: number;
  totalEpochs: number;
  step: number;
  totalSteps: number;
  loss: number;
  acc: number;
  valLoss: number;
  valAcc: number;
  note?: string;
}

export interface TrainingSession {
  id: string;
  runId: string;
  modelName: string;
  architecture: string;
  batchSize: number;
  learningRate: string;
  optimizer: string;
  gpuDevice: string;
  totalEpochs: number;
  currentEpoch: number;
  status: 'RUNNING' | 'COMPLETED' | 'PAUSED' | 'FAILED' | 'STOPPED';
  startedAt: string;
  completedAt?: string;
  duration: string;
  remainingTime?: string;
  bestValAccuracy: number;
  bestEpoch: number;
  currentAccuracy: number;
  currentLoss: number;
  bestValLoss: number;
  f1Score: number;
  gpuUsagePct: number;
  gpuMemory: string;
  createdBy: string;
  bestCheckpoint: string;
  logHistory: TrainingLogEntry[];
  accuracyCurve: { epoch: number; trainAcc: number; valAcc: number }[];
  lossCurve: { epoch: number; trainLoss: number; valLoss: number }[];
  datasetUsed: string;
  notes?: string;
}

export interface ModelVersion {
  id: string;
  versionName: string;
  architecture: string;
  totalImages: number;
  accuracy: number | null;
  f1Score: number | null;
  createdAt: string;
  status: 'TRAINING' | 'DEPLOYED' | 'ARCHIVED';
  description?: string;
}
