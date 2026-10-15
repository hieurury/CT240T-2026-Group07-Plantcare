import { useState } from 'react';
import {
  Clock,
  Layers,
  ArrowUpDown,
  Download,
} from 'lucide-react';
import {
  mockTrainingRuns,
  mockModelVersions,
} from '../../../data/mockTrainingData';
import type { TrainingSession, ModelVersion } from '../../../types/ai-training';
import RunDetailModal from './RunDetailModal';

export interface TrainingHistoryProps {
  initialRuns?: TrainingSession[];
  initialModelVersions?: ModelVersion[];
  className?: string;
}

export default function TrainingHistory({
  initialRuns = mockTrainingRuns,
  initialModelVersions = mockModelVersions,
  className = '',
}: TrainingHistoryProps) {
  const [selectedRunDetail, setSelectedRunDetail] = useState<TrainingSession | null>(null);

  return (
    <div className={`space-y-8 ${className}`}>
      {/* SECTION 1: TRAINING RUNS TABLE (TASK 3.4.2) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-600" />
              <span>3.4.2 Lịch sử các phiên huấn luyện AI (Training Runs)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Xem lại toàn bộ lịch sử các lần chạy training, so sánh độ chính xác và tải checkpoint mô hình
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">PHIÊN (RUN ID)</th>
                <th className="py-3 px-3">MÔ HÌNH &amp; KIẾN TRÚC</th>
                <th className="py-3 px-3">THỜI GIAN &bull; THỜI LƯỢNG</th>
                <th className="py-3 px-3 text-center">EPOCHS</th>
                <th className="py-3 px-3 text-right">ACCURACY</th>
                <th className="py-3 px-3 text-right">F1-SCORE</th>
                <th className="py-3 px-3">TRẠNG THÁI</th>
                <th className="py-3 px-3 text-right">THAO TÁC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialRuns.map((run) => (
                <tr key={run.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-3 font-mono font-bold text-slate-900">
                    {run.runId}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-bold text-slate-900">{run.modelName}</div>
                    <div className="text-[11px] text-slate-500">{run.architecture}</div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-medium text-slate-800">{run.startedAt}</div>
                    <div className="text-[11px] text-slate-500">{run.duration}</div>
                  </td>
                  <td className="py-3.5 px-3 text-center font-bold text-slate-800">
                    {run.currentEpoch} / {run.totalEpochs}
                  </td>
                  <td className="py-3.5 px-3 text-right font-black text-emerald-600">
                    {run.bestValAccuracy}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-slate-900">
                    {run.f1Score}
                  </td>
                  <td className="py-3.5 px-3">
                    {run.status === 'RUNNING' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        Đang chạy
                      </span>
                    ) : run.status === 'COMPLETED' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800">
                        Hoàn thành
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        Đã dừng
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={() => setSelectedRunDetail(run)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                    >
                      Xem chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: MODEL REGISTRY (PHIÊN BẢN MÔ HÌNH) */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600" />
              <span>Phiên bản mô hình (Model Registry)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Theo dõi hiệu suất và triển khai / khôi phục phiên bản mô hình AI chẩn đoán
            </p>
          </div>
          <button
            onClick={() => alert('Chức năng so sánh ma trận nhầm lẫn (Confusion Matrix) giữa các phiên bản mô hình.')}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 shadow-2xs"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>So sánh phiên bản</span>
          </button>
        </div>

        {/* Model registry table matching Figma */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">PHIÊN BẢN</th>
                <th className="py-3 px-3">KIẾN TRÚC</th>
                <th className="py-3 px-3 text-right">SỐ ẢNH</th>
                <th className="py-3 px-3 text-right">ACCURACY</th>
                <th className="py-3 px-3 text-right">F1-SCORE</th>
                <th className="py-3 px-3">NGÀY TẠO</th>
                <th className="py-3 px-3">TRẠNG THÁI</th>
                <th className="py-3 px-3 text-right">THAO TÁC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialModelVersions.map((ver) => (
                <tr key={ver.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-3 font-bold text-slate-900">{ver.versionName}</td>
                  <td className="py-3.5 px-3 text-slate-600 font-medium">{ver.architecture}</td>
                  <td className="py-3.5 px-3 text-right font-semibold text-slate-800">
                    {ver.totalImages.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 text-right font-black text-emerald-600">
                    {ver.accuracy ? `${ver.accuracy}%` : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-slate-900">
                    {ver.f1Score ?? '—'}
                  </td>
                  <td className="py-3.5 px-3 text-slate-500 font-medium">{ver.createdAt}</td>
                  <td className="py-3.5 px-3">
                    {ver.status === 'DEPLOYED' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        Đang phục vụ
                      </span>
                    )}
                    {ver.status === 'TRAINING' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                        Đang huấn luyện
                      </span>
                    )}
                    {ver.status === 'ARCHIVED' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                        Lưu trữ
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={() => alert(`Đang tải tệp trọng số mô hình ${ver.versionName} (.onnx / .pt)`)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium text-slate-700 inline-flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>Tải về</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Run Detail Modal */}
      <RunDetailModal
        session={selectedRunDetail}
        onClose={() => setSelectedRunDetail(null)}
      />
    </div>
  );
}
