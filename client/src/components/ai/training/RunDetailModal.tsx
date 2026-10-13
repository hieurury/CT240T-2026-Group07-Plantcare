import {
  X,
  Download,
  CheckCircle2,
} from 'lucide-react';
import type { TrainingSession } from '../../../types/ai-training';

interface RunDetailModalProps {
  session: TrainingSession | null;
  onClose: () => void;
}

export default function RunDetailModal({ session, onClose }: RunDetailModalProps) {
  if (!session) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
              {session.runId} &bull; 3.4.2 CHI TIẾT PHIÊN HUẤN LUYỆN
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
              {session.modelName} ({session.architecture})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status & Timing KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-slate-500 block mb-1">Trạng thái:</span>
            <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {session.status === 'RUNNING' ? 'Đang chạy' : 'Thành công'}
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-slate-500 block mb-1">Best Accuracy:</span>
            <span className="font-black text-slate-900 text-sm text-emerald-600">
              {session.bestValAccuracy}%
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-slate-500 block mb-1">Macro F1-Score:</span>
            <span className="font-black text-slate-900 text-sm">
              {session.f1Score}
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <span className="text-slate-500 block mb-1">Thời lượng chạy:</span>
            <span className="font-bold text-slate-800 text-sm">
              {session.duration}
            </span>
          </div>
        </div>

        {/* Hyperparameters Grid */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            SIÊU THAM SỐ (HYPERPARAMETERS)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Batch Size:</span>
              <span className="font-bold text-slate-900">{session.batchSize}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Learning Rate:</span>
              <span className="font-bold text-slate-900">{session.learningRate}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Optimizer:</span>
              <span className="font-bold text-slate-900 truncate block">
                {session.optimizer}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Epochs đạt đỉnh:</span>
              <span className="font-bold text-slate-900">
                Epoch {session.bestEpoch} / {session.totalEpochs}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Thiết bị GPU:</span>
              <span className="font-bold text-slate-900">{session.gpuDevice}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Người khởi tạo:</span>
              <span className="font-bold text-slate-900">{session.createdBy}</span>
            </div>
          </div>
        </div>

        {/* Best Checkpoint Download */}
        <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 flex items-center justify-between gap-4">
          <div>
            <div className="font-bold text-xs text-slate-900">
              Checkpoint tệp trọng số ({session.bestCheckpoint})
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              Định dạng PyTorch Weights (.pt) kèm cấu trúc đồ thị ONNX sẵn sàng cho suy luận.
            </div>
          </div>
          <button className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shrink-0 transition-colors shadow-2xs">
            <Download className="w-3.5 h-3.5" />
            <span>Tải Checkpoint</span>
          </button>
        </div>

        {/* Close Button */}
        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
