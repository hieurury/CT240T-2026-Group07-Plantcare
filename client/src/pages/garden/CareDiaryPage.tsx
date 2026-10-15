import React, { useState } from 'react';
import { CareDiaryView, PlantDetailModal } from '../../components/garden';
import type { DiaryItem } from '../../types/garden';
import type { Plant } from '../../services/myGraden';

export const CareDiaryPage: React.FC = () => {
  const [modalPlant, setModalPlant] = useState<Plant | null>(null);

  const handleViewDiaryItemDetail = (item: DiaryItem) => {
    setModalPlant({
      id: Number(item.id.replace(/\D/g, '')) || 1,
      plantName: item.plantName,
      location: item.location,
      plantingDate: '15/06/2024',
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
