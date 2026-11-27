import React from 'react';
import type { GardenPlantItem, CareTaskItem, GardenStats, AiDiagnosisAlert, GardenEnvironment, PlantAssistantTip } from '../../../types/garden';
import GardenSummaryStats from './GardenSummaryStats';
import TodayCareTasks from './TodayCareTasks';
import GardenPlantGrid from './GardenPlantGrid';
import AiDiagnosisAlertWidget from './AiDiagnosisAlertWidget';
import SelectedPlantWidget, { type WaterNowResult } from './SelectedPlantWidget';
import GardenEnvironmentWidget from './GardenEnvironmentWidget';
import PlantAssistantTipWidget from './PlantAssistantTipWidget';

interface GardenOverviewViewProps {
  stats: GardenStats;
  tasks: CareTaskItem[];
  plants: GardenPlantItem[];
  selectedPlant?: GardenPlantItem | null;
  aiAlert?: AiDiagnosisAlert | null;
  environment?: GardenEnvironment | null;
  assistantTip?: PlantAssistantTip | null;
  onToggleTask: (taskId: string) => void;
  onSelectPlant: (plant: GardenPlantItem) => void;
  onOpenTreatment?: (plant: GardenPlantItem) => void;
  onWaterNow?: (plant: GardenPlantItem) => Promise<WaterNowResult>;
}

export const GardenOverviewView: React.FC<GardenOverviewViewProps> = ({
  stats,
  tasks,
  plants,
  selectedPlant,
  aiAlert,
  environment,
  assistantTip,
  onToggleTask,
  onSelectPlant,
  onOpenTreatment,
  onWaterNow,
}) => {
  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <GardenSummaryStats stats={stats} />

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (~65%) */}
        <div className="lg:col-span-8 space-y-6">
          <TodayCareTasks tasks={tasks} onToggleTask={onToggleTask} />
          <GardenPlantGrid
            plants={plants}
            onSelectPlant={onSelectPlant}
            onOpenTreatment={onOpenTreatment}
          />
        </div>

        {/* Right Column (~35%) */}
        <div className="lg:col-span-4 space-y-6">
          {aiAlert && <AiDiagnosisAlertWidget alert={aiAlert} />}
          <SelectedPlantWidget
            plant={selectedPlant || plants[0]}
            onOpenDetail={onSelectPlant}
            onWaterNow={onWaterNow}
          />
          {environment && <GardenEnvironmentWidget environment={environment} />}
          {assistantTip && <PlantAssistantTipWidget tip={assistantTip} />}
        </div>
      </div>
    </div>
  );
};

export default GardenOverviewView;
