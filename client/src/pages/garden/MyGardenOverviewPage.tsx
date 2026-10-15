import React, { useState } from 'react';
import {
  GardenOverviewView,
  PlantDetailModal,
} from '../../components/garden';
import {
  mockGardenStats,
  mockTodayTasks,
  mockGardenPlants,
  mockAiAlert,
  mockEnvironmentSensors,
  mockAssistantTip,
} from '../../data/mockGardenData';
import type { GardenPlantItem, CareTaskItem } from '../../types/garden';
import type { Plant } from '../../services/myGraden';

export const MyGardenOverviewPage: React.FC = () => {
  const [tasks, setTasks] = useState<CareTaskItem[]>(mockTodayTasks);
  const [plants] = useState<GardenPlantItem[]>(mockGardenPlants);
  const [selectedPlant, setSelectedPlant] = useState<GardenPlantItem | null>(null);

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const modalPlant: Plant | null = selectedPlant
    ? {
        id: Number(selectedPlant.id.replace(/\D/g, '')) || 1,
        plantName: selectedPlant.name,
        location: selectedPlant.location,
        plantingDate: selectedPlant.age ? `Đã trồng ${selectedPlant.age}` : '15/06/2024',
        notes: selectedPlant.diseaseName
          ? `Ghi chú: ${selectedPlant.diseaseName} - Cần can thiệp phác đồ điều trị nấm sớm.`
          : `Ghi chú: ${selectedPlant.scientificName} - Tình trạng: ${selectedPlant.healthBadgeLabel}`,
        imageUrl: selectedPlant.imageUrl,
      }
    : null;

  return (
    <>
      <GardenOverviewView
        stats={mockGardenStats}
        tasks={tasks}
        plants={plants}
        aiAlert={mockAiAlert}
        environment={mockEnvironmentSensors}
        assistantTip={mockAssistantTip}
        onToggleTask={handleToggleTask}
        onSelectPlant={setSelectedPlant}
      />
      <PlantDetailModal plant={modalPlant} onClose={() => setSelectedPlant(null)} />
    </>
  );
};

export default MyGardenOverviewPage;
