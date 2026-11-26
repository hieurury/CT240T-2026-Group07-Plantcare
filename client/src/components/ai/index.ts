// ============================================================================
// PHÂN HỆ GIAO DIỆN BACKEND AI & TRI THỨC AI - PLANTCARE
// Kỹ sư AI: Trần Tường Vy (CT240 Nguyên lý xây dựng phần mềm)
// ============================================================================

// 1. Task 2.1.6: Chẩn đoán AI (User)
export { default as AIDiagnosis } from './diagnosis/AIDiagnosis';
export type { AIDiagnosisProps } from './diagnosis/AIDiagnosis';

// 2. Task 2.1.7.3: Thẩm định lại bằng AI (User)
export { default as ReEvaluation } from './re-evaluation/ReEvaluation';
export type { ReEvaluationProps } from './re-evaluation/ReEvaluation';

// 3. Task 3.4: Huấn luyện AI & Giám sát MLOps thời gian thực (Admin)
export { default as AITraining } from './training/AITraining';
export type { AITrainingProps } from './training/AITraining';

// 4. Task 3.4.1: Tải dữ liệu & Quản lý tập dữ liệu (Admin)
export { default as DatasetManagement } from './training/DatasetManagement';
export type { DatasetManagementProps } from './training/DatasetManagement';

// 5. Task 3.4.2: Xem lịch sử phiên huấn luyện & Model Registry (Admin)
export { default as TrainingHistory } from './training/TrainingHistory';
export type { TrainingHistoryProps } from './training/TrainingHistory';

// 6. Task 3.5: Kết quả chẩn đoán & Thẩm định chuyên gia (Admin)
export { default as AIDiagnosisResults } from './results/AIDiagnosisResults';
export type { AIDiagnosisResultsProps } from './results/AIDiagnosisResults';

// Subcomponents & Charts
export { AccuracyChart, LossChart } from './training/TrainingCharts';
export { default as FileDetailDrawer } from './training/FileDetailDrawer';
export { default as UploadModal } from './training/UploadModal';
export { default as CreateTrainingModal } from './training/CreateTrainingModal';
export { default as RunDetailModal } from './training/RunDetailModal';
export { default as ExportDatasetModal } from './training/ExportDatasetModal';
export type { ExportDatasetModalProps } from './training/ExportDatasetModal';
export { default as VerifyFeedbackModal } from './training/VerifyFeedbackModal';
export type { VerifyFeedbackModalProps } from './training/VerifyFeedbackModal';
export { default as ConfidenceChart } from './results/ConfidenceChart';
export { default as ReviewDrawer } from './results/ReviewDrawer';
