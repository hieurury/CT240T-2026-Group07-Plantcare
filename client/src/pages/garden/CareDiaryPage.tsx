import React, { useState } from 'react';
import { CareDiaryView, PlantDetailModal } from '../../components/garden';
import type { PlantDetailModalPlant } from '../../components/garden/common/PlantDetailModal';
import type { DiaryItem } from '../../types/garden';

export const CareDiaryPage: React.FC = () => {
  const [modalPlant, setModalPlant] = useState<PlantDetailModalPlant | null>(null);

  const handleViewDiaryItemDetail = (item: DiaryItem) => {
    setModalPlant({
      id: item.plantId ?? 0,
      plantName: item.plantName,
      location: item.location,
      plantingDate: item.plantingDate,
      healthStatus: item.healthStatus,
      wateringIntervalLabel: item.wateringIntervalLabel,
      notes: `${item.typeLabel} lúc ${item.time}. ${item.description}`,
      imageUrl: item.thumbnailUrl,
    });
  };

  return (
    <>
      <CareDiaryView onViewItemDetail={handleViewDiaryItemDetail} />
      <PlantDetailModal plant={modalPlant} onClose={() => setModalPlant(null)} />
    </>
  );
};

export default CareDiaryPage;
