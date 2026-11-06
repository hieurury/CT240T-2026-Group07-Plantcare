import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GardenOverviewView,
  PlantDetailModal,
  AddPlantModal,
} from '../../components/garden';
import type { GardenPlantItem, CareTaskItem, GardenStats } from '../../types/garden';
import type { Plant } from '../../services/myGraden';
import {
  gardenApiService,
  type PlantDTO,
  type CareScheduleDTO,
} from '../../services/gardenService';
import { Loader2, Plus } from 'lucide-react';

export const MyGardenOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [realPlants, setRealPlants] = useState<PlantDTO[]>([]);
  const [realSchedules, setRealSchedules] = useState<CareScheduleDTO[]>([]);
  const [tasks, setTasks] = useState<CareTaskItem[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<GardenPlantItem | null>(null);

  // Modal thêm cây mới vào vườn
  const [isAddPlantOpen, setIsAddPlantOpen] = useState<boolean>(false);

  // Tải dữ liệu thực từ server
  const loadGardenData = useCallback(async (showFullLoader = true) => {
    try {
      if (showFullLoader) {
        setLoading(true);
      }
      const [plantsData, schedulesData] = await Promise.all([
        gardenApiService.getUserPlants(),
        gardenApiService.getCareSchedules(),
      ]);

      setRealPlants(plantsData);
      setRealSchedules(schedulesData);

      // Chuyển đổi CareSchedules thành danh sách Task cho hôm nay
      const plantMap = new Map<number, PlantDTO>(plantsData.map((p) => [p.id, p]));

      // Chỉ lấy task và lịch của các cây thuộc sở hữu của người dùng hiện tại
      const userSchedules = schedulesData.filter((s) => plantMap.has(s.plantId));

      const todayTasks: CareTaskItem[] = userSchedules.map((s) => {
        const p = plantMap.get(s.plantId)!;
        return {
          id: String(s.id),
          type: 'water',
          title: s.dosageNotes || 'Tưới nước định kỳ cho cây',
          plantName: p.plantName,
          time: s.reminderTime ? s.reminderTime.substring(0, 5) : '08:00',
          location: p.location || 'Trong nhà',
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
      setIsAddPlantOpen(true);
    };

    window.addEventListener('garden:open-add-plant', handleOpen);
    return () => {
      window.removeEventListener('garden:open-add-plant', handleOpen);
    };
  }, [loadGardenData]);

  // Đánh dấu hoàn thành task và ghi log vào server
  const handleToggleTask = async (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );

    const task = tasks.find((t) => t.id === taskId);
    if (task && !task.completed) {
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

  const handlePlantAdded = async (newPlant?: PlantDTO) => {
    if (newPlant) {
      setRealPlants((prev) => [newPlant, ...prev.filter((p) => p.id !== newPlant.id)]);
    }
    await loadGardenData(false);
  };

  // Chuyển đổi dữ liệu Plants từ server sang GardenPlantItem
  const uiPlants: GardenPlantItem[] = realPlants.map((plant) => {
    const isDiseased = plant.healthStatus === 'DISEASED';
    const isNeedCare = plant.healthStatus === 'MONITORING';
    const healthStatus = isDiseased ? 'infected' : isNeedCare ? 'attention' : 'healthy';
    const healthBadge = isDiseased
      ? 'Cần xử lý bệnh'
      : isNeedCare
      ? 'Cần chú ý'
      : 'Khoẻ mạnh';
    const healthPercent = isDiseased ? 45 : isNeedCare ? 75 : 95;

    return {
      id: String(plant.id),
      name: plant.plantName,
      scientificName: plant.notes ? plant.notes.split('.')[0] : 'Cây cảnh nội thất',
      category: 'indoor',
      categoryLabel: 'Trong nhà',
      location: plant.location || 'Trong nhà',
      imageUrl:
        plant.imageUrl ||
        'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
      healthStatus,
      healthPercent,
      healthBadgeLabel: healthBadge,
      growthScore: isDiseased ? 50 : isNeedCare ? 75 : 90,
      nextActionType: 'water',
      nextActionLabel: 'Chu kỳ nước khoa học',
      age: plant.plantingDate ? `Trồng ngày ${plant.plantingDate}` : 'Đang phát triển',
      leafCount: '8 - 12 lá',
      soilMoisture: '65% Đạt chuẩn',
      leafStatus: isDiseased ? 'Có đốm lá hoặc dấu hiệu bệnh' : 'Xanh tươi, phát triển tốt',
    };
  });

  // Lọc lịch chăm sóc của các cây thực sự thuộc sở hữu của người dùng này
  const userActiveSchedulesCount = realSchedules.filter(
    (s) => s.isActive && realPlants.some((p) => p.id === s.plantId)
  ).length;

  const healthyCount = realPlants.filter(
    (p) => p.healthStatus === 'HEALTHY' || !p.healthStatus
  ).length;
  const attentionCount = realPlants.filter((p) => p.healthStatus === 'MONITORING').length;
  const infectedCount = realPlants.filter((p) => p.healthStatus === 'DISEASED').length;

  // Thống kê thực tế từ dữ liệu
  const calculatedStats: GardenStats = {
    totalPlants: realPlants.length,
    totalSubtypesLabel: `${realPlants.length} cây trong vườn`,
    healthyCount: healthyCount,
    healthyRateLabel:
      realPlants.length > 0
        ? `${Math.round((healthyCount / realPlants.length) * 100)}% Khỏe mạnh`
        : 'Chưa có cây',
    attentionCount: attentionCount + userActiveSchedulesCount,
    attentionNote:
      userActiveSchedulesCount > 0
        ? `${userActiveSchedulesCount} lịch chu kỳ đang hoạt động`
        : 'Chưa có lịch chăm sóc nào',
    infectedCount: infectedCount,
    infectedNote:
      infectedCount > 0 ? `${infectedCount} cây cần theo dõi` : 'Không phát hiện mầm bệnh',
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
          onClick={() => setIsAddPlantOpen(true)}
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
        onToggleTask={handleToggleTask}
        onSelectPlant={setSelectedPlant}
      />

      <PlantDetailModal
        plant={modalPlant}
        onClose={() => setSelectedPlant(null)}
        onUpdateDiary={() => {
          // Sang tab "Đánh giá sức khỏe" với cây này được chọn sẵn để thêm ghi chú nhật ký
          const plantId = selectedPlant?.id;
          setSelectedPlant(null);
          if (plantId) {
            navigate(`/my-garden?tab=health-assessment&plantId=${plantId}&action=add-note`);
          }
        }}
      />

      {/* Modal Thêm Cây Mới Vào Vườn */}
      <AddPlantModal
        isOpen={isAddPlantOpen}
        onClose={() => setIsAddPlantOpen(false)}
        onPlantAdded={handlePlantAdded}
      />
    </div>
  );
};

export default MyGardenOverviewPage;
