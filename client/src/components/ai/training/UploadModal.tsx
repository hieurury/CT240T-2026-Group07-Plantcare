import React, { useState } from 'react';
import {
  X,
  UploadCloud,
  ShieldCheck,
} from 'lucide-react';
import type { DatasetFile } from '../../../types/ai-training';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newFile: DatasetFile) => void;
}

export default function UploadModal({ isOpen, onClose, onSuccess }: UploadModalProps) {
  const [fileName, setFileName] = useState('cam_sanh_loet_la_2026.zip');
  const [fileSize, setFileSize] = useState('485 MB');
  const [plantType, setPlantType] = useState('Cam sành');
  const [diseaseName, setDiseaseName] = useState('Loét cam (Xanthomonas)');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const newFile: DatasetFile = {
              id: `ds-${Date.now()}`,
              fileName,
              fileSize,
              uploadedAt: 'Hôm nay',
              uploadedBy: 'Trần Tường Vy',
              diseaseName,
              plantType,
              totalImages: 1650,
              status: 'VERIFIED',
              sha256: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
              split: {
                trainPct: 70,
                trainCount: 1155,
                valPct: 20,
                valCount: 330,
                testPct: 10,
                testCount: 165,
              },
              labelDistribution: [
                { label: 'Loét lá cam', count: 1250, percentage: 75.8 },
                { label: 'Lá cam khỏe mạnh', count: 400, percentage: 24.2 },
              ],
              sampleImages: [
                'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=200&q=80',
              ],
              qualityCheck: {
                standardizedSizePct: 100,
                missingLabelsCount: 0,
                duplicatesCount: 2,
                blurredOrDarkCount: 1,
              },
              usedInVersions: ['v2.4'],
            };
            setIsUploading(false);
            onSuccess(newFile);
            onClose();
          }, 500);
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              3.4.1 TẢI DỮ LIỆU HUẤN LUYỆN
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
              Tải lên tập dữ liệu (.zip)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Tên tập tin lưu trữ (.zip)
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Loại cây</label>
              <input
                type="text"
                value={plantType}
                onChange={(e) => setPlantType(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Dung lượng ước tính</label>
              <input
                type="text"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Nhãn bệnh chính</label>
            <input
              type="text"
              value={diseaseName}
              onChange={(e) => setDiseaseName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Drag & drop simulated box */}
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-2 bg-slate-50/50">
            <UploadCloud className="w-8 h-8 text-emerald-600 mx-auto" />
            <div className="font-bold text-slate-800">
              Kéo thả tập tin nén .zip chứa ảnh lá cây
            </div>
            <div className="text-[11px] text-slate-500">
              Cấu trúc thư mục chuẩn: /train, /val, /test kèm nhãn thư mục tương ứng
            </div>
          </div>

          {/* Security & Validation Notice */}
          <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200/60 flex items-start gap-2 text-[11px] text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Hệ thống sẽ tự động quét virus, giải nén và tính toán mã băm SHA-256 để chống trùng lặp dữ liệu.
            </span>
          </div>

          {/* Progress indicator */}
          {isUploading && (
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Đang tải lên và trích xuất dữ liệu...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-white shadow-sm shadow-emerald-200 flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{isUploading ? 'Đang tải lên...' : 'Bắt đầu tải lên'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
