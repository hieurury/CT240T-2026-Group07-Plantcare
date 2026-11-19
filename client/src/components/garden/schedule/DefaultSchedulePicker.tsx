import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CircleHelp,
  Droplets,
  FlaskConical,
  Layers,
  Loader2,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import type {
  AIDiagnosisHistoryItemDTO,
  PlantDTO,
  PlantTypeDTO,
} from '../../../services/gardenService';
import {
  buildDiseasePresets,
  buildPlantTypePresets,
  getRecommendedPresetsForPlant,
  PLANT_GROUP_PRESETS,
  type CareActionCategory,
  type DefaultSchedulePresetGroup,
  type DefaultScheduleTemplate,
  type DiseaseReferenceItem,
} from './defaultSchedulePresets';

type PresetTab = 'plant' | 'group' | 'disease';

export interface DefaultSchedulePickerProps {
  plant?: PlantDTO;
  plantTypes: PlantTypeDTO[];
  diseases: DiseaseReferenceItem[];
  latestDiagnosis?: AIDiagnosisHistoryItemDTO | null;
  loadingPresets?: boolean;
  selectedTemplateIds: string[];
  onToggleTemplate: (template: DefaultScheduleTemplate) => void;
  onTogglePresetGroup: (templates: DefaultScheduleTemplate[]) => void;
  onResetSelection: () => void;
}

interface HelpHintProps {
  id: string;
  label: string;
  content: string;
  isOpen: boolean;
  onToggle: (id: string) => void;
  align?: 'left' | 'right';
}

const HelpHint: React.FC<HelpHintProps> = ({
  id,
  label,
  content,
  isOpen,
  onToggle,
  align = 'right',
}) => (
  <span className="relative inline-flex items-center group/hint">
    <button
      type="button"
      aria-label={label}
      aria-expanded={isOpen}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(id);
      }}
      className="inline-flex size-5 items-center justify-center rounded text-ink-faint hover:text-primary-700 focus-visible:text-primary-700 focus-visible:shadow-focus outline-none transition cursor-pointer"
    >
      <CircleHelp size={14} />
    </button>
    <span
      role="tooltip"
      className={`pointer-events-none absolute bottom-full ${
        align === 'left' ? 'left-0' : 'right-0'
      } mb-2 z-30 w-60 rounded-md bg-ink px-3 py-2 text-[11px] font-normal leading-relaxed text-white shadow-lg transition duration-150 ${
        isOpen
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-1 group-hover/hint:opacity-100 group-hover/hint:translate-y-0 group-focus-within/hint:opacity-100 group-focus-within/hint:translate-y-0'
      }`}
    >
      {content}
    </span>
  </span>
);

const renderActionIcon = (actionType: CareActionCategory, selected: boolean) => {
  const colorClass = selected ? 'text-white' : 'text-primary-600';
  switch (actionType) {
    case 'water':
      return <Droplets size={15} className={colorClass} />;
    case 'fertilizer':
      return <FlaskConical size={15} className={selected ? 'text-white' : 'text-warning'} />;
    case 'prune':
      return <Scissors size={15} className={selected ? 'text-white' : 'text-primary-700'} />;
    default:
      return <ShieldCheck size={15} className={colorClass} />;
  }
};

export const DefaultSchedulePicker: React.FC<DefaultSchedulePickerProps> = ({
  plant,
  plantTypes,
  diseases,
  latestDiagnosis,
  loadingPresets = false,
  selectedTemplateIds,
  onToggleTemplate,
  onTogglePresetGroup,
  onResetSelection,
}) => {
  const plantTypePresets = useMemo(() => buildPlantTypePresets(plantTypes), [plantTypes]);
  const diseasePresets = useMemo(() => buildDiseasePresets(diseases), [diseases]);

  const recommendation = useMemo(
    () =>
      getRecommendedPresetsForPlant(
        plant,
        plantTypes,
        plantTypePresets,
        diseasePresets,
        latestDiagnosis
      ),
    [plant, plantTypes, plantTypePresets, diseasePresets, latestDiagnosis]
  );

  const [activeTab, setActiveTab] = useState<PresetTab>(recommendation.suggestedTab);
  const [selectedPlantPresetId, setSelectedPlantPresetId] = useState<string>(
    recommendation.matchedPlantTypePresetId ?? plantTypePresets[0]?.id ?? ''
  );
  const [selectedGroupPresetId, setSelectedGroupPresetId] = useState<string>(
    recommendation.matchedGroupPresetId
  );
  const [selectedDiseasePresetId, setSelectedDiseasePresetId] = useState<string>(
    recommendation.matchedDiseasePresetId ?? diseasePresets[0]?.id ?? ''
  );
  const [openHintId, setOpenHintId] = useState<string | null>(null);

  const toggleHint = (id: string) => {
    setOpenHintId((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
    setOpenHintId(null);
    setActiveTab(recommendation.suggestedTab);
    if (recommendation.matchedPlantTypePresetId) {
      setSelectedPlantPresetId(recommendation.matchedPlantTypePresetId);
    }
    setSelectedGroupPresetId(recommendation.matchedGroupPresetId);
    if (recommendation.matchedDiseasePresetId) {
      setSelectedDiseasePresetId(recommendation.matchedDiseasePresetId);
    } else if (recommendation.matchedCropCode) {
      const firstCropDisease = diseasePresets.find((d) =>
        d.affectedCropCodes?.includes(recommendation.matchedCropCode!)
      );
      if (firstCropDisease) {
        setSelectedDiseasePresetId(firstCropDisease.id);
      } else if (diseasePresets[0]) {
        setSelectedDiseasePresetId(diseasePresets[0].id);
      }
    } else if (!selectedDiseasePresetId && diseasePresets[0]) {
      setSelectedDiseasePresetId(diseasePresets[0].id);
    }
  }, [
    plant?.id,
    recommendation.suggestedTab,
    recommendation.matchedPlantTypePresetId,
    recommendation.matchedGroupPresetId,
    recommendation.matchedDiseasePresetId,
    recommendation.matchedCropCode,
    diseasePresets,
  ]);

  const activePreset: DefaultSchedulePresetGroup | undefined = useMemo(() => {
    if (activeTab === 'plant') {
      return (
        plantTypePresets.find((p) => p.id === selectedPlantPresetId) ?? plantTypePresets[0]
      );
    }
    if (activeTab === 'group') {
      return (
        PLANT_GROUP_PRESETS.find((g) => g.id === selectedGroupPresetId) ?? PLANT_GROUP_PRESETS[0]
      );
    }
    return diseasePresets.find((d) => d.id === selectedDiseasePresetId) ?? diseasePresets[0];
  }, [
    activeTab,
    plantTypePresets,
    selectedPlantPresetId,
    selectedGroupPresetId,
    diseasePresets,
    selectedDiseasePresetId,
  ]);

  const sortedDiseaseGroups = useMemo(() => {
    const matchedCrop = recommendation.matchedCropCode;
    const cropSpecific = matchedCrop
      ? diseasePresets.filter((d) => d.affectedCropCodes?.includes(matchedCrop))
      : [];
    const pathogenProtocols = diseasePresets.filter((d) => d.id.startsWith('pathogen-'));
    const otherDiseases = diseasePresets.filter(
      (d) =>
        !d.id.startsWith('pathogen-') &&
        !(matchedCrop && d.affectedCropCodes?.includes(matchedCrop))
    );
    return { cropSpecific, pathogenProtocols, otherDiseases };
  }, [diseasePresets, recommendation.matchedCropCode]);

  const isEntireActiveGroupSelected = Boolean(
    activePreset &&
      activePreset.schedules.length > 0 &&
      activePreset.schedules.every((tpl) => selectedTemplateIds.includes(tpl.id))
  );

  return (
    <section
      aria-label="Lịch mẫu mặc định"
      className="rounded-lg bg-surface-muted p-3.5 space-y-3"
    >
      {/* Header gọn: Tiêu đề + ? và nút Chọn cả bộ / Bỏ chọn bộ để cấu hình đồng thời */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h4 className="text-xs font-semibold text-ink">Lịch mẫu mặc định</h4>
          <HelpHint
            id="picker-overview"
            label="Hướng dẫn chọn nhiều lịch mẫu"
            content="Bấm vào từng thẻ để chọn nhiều mẫu cùng lúc. Khi đổi sang tab hoặc bộ lịch khác, danh sách chọn sẽ tự làm mới để không bị cộng dồn."
            isOpen={openHintId === 'picker-overview'}
            onToggle={toggleHint}
            align="left"
          />
        </div>

        {activePreset && activePreset.schedules.length > 0 && (
          <button
            type="button"
            onClick={() => onTogglePresetGroup(activePreset.schedules)}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold shadow-xs transition cursor-pointer ${
              isEntireActiveGroupSelected
                ? 'bg-primary-100 text-primary-800 hover:bg-primary-200/70'
                : 'bg-surface text-primary-700 hover:bg-primary-50'
            }`}
          >
            {isEntireActiveGroupSelected ? (
              <>
                <Check size={12} strokeWidth={2.5} />
                <span>Bỏ chọn bộ này</span>
              </>
            ) : (
              <span>Chọn cả bộ ({activePreset.schedules.length} lịch)</span>
            )}
          </button>
        )}
      </div>

      {/* 3 Tab chọn chiều dữ liệu */}
      <div className="grid grid-cols-3 gap-1 rounded-md bg-surface p-1 shadow-xs">
        <button
          type="button"
          onClick={() => {
            setOpenHintId(null);
            if (activeTab !== 'plant') {
              setActiveTab('plant');
              onResetSelection();
            }
          }}
          className={`flex items-center justify-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
            activeTab === 'plant'
              ? 'bg-primary-100 text-primary-800 font-semibold'
              : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
          }`}
        >
          <Sprout size={13} />
          <span>Theo loài</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setOpenHintId(null);
            if (activeTab !== 'group') {
              setActiveTab('group');
              onResetSelection();
            }
          }}
          className={`flex items-center justify-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
            activeTab === 'group'
              ? 'bg-primary-100 text-primary-800 font-semibold'
              : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
          }`}
        >
          <Layers size={13} />
          <span>Theo nhóm</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setOpenHintId(null);
            if (activeTab !== 'disease') {
              setActiveTab('disease');
              onResetSelection();
            }
          }}
          className={`flex items-center justify-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
            activeTab === 'disease'
              ? 'bg-primary-100 text-primary-800 font-semibold'
              : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
          }`}
        >
          <ShieldAlert size={13} />
          <span>Theo bệnh</span>
        </button>
      </div>

      {loadingPresets ? (
        <div className="flex items-center justify-center gap-2 py-4 text-xs text-ink-muted">
          <Loader2 size={14} className="animate-spin text-primary-600" />
          <span>Đang tải danh mục mẫu...</span>
        </div>
      ) : (
        <>
          {/* Dropdown chọn bộ + dấu ? xem thông tin mô tả bộ đang chọn */}
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              {activeTab === 'plant' && (
                <select
                  aria-label="Chọn loài cây mặc định"
                  value={activePreset?.id ?? ''}
                  onChange={(e) => {
                    setSelectedPlantPresetId(e.target.value);
                    setOpenHintId(null);
                    onResetSelection();
                  }}
                  className="w-full rounded-md bg-surface px-3 py-2 text-xs font-medium text-ink shadow-xs outline-none focus:shadow-focus"
                >
                  {plantTypePresets.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.name}
                      {pt.id === recommendation.matchedPlantTypePresetId ? ' (Gợi ý)' : ''}
                    </option>
                  ))}
                </select>
              )}

              {activeTab === 'group' && (
                <select
                  aria-label="Chọn nhóm cây mặc định"
                  value={activePreset?.id ?? ''}
                  onChange={(e) => {
                    setSelectedGroupPresetId(e.target.value);
                    setOpenHintId(null);
                    onResetSelection();
                  }}
                  className="w-full rounded-md bg-surface px-3 py-2 text-xs font-medium text-ink shadow-xs outline-none focus:shadow-focus"
                >
                  {PLANT_GROUP_PRESETS.map((grp) => (
                    <option key={grp.id} value={grp.id}>
                      {grp.name}
                      {grp.id === recommendation.matchedGroupPresetId ? ' (Gợi ý)' : ''}
                    </option>
                  ))}
                </select>
              )}

              {activeTab === 'disease' && (
                <select
                  aria-label="Chọn bệnh lý hoặc nhóm tác nhân"
                  value={activePreset?.id ?? ''}
                  onChange={(e) => {
                    setSelectedDiseasePresetId(e.target.value);
                    setOpenHintId(null);
                    onResetSelection();
                  }}
                  className="w-full rounded-md bg-surface px-3 py-2 text-xs font-medium text-ink shadow-xs outline-none focus:shadow-focus"
                >
                  {sortedDiseaseGroups.cropSpecific.length > 0 && (
                    <optgroup label="Bệnh thường gặp ở cây này">
                      {sortedDiseaseGroups.cropSpecific.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                          {d.id === recommendation.matchedDiseasePresetId ? ' (Chẩn đoán gần nhất)' : ''}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Phác đồ theo nhóm tác nhân">
                    {sortedDiseaseGroups.pathogenProtocols.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                  {sortedDiseaseGroups.otherDiseases.length > 0 && (
                    <optgroup label="Bệnh cụ thể khác">
                      {sortedDiseaseGroups.otherDiseases.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              )}
            </div>

            {activePreset && (
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface shadow-xs">
                <HelpHint
                  id={`preset-info-${activePreset.id}`}
                  label="Xem mô tả bộ lịch"
                  content={activePreset.subtitle}
                  isOpen={openHintId === `preset-info-${activePreset.id}`}
                  onToggle={toggleHint}
                />
              </div>
            )}
          </div>

          {/* Danh sách thẻ mẫu gọn 2 cột: cho phép tick chọn nhiều mẫu cùng lúc */}
          {activePreset && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activePreset.schedules.map((tpl) => {
                const isSelected = selectedTemplateIds.includes(tpl.id);
                const hintId = `tpl-hint-${tpl.id}`;
                return (
                  <div
                    key={tpl.id}
                    role="checkbox"
                    aria-checked={isSelected}
                    tabIndex={0}
                    onClick={() => {
                      setOpenHintId(null);
                      onToggleTemplate(tpl);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setOpenHintId(null);
                        onToggleTemplate(tpl);
                      }
                    }}
                    className={`flex items-center justify-between gap-2 rounded-md p-2.5 transition cursor-pointer outline-none focus-visible:shadow-focus ${
                      isSelected
                        ? 'bg-primary-50 shadow-sm'
                        : 'bg-surface shadow-xs hover:bg-primary-50/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-md transition ${
                          isSelected ? 'bg-primary-500 text-white' : 'bg-surface-muted'
                        }`}
                      >
                        {isSelected ? (
                          <Check size={15} strokeWidth={2.5} />
                        ) : (
                          renderActionIcon(tpl.actionType, false)
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate">
                          {tpl.title}
                        </p>
                        <p className="text-[11px] text-ink-muted tabular-nums">
                          Mỗi {tpl.intervalDay} ngày · {tpl.reminderTime}
                        </p>
                      </div>
                    </div>

                    <HelpHint
                      id={hintId}
                      label={`Xem chi tiết ${tpl.title}`}
                      content={tpl.dosageNotes}
                      isOpen={openHintId === hintId}
                      onToggle={toggleHint}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default DefaultSchedulePicker;
