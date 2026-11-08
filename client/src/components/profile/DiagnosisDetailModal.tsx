import React from 'react';
import { X, Calendar, AlertTriangle, ShieldCheck, Activity } from 'lucide-react';

export interface DiagnosisItem {
  id: number;
  plantName: string;
  scientificName: string;
  image: string;
  date: string;
  issue: string;
  confidence: number | null;
  createdAt?: string;
  status: 'Đã xử lý' | 'Cần theo dõi' | 'Đang điều trị' | 'Chưa có dữ liệu' | 'Chờ xử lý' | 'Hoàn tất' | 'Thất bại';
  symptoms: string;
  treatment: string;
}

interface DiagnosisDetailModalProps {
  item: DiagnosisItem | null;
  onClose: () => void;
  onStatusChange?: (id: number, newStatus: DiagnosisItem['status']) => void;
}

export const DiagnosisDetailModal: React.FC<DiagnosisDetailModalProps> = ({
  item,
  onClose,
  onStatusChange,
}) => {
  if (!item) return null;

  const statusConfig = {
    'Chờ xử lý': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
    'Hoàn tất': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
    'Thất bại': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' },
    'Chưa có dữ liệu': {
      bg: 'bg-slate-50',
      text: 'text-slate-500',
      border: 'border-slate-200',
      dot: 'bg-slate-400',
    },
    'Đã xử lý': {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      dot: 'bg-emerald-500',
    },
    'Cần theo dõi': {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      dot: 'bg-amber-500',
    },
    'Đang điều trị': {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      dot: 'bg-blue-500',
    },
  };

  const currentStatus = statusConfig[item.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-[8px] max-w-2xl w-full shadow-2xl border border-emerald-100/90 overflow-hidden flex flex-col h-[82vh] max-h-200 min-h-162.5 font-['Be_Vietnam_Pro'] antialiased animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[8px] bg-emerald-100 text-[#064e3b] flex items-center justify-center shrink-0 shadow-xs">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#064e3b]">Chi tiết kết quả chẩn đoán AI</h3>
              <p className="text-xs text-slate-500 mt-0.5">Mã kết quả: #{item.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-5 text-sm custom-scrollbar flex-1">
          <div className="flex items-center gap-4 p-4 rounded-[8px] bg-[#edfbf1] border border-emerald-100/90 shadow-xs">
            <img
              src={item.image}
              alt={item.plantName}
              className="w-18 h-18 rounded-[8px] object-cover border border-emerald-200/80 shadow-xs shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=200&q=80';
              }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-bold text-[#064e3b] text-base sm:text-lg">{item.plantName}</h4>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${currentStatus.bg} ${currentStatus.text} border ${currentStatus.border}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.dot}`}></span>
                  {item.status}
                </span>
              </div>
              <p className="text-xs italic text-slate-500 mt-0.5">{item.scientificName}</p>
              <div className="flex items-center gap-5 mt-2 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {item.date}
                </span>
                <span className="font-semibold text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-md">
                  Độ tin cậy: {item.confidence == null ? '—' : item.confidence + '%'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-rose-600 font-semibold text-xs uppercase tracking-wide">
              <AlertTriangle className="w-4 h-4" />
              <span>Vấn đề nhận diện</span>
            </div>
            <div className="p-3.5 rounded-[8px] bg-rose-50/60 border border-rose-100 text-slate-800 font-semibold text-sm">
              {item.issue}
            </div>
          </div>

          <div className="space-y-1.5">
            <h5 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Triệu chứng ghi nhận
            </h5>
            <p className="text-slate-700 bg-slate-50 p-3.5 rounded-[8px] border border-slate-100 leading-relaxed text-xs sm:text-sm">
              {item.symptoms}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs uppercase tracking-wide">
              <ShieldCheck className="w-4 h-4" />
              <span>Khuyến nghị xử lý & chăm sóc</span>
            </div>
            <p className="text-slate-700 bg-emerald-50/50 p-3.5 rounded-[8px] border border-emerald-100/80 leading-relaxed text-xs sm:text-sm">
              {item.treatment}
            </p>
          </div>

          {onStatusChange && (
            <div className="pt-3 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Cập nhật trạng thái xử lý:
              </label>
              <div className="flex flex-wrap gap-2">
                {(['Đã xử lý', 'Cần theo dõi', 'Đang điều trị'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onStatusChange(item.id, status)}
                    className={`px-3.5 py-1.5 rounded-[8px] text-xs font-medium transition-all cursor-pointer ${
                      item.status === status
                        ? 'bg-[#064e3b] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-4 sm:px-4 py-3 border-t border-slate-200 bg-slate-50/70">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-[8px] bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisDetailModal;
