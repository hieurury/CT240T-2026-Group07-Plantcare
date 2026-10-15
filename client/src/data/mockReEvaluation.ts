import type { ReEvaluationRecord } from '../types/re-evaluation';
import { mockDiagnoses } from './mockDiagnoses';

export const mockReEvaluationData: ReEvaluationRecord = {
  id: 're-eval-2026-1011',
  plantId: 22,
  plantName: 'Cà chua bi F1 - Vườn ban công',
  plantTypeName: 'Cà chua (Lycopersicon esculentum)',
  initialDiagnosis: mockDiagnoses[0], // #CD-10492: Late blight (Mốc sương)
  reEvaluatedAt: '11/10/2026 14:30 (Sau 11 ngày điều trị)',
  newImageUrl: 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=600&q=80',
  lesionAreaReductionPct: 88,
  previousSeverity: 'CRITICAL (Tổn thương 35% diện tích lá)',
  currentSeverity: 'LOW (Vết sẹo cũ đã khô, đọt non xanh mướt)',
  detectedStatus: 'CLEAR_OF_PATHOGEN',
  confidenceScore: 94.6,
  careLogCorrelation: {
    wateringDaysCount: 5,
    targetWateringDays: 5,
    organicSpraysCount: 4,
    sunlightCompliance: true,
    complianceScore: 96,
  },
  overallHealthScore: 92,
  recoveryVerdict: 'EXCELLENT_RECOVERY',
  aiConclusion: 'Vết bệnh mốc sương đã được khống chế 100%. Bào tử nấm không còn dấu hiệu phát tán sang chồi non mới. Vết sẹo cũ đã hóa sừng và khô ráo. Độ tuân thủ phác đồ đạt 96%.',
  recommendedAction: 'Chuyển trạng thái cây từ "Nhiễm bệnh" (DISEASED) sang "Khỏe mạnh" (HEALTHY). Dừng phun dung dịch baking soda, chuyển sang bổ sung phân hữu cơ vi sinh bón gốc định kỳ 10 ngày/lần.',
  recommendedPlantStatus: 'HEALTHY',
};
