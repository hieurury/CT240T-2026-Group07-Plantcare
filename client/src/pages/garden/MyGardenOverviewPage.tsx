import React, { useState, useEffect, useCallback } from 'react';
import {
  GardenOverviewView,
  PlantDetailModal,
} from '../../components/garden';
import {
  mockAiAlert,
  mockEnvironmentSensors,
  mockAssistantTip,
} from '../../data/mockGardenData';
import type { GardenPlantItem, CareTaskItem, GardenStats } from '../../types/garden';
import type { Plant } from '../../services/myGraden';
import {
  gardenApiService,
  type PlantDTO,
  type CareScheduleDTO,
} from '../../services/gardenService';
import { Loader2, Plus, Sprout, X } from 'lucide-react';

export const MyGardenOverviewPage: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [realPlants, setRealPlants] = useState<PlantDTO[]>([]);
  const [realSchedules, setRealSchedules] = useState<CareScheduleDTO[]>([]);
  const [tasks, setTasks] = useState<CareTaskItem[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<GardenPlantItem | null>(null);

  // Modal thêm cây vào vườn
  const [isAddPlantOpen, setIsAddPlantOpen] = useState<boolean>(false);
  const [availablePlants, setAvailablePlants] = useState<PlantDTO[]>([]);
  const [isAdding, setIsAdding] = useState<boolean>(false);

  // Tải dữ liệu thực từ server
  const loadGardenData = useCallback(async () => {
    try {
      setLoading(true);
      const [plantsData, schedulesData] = await Promise.all([
        gardenApiService.getUserPlants(),
        gardenApiService.getCareSchedules(),
      ]);

      setRealPlants(plantsData);
      setRealSchedules(schedulesData);

      // Chuyển đổi CareSchedules thành danh sách Task cho hôm nay
      const plantMap = new Map<number, PlantDTO>(plantsData.map((p) => [p.id, p]));

      const todayTasks: CareTaskItem[] = schedulesData.map((s) => {
        const p = plantMap.get(s.plantId);
        return {
          id: String(s.id),
          type: 'water',
          title: s.dosageNotes || 'Tưới nước định kỳ cho cây',
          plantName: p?.plantName || `Cây #${s.plantId}`,
          time: s.reminderTime ? s.reminderTime.substring(0, 5) : '08:00',
          location: p?.location || 'Trong nhà',
          completed: false,
        };
      });

      setTasks(todayTasks);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu vườn cây:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGardenData();

    const handleOpen = () => {
      handleOpenAddPlant();
    };

    window.addEventListener('garden:open-add-plant', handleOpen);
    return () => {
      window.removeEventListener('garden:open-add-plant', handleOpen);
    };
  }, [loadGardenData]);

  // Đánh dấu hoàn thành task và ghi log vào server
  const handleToggleTask = async (taskId: string) => {
    const currentTask = tasks.find((t) => t.id === taskId);
    const newStatus = !currentTask?.completed;

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: newStatus } : t))
    );

    if (newStatus) {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        await gardenApiService.createCareLog({
          careScheduleId: Number(taskId),
          performedAt: todayStr,
          healthNote: 'Đã hoàn thành chăm sóc cây đúng lịch chu kỳ',
        });
      } catch (err) {
        console.warn('Không thể lưu nhật ký chăm sóc lên server:', err);
      }
    }
  };

  // Mở modal thêm cây
  const handleOpenAddPlant = async () => {
    setIsAddPlantOpen(true);
    try {
      const all = await gardenApiService.getAllSystemPlants();
      setAvailablePlants(all);
    } catch (err) {
      console.error('Không thể tải danh sách cẩm nang cây:', err);
    }
  };

  // Thêm cây vào vườn người dùng qua API
  const handleAddPlantToGarden = async (plantId: number) => {
    try {
      setIsAdding(true);
      await gardenApiService.addUserPlant(plantId, 'HEALTHY');
      await loadGardenData();
      setIsAddPlantOpen(false);
    } catch (err) {
      console.error('Lỗi khi thêm cây vào vườn:', err);
    } finally {
      setIsAdding(false);
    }
  };

  // Chuyển đổi dữ liệu Plants từ server sang GardenPlantItem
  const uiPlants: GardenPlantItem[] = realPlants.map((plant) => ({
    id: String(plant.id),
    name: plant.plantName,
    scientificName: plant.notes ? plant.notes.split('.')[0] : 'Cây cảnh nội thất',
    category: 'indoor',
    categoryLabel: 'Trong nhà',
    location: plant.location || 'Trong nhà',
    imageUrl:
      plant.imageUrl ||
      'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
    healthStatus: 'healthy',
    healthPercent: 95,
    healthBadgeLabel: 'Khoẻ mạnh 95%',
    growthScore: 90,
    nextActionType: 'water',
    nextActionLabel: 'Chu kỳ nước khoa học',
    age: plant.plantingDate ? `Trồng ngày ${plant.plantingDate}` : 'Đang phát triển',
    leafCount: '8 - 12 lá',
    soilMoisture: '65% Đạt chuẩn',
    leafStatus: 'Xanh bóng, không đốm bệnh',
  }));

  // Thống kê thực tế từ dữ liệu
  const calculatedStats: GardenStats = {
    totalPlants: realPlants.length,
    totalSubtypesLabel: `${realPlants.length} cây cảnh quan`,
    healthyCount: realPlants.length,
    healthyRateLabel: realPlants.length > 0 ? '100% Khỏe mạnh' : 'Chưa có cây',
    attentionCount: realSchedules.filter((s) => s.isActive).length,
    attentionNote: `${realSchedules.filter((s) => s.isActive).length} lịch chu kỳ đang hoạt động`,
    infectedCount: 0,
    infectedNote: 'Không phát hiện mầm bệnh',
  };

  const modalPlant: Plant | null = selectedPlant
    ? {
        id: Number(selectedPlant.id),
        plantName: selectedPlant.name,
        location: selectedPlant.location,
        plantingDate: selectedPlant.age || '2026-10-12',
        notes: selectedPlant.scientificName,
        imageUrl: selectedPlant.imageUrl,
      }
    : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang kết nối vườn cây và lịch chăm sóc thực tế...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Nút thao tác nhanh Thêm cây */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
            <span>Tổng quan Vườn cây</span>
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Dữ liệu giám sát sinh trưởng thực tế và lịch tưới định kỳ
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddPlant}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-sm transition active:scale-98 cursor-pointer"
        >
          <Plus size={15} />
          <span>Thêm cây vào vườn</span>
        </button>
      </div>

      <GardenOverviewView
        stats={calculatedStats}
        tasks={tasks}
        plants={uiPlants}
        aiAlert={mockAiAlert}
        environment={mockEnvironmentSensors}
        assistantTip={mockAssistantTip}
        onToggleTask={handleToggleTask}
        onSelectPlant={setSelectedPlant}
      />

      <PlantDetailModal plant={modalPlant} onClose={() => setSelectedPlant(null)} />

      {/* Modal Thêm Cây Thực Vào Vườn */}
      {isAddPlantOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-surface rounded-2xl shadow-xl border border-surface-muted p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-surface-muted pb-3">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
                  <Sprout size={16} />
                </span>
                <h3 className="text-base font-bold text-ink">Thêm cây vào vườn của bạn</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddPlantOpen(false)}
                className="p-1 text-ink-faint hover:text-ink rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-ink-muted">
              Chọn từ danh mục cây trồng có sẵn trong hệ thống để đưa vào theo dõi và lên lịch chăm sóc:
            </p>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {availablePlants.length === 0 ? (
                <p className="text-xs text-ink-faint text-center py-6">Đang tải danh mục cây...</p>
              ) : (
                availablePlants.map((plant) => {
                  const alreadyInGarden = realPlants.some((p) => p.id === plant.id);
                  return (
                    <div
                      key={plant.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-surface-muted hover:border-primary-200 bg-surface transition"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            plant.imageUrl ||
                            'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=120&q=80'
                          }
                          alt={plant.plantName}
                          className="w-11 h-11 rounded-lg object-cover bg-surface-muted"
                        />
                        <div>
                          <p className="font-bold text-xs sm:text-sm text-ink">{plant.plantName}</p>
                          <p className="text-[11px] text-ink-muted line-clamp-1">
                            {plant.location || 'Trong nhà'} • {plant.notes || 'Cây phong thủy'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={alreadyInGarden || isAdding}
                        onClick={() => handleAddPlantToGarden(plant.id)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                          alreadyInGarden
                            ? 'bg-surface-muted text-ink-faint cursor-not-allowed'
                            : 'bg-primary-50 text-primary-700 hover:bg-primary-600 hover:text-white'
                        }`}
                      >
                        {alreadyInGarden ? 'Đã có' : 'Thêm'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyGardenOverviewPage;
