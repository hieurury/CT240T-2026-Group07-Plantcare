import React, { useState } from 'react';
import {
  X,
  Cpu,
  Sparkles,
  HardDrive,
} from 'lucide-react';
import type { TrainingSession } from '../../../types/ai-training';

interface CreateTrainingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (newSession: TrainingSession) => void;
}

export default function CreateTrainingModal({
  isOpen,
  onClose,
  onStart,
}: CreateTrainingModalProps) {
  const [modelName, setModelName] = useState('PlantNet-VN v2.5');
  const [architecture, setArchitecture] = useState('EfficientNet-B3');
  const [batchSize, setBatchSize] = useState(32);
  const [learningRate, setLearningRate] = useState('3e-4');
  const [epochs, setEpochs] = useState(50);
  const [optimizer, setOptimizer] = useState('AdamW (CosineAnnealingLR)');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSession: TrainingSession = {
      id: `session-${Date.now()}`,
      runId: `RUN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      modelName,
      architecture,
      batchSize,
      learningRate,
      optimizer,
      gpuDevice: 'GPU NVIDIA T4 (16 GB)',
      totalEpochs: epochs,
      currentEpoch: 1,
      status: 'RUNNING',
      startedAt: 'Vừa bắt đầu',
      duration: '0 phút',
      bestValAccuracy: 52.4,
      bestEpoch: 1,
      currentAccuracy: 52.4,
      currentLoss: 1.85,
      bestValLoss: 1.95,
      f1Score: 0.51,
      gpuUsagePct: 78,
      gpuMemory: '10.2 / 16 GB',
      createdBy: 'Trần Tường Vy',
      bestCheckpoint: 'checkpoint_e1.pt',
      datasetUsed: 'Dataset-All-Tropical-V4 (48.920 ảnh · 86 lớp)',
      logHistory: [
        {
          timestamp: '14:20:00',
          epoch: 1,
          totalEpochs: epochs,
          step: 50,
          totalSteps: 1500,
          loss: 1.85,
          acc: 52.4,
          valLoss: 1.95,
          valAcc: 51.1,
        },
      ],
      accuracyCurve: [{ epoch: 1, trainAcc: 52.4, valAcc: 51.1 }],
      lossCurve: [{ epoch: 1, trainLoss: 1.85, valLoss: 1.95 }],
    };
    onStart(newSession);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              3.4 HUẤN LUYỆN MÔ HÌNH
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
              Khởi tạo phiên huấn luyện AI mới
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Training Parameters Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Tên phiên bản mô hình (Model Name)
            </label>
            <input
              type="text"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Kiến trúc mạng (Backbone)
              </label>
              <select
                value={architecture}
                onChange={(e) => setArchitecture(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              >
                <option value="EfficientNet-B3">EfficientNet-B3</option>
                <option value="ResNet-50">ResNet-50</option>
                <option value="Vision Transformer (ViT-Base)">ViT-Base</option>
                <option value="MobileNetV3-Large">MobileNetV3-Large</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Thiết bị tăng tốc
              </label>
              <div className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-600 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-purple-600" />
                <span>NVIDIA T4 (16GB)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Số Epochs</label>
              <input
                type="number"
                value={epochs}
                onChange={(e) => setEpochs(Number(e.target.value))}
                min={5}
                max={200}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Batch Size</label>
              <input
                type="number"
                value={batchSize}
                onChange={(e) => setBatchSize(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Learning Rate</label>
              <input
                type="text"
                value={learningRate}
                onChange={(e) => setLearningRate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Bộ tối ưu hóa (Optimizer &amp; Scheduler)
            </label>
            <input
              type="text"
              value={optimizer}
              onChange={(e) => setOptimizer(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
            />
          </div>

          {/* Dataset Selection Box */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-emerald-600" />
              <span>Tập dữ liệu huấn luyện:</span>
            </div>
            <div className="text-[11px] text-slate-600">
              Tổng hợp 24 tập dữ liệu đã xác thực (48.920 ảnh &bull; 86 lớp nhãn cây ăn quả &amp; lúa)
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-white shadow-sm shadow-emerald-200 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Bắt đầu huấn luyện</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
