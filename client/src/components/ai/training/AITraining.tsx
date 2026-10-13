import { useState } from 'react';
import {
  UploadCloud,
  Sparkles,
  Pause,
  Square,
  MoreHorizontal,
  Download,
  BarChart2,
  FileArchive,
  Clock,
} from 'lucide-react';
import {
  mockCurrentTraining,
} from '../../../data/mockTrainingData';
import type { TrainingSession, DatasetFile } from '../../../types/ai-training';
import { AccuracyChart, LossChart } from './TrainingCharts';
import UploadModal from './UploadModal';
import CreateTrainingModal from './CreateTrainingModal';
import DatasetManagement from './DatasetManagement';
import TrainingHistory from './TrainingHistory';

export interface AITrainingProps {
  initialSession?: TrainingSession;
  defaultTab?: 'datasets' | 'history';
  className?: string;
}

export default function AITraining({
  initialSession = mockCurrentTraining,
  defaultTab = 'datasets',
  className = '',
}: AITrainingProps) {
  const [activeTab, setActiveTab] = useState<'datasets' | 'history'>(defaultTab);
  const [currentSession, setCurrentSession] = useState<TrainingSession>(initialSession);
  const [isPaused, setIsPaused] = useState(false);

  // Modals state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev);
  };

  const handleStopTraining = () => {
    if (window.confirm('Bạn có chắc chắn muốn dừng phiên huấn luyện hiện tại? Checkpoint tốt nhất sẽ được lưu trữ.')) {
      setCurrentSession((prev) => ({ ...prev, status: 'STOPPED' }));
    }
  };

  const handleStartTraining = (newSession: TrainingSession) => {
    setCurrentSession(newSession);
    setIsPaused(false);
  };

  const handleUploadSuccess = (_newFile: DatasetFile) => {
    alert('Tải lên tập dữ liệu mới thành công!');
  };

  return (
    <div className={`space-y-8 ${className}`}>
      {/* PAGE TITLE & TOP ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Trí tuệ nhân tạo &bull; 24 tập dữ liệu &bull; 48.920 ảnh &bull; 86 lớp nhãn</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            3.4 Dữ liệu huấn luyện &amp; giám sát AI
          </h1>
          <p className="text-sm text-slate-600">
            Quản lý tập tin dữ liệu ảnh lá cây, theo dõi phiên huấn luyện và phiên bản mô hình chẩn đoán.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Button 3.4.1 Tải dữ liệu */}
          <button
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <UploadCloud className="w-4 h-4 text-emerald-600" />
            <span>Tải lên dữ liệu</span>
          </button>

          {/* Button Tạo phiên huấn luyện */}
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-200 transition-all"
          >
            <Sparkles className="w-4 h-4 stroke-[2.2]" />
            <span>Tạo phiên huấn luyện</span>
          </button>
        </div>
      </div>

      {/* REAL-TIME TRAINING MONITOR CARD (TASK 3.4) */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-6">
        {/* Monitor Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <BarChart2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <span>Giám sát huấn luyện &bull; {currentSession.modelName}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {isPaused ? 'Tạm dừng' : currentSession.status === 'RUNNING' ? 'Đang chạy' : 'Đã dừng'}
                </span>
              </h2>
            </div>
            <div className="text-xs text-slate-500 pl-12">
              Bắt đầu {currentSession.startedAt} bởi {currentSession.createdBy} &bull;{' '}
              {currentSession.architecture} &bull; batch {currentSession.batchSize} &bull; lr{' '}
              {currentSession.learningRate} &bull; {currentSession.gpuDevice}
            </div>
          </div>

          {/* Pause / Stop Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleTogglePause}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <Pause className="w-3.5 h-3.5 text-slate-500" />
              <span>{isPaused ? 'Tiếp tục' : 'Tạm dừng'}</span>
            </button>

            <button
              onClick={handleStopTraining}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Dừng</span>
            </button>

            <button
              onClick={() => alert(`Chi tiết phiên huấn luyện ${currentSession.runId}`)}
              className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Metric Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Tile 1: Progress */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
            <span className="text-xs text-slate-500 font-medium">Tiến độ</span>
            <div className="text-lg font-black text-slate-900">
              Epoch {currentSession.currentEpoch} / {currentSession.totalEpochs}
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full"
                style={{
                  width: `${(currentSession.currentEpoch / currentSession.totalEpochs) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Tile 2: Time */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-xs text-slate-500 font-medium">Thời gian</span>
            <div className="text-lg font-black text-slate-900">
              {currentSession.duration}
            </div>
            <div className="text-[11px] text-slate-500">{currentSession.remainingTime}</div>
          </div>

          {/* Tile 3: Best Val Accuracy */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-xs text-slate-500 font-medium">Val accuracy (tốt nhất)</span>
            <div className="text-lg font-black text-emerald-600">
              {currentSession.bestValAccuracy}% <span className="text-xs text-slate-500 font-normal">&bull; epoch {currentSession.bestEpoch}</span>
            </div>
            <div className="text-[11px] text-slate-500">v2.3 đang dùng: 94,6%</div>
          </div>

          {/* Tile 4: GPU Resource */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
            <span className="text-xs text-slate-500 font-medium">Tài nguyên GPU</span>
            <div className="text-lg font-black text-slate-900">
              {currentSession.gpuUsagePct}% <span className="text-xs text-slate-500 font-normal">&bull; {currentSession.gpuMemory}</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full"
                style={{ width: `${currentSession.gpuUsagePct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Charts & Real-time Console Log Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart 1: Accuracy (4 Cols) */}
          <div className="lg:col-span-4">
            <AccuracyChart />
          </div>

          {/* Chart 2: Loss (4 Cols) */}
          <div className="lg:col-span-4">
            <LossChart />
          </div>

          {/* Panel 3: Terminal Console Log (4 Cols) */}
          <div className="lg:col-span-4 bg-slate-900 text-slate-100 rounded-2xl p-4 flex flex-col justify-between font-mono text-[11px] shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-slate-400 font-sans">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-300">
                  NHẬT KÝ (LOG)
                </span>
                <button
                  onClick={() => alert('Đang tải tệp nhật ký huấn luyện training_run.log...')}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                >
                  <span>Tải log</span>
                  <Download className="w-3 h-3" />
                </button>
              </div>

              {/* Terminal lines */}
              <div className="space-y-1.5 text-slate-300 overflow-y-auto max-h-36 pr-1">
                <div>[14:12:01] Epoch 32/50 - loss: 0.112 - acc: 0.968</div>
                <div>[14:14:45] Val loss: 0.198 - val_acc: 0.948</div>
                <div>[14:15:02] Epoch 33/50 - loss: 0.103 - acc: 0.970</div>
                <div>[14:17:30] Val loss: 0.189 - val_acc: 0.949</div>
                <div className="text-emerald-400 font-bold">
                  [14:18:12] Epoch 34/50 - loss: 0.094 - acc: 0.972
                </div>
                <div className="text-sky-300 font-bold">
                  [14:20:55] Val loss: 0.182 - val_acc: 0.951 (BEST)
                </div>
              </div>
            </div>

            {/* Auto save checkpoint notice */}
            <div className="pt-2 mt-2 border-t border-slate-800 flex items-center gap-2 text-[10px] text-emerald-400 font-sans font-medium">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Đã tự lưu checkpoint tốt nhất. Có thể triển khai khi hoàn tất nếu vượt v2.3.</span>
            </div>
          </div>
        </div>
      </div>

      {/* TABS CONTAINER: [3.4.1 TẬP TIN DỮ LIỆU] | [3.4.2 LỊCH SỬ PHIÊN HUẤN LUYỆN] */}
      <div className="space-y-6">
        {/* Tab Headers */}
        <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('datasets')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === 'datasets'
                ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileArchive className="w-4 h-4 text-emerald-600" />
            <span>3.4.1 Tập tin dữ liệu</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === 'history'
                ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>3.4.2 Lịch sử phiên huấn luyện</span>
          </button>
        </div>

        {/* Tab 1: Dataset Management */}
        {activeTab === 'datasets' && <DatasetManagement />}

        {/* Tab 2: Training History */}
        {activeTab === 'history' && <TrainingHistory />}
      </div>

      {/* Upload Modal (Task 3.4.1) */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={handleUploadSuccess}
      />

      {/* Create Training Session Modal */}
      <CreateTrainingModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onStart={handleStartTraining}
      />
    </div>
  );
}
