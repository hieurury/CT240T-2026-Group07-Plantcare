import {
  X,
  FileArchive,
  CheckCircle2,
  Download,
  Tag,
} from 'lucide-react';
import type { DatasetFile } from '../../../types/ai-training';

interface FileDetailDrawerProps {
  file: DatasetFile | null;
  onClose: () => void;
}

export default function FileDetailDrawer({ file, onClose }: FileDetailDrawerProps) {
  if (!file) return null;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6 h-fit sticky top-24">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          CHI TIẾT TẬP TIN
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* File basic metadata */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
          <FileArchive className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div className="min-w-0">
          <div className="font-bold text-sm text-slate-900 truncate">
            {file.fileName}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {file.fileSize} &bull; tải lên {file.uploadedAt} bởi {file.uploadedBy}
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2">
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Đã xác thực
        </span>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
          {file.plantType}
        </span>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
          {file.totalImages.toLocaleString()} ảnh
        </span>
      </div>

      {/* DATASET SPLIT (TRAIN / VAL / TEST) */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          PHÂN CHIA TẬP DỮ LIỆU
        </div>
        {/* Segmented bar matching Figma */}
        <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-100">
          <div
            className="bg-emerald-600 h-full"
            style={{ width: `${file.split.trainPct}%` }}
            title={`Train: ${file.split.trainPct}%`}
          />
          <div
            className="bg-sky-500 h-full"
            style={{ width: `${file.split.valPct}%` }}
            title={`Val: ${file.split.valPct}%`}
          />
          <div
            className="bg-amber-400 h-full"
            style={{ width: `${file.split.testPct}%` }}
            title={`Test: ${file.split.testPct}%`}
          />
        </div>

        {/* Legend */}
        <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
          <div>
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Train ({file.split.trainPct}%)
            </div>
            <div className="text-slate-500 text-[10px] pl-3.5">
              {file.split.trainCount.toLocaleString()} ảnh
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              Val ({file.split.valPct}%)
            </div>
            <div className="text-slate-500 text-[10px] pl-3.5">
              {file.split.valCount.toLocaleString()} ảnh
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Test ({file.split.testPct}%)
            </div>
            <div className="text-slate-500 text-[10px] pl-3.5">
              {file.split.testCount.toLocaleString()} ảnh
            </div>
          </div>
        </div>
      </div>

      {/* LABEL DISTRIBUTION */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
          <span>PHÂN BỐ NHÃN BỆNH</span>
          <span className="text-[10px] font-normal text-slate-400">
            {file.labelDistribution.length} lớp
          </span>
        </div>

        <div className="space-y-2">
          {file.labelDistribution.map((labelItem) => (
            <div key={labelItem.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 truncate">
                  {labelItem.label}
                </span>
                <span className="text-slate-500 font-mono text-[11px]">
                  {labelItem.count} ({labelItem.percentage}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${labelItem.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SAMPLE IMAGE PREVIEWS (8 THUMBNAILS GRID) */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          XEM TRƯỚC ẢNH MẪU
        </div>
        <div className="grid grid-cols-4 gap-2">
          {file.sampleImages.map((img, i) => (
            <div
              key={i}
              className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group relative"
            >
              <img
                src={img}
                alt="Ảnh mẫu dataset"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      </div>

      {/* QUALITY CHECK SUMMARY */}
      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
        <div className="font-bold text-slate-800 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-emerald-600" />
          <span>Kiểm tra chất lượng tự động:</span>
        </div>
        <div className="space-y-1 text-[11px] text-slate-600">
          <div className="flex items-center justify-between">
            <span>Kích thước chuẩn (512x512):</span>
            <span className="font-bold text-emerald-700">
              {file.qualityCheck.standardizedSizePct}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Thiếu nhãn / Unlabeled:</span>
            <span className="font-semibold text-slate-700">
              {file.qualityCheck.missingLabelsCount} ảnh
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Ảnh trùng lặp (Duplicate):</span>
            <span className="font-semibold text-amber-700">
              {file.qualityCheck.duplicatesCount} ảnh
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Mờ / Thiếu sáng:</span>
            <span className="font-semibold text-slate-700">
              {file.qualityCheck.blurredOrDarkCount} ảnh
            </span>
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
        <button className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors">
          <Download className="w-3.5 h-3.5" />
          <span>Tải xuống tệp .zip</span>
        </button>
      </div>
    </div>
  );
}
