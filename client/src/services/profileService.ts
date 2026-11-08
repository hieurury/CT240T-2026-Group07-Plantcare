import { apiClient, API_BASE_URL } from './apiClient';
import type { User } from '../types/auth';
import { gardenApiService, type PlantDTO } from './gardenService';

export interface ProfileStats {
  plants: number;
  careLogs: number;
  diagnoses: number;
  streak: number;
}

export const imageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_BASE_URL.replace(/\/$/, '')}${url}`;
  return url;
};

export const profileService = {
  getMe: async () => (await apiClient.get<User>('/users/me')).data,
  update: async (data: Pick<User, 'fullName' | 'phone'>) => {
    const form = new FormData();
    form.append('fullName', data.fullName);
    form.append('phone', data.phone ?? '');
    return (await apiClient.put<User>('/users/me/update', form)).data;
  },
  uploadAvatar: async (image: File) => {
    const form = new FormData();
    form.append('image', image);
    return (await apiClient.post<User>('/users/me/avatar', form)).data;
  },
  getStats: async (): Promise<ProfileStats> => {
    const [plantsResponse, history] = await Promise.all([
      apiClient.get<PlantDTO[]>('/user-plants/my-plants'),
      gardenApiService.getDiagnosisHistory(0, 1),
    ]);
    const plants = plantsResponse.data.filter(plant => !plant.isDeleted);
    const schedules = (await Promise.all(plants.map(plant => gardenApiService.getCareSchedules(plant.id)))).flat();
    const logs = (await Promise.all(schedules.map(schedule => gardenApiService.getCareLogsBySchedule(schedule.id)))).flat();
    const uniqueLogs = [...new Map(logs.map(log => [log.id, log])).values()];
    const days = new Set(uniqueLogs.map(log => log.performedAt?.slice(0, 10)));
    const cursor = new Date();
    const dayKey = () => `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    if (!days.has(dayKey())) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (days.has(dayKey())) { streak++; cursor.setDate(cursor.getDate() - 1); }
    return { plants: plants.length, careLogs: uniqueLogs.length, diagnoses: history.totalElements, streak };
  },
};
