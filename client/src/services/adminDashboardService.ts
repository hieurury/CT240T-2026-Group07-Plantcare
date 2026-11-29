import { apiClient } from './apiClient';

export interface DashboardStats {
  totalPlants: number;
  totalPlantTypes: number;
  totalUsers: number;
  activeUsers: number;
  totalDiagnoses: number;
  totalTrainingFiles: number;
  pendingFeedbackCount: number;
  totalDiseases: number;
  aiAccuracyRate: number;
  userSatisfactionRate: number;
  plantTypeDistribution: Array<{
    typeId: number;
    typeName: string;
    plantCount: number;
  }>;
  diagnosisTrends7Days: Array<{
    date: string;
    fullDate: string;
    count: number;
  }>;
  topDiseases: Array<{
    diseaseName: string;
    count: number;
  }>;
  recentActivities: Array<{
    id: number;
    plantName: string;
    diseaseName: string;
    confidence: string;
    createdAt: string;
    userEmail: string;
  }>;
}

export const adminDashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const res = await apiClient.get<DashboardStats>('/admin/dashboard/stats');
    return res.data;
  },
};
