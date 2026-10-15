import React from 'react';
import type { GardenPlantItem, CareTaskItem, GardenStats, AiDiagnosisAlert, GardenEnvironment, PlantAssistantTip } from '../../../types/garden';
import GardenSummaryStats from './GardenSummaryStats';
import TodayCareTasks from './TodayCareTasks';
import GardenPlantGrid from './GardenPlantGrid';
import AiDiagnosisAlertWidget from './AiDiagnosisAlertWidget';
import SelectedPlantWidget from './SelectedPlantWidget';
import GardenEnvironmentWidget from './GardenEnvironmentWidget';
import PlantAssistantTipWidget from './PlantAssistantTipWidget';

interface GardenOverviewViewProps {
  stats: GardenStats;
  tasks: CareTaskItem[];
  plants: GardenPlantItem[];
  aiAlert: AiDiagnosisAlert;
  environment: GardenEnvironment;
  assistantTip: PlantAssistantTip;
  onToggleTask: (taskId: string) => void;
  onSelectPlant: (plant: GardenPlantItem) => void;
}

export const GardenOverviewView: React.FC<GardenOverviewViewProps> = ({
  stats,
  tasks,
  plants,
  aiAlert,
  environment,
  assistantTip,
  onToggleTask,
  onSelectPlant,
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
          />
        </div>

        {/* Right Column (~35%) */}
        <div className="lg:col-span-4 space-y-6">
          <AiDiagnosisAlertWidget alert={aiAlert} />
          <SelectedPlantWidget
            plant={plants[0]}
            onOpenDetail={onSelectPlant}
          />
          <GardenEnvironmentWidget environment={environment} />
          <PlantAssistantTipWidget tip={assistantTip} />
        </div>
      </div>
    </div>
  );
};

export default GardenOverviewView;
