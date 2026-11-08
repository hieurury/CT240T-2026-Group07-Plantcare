import { useState, useMemo, useEffect } from 'react';
import {
  Stethoscope,
  Clock,
  CheckCircle2,
  Percent,
  Search,
  Calendar,
  AlertTriangle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { DiagnosisDetailModal, type DiagnosisItem } from './DiagnosisDetailModal';
import { apiClient, getErrorMessage } from '../../services/apiClient';
import { imageUrl } from '../../services/profileService';
import type { DiagnosisResponseDTO } from '../../services/gardenService';

interface HistoryResponse {
  diagnosisStatus?: 'PENDING' | 'COMPLETED' | 'FAILED';
  id: number;
  plantName?: string;
  commonName?: string;
  originalImageUrl?: string;
  thumbnailUrl?: string;
  confidenceScore?: number;
  createdAt?: string;
}
interface HistoryPage { content: HistoryResponse[]; totalPages: number }
const toItem = (item: HistoryResponse): DiagnosisItem => ({
  id: item.id,
  plantName: item.plantName || 'Chưa gắn với cây',
  scientificName: '',
  image: imageUrl(item.thumbnailUrl || item.originalImageUrl),
  date: item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '—',
  createdAt: item.createdAt,
  issue: item.commonName || 'Chưa có kết quả',
  confidence: item.confidenceScore ?? null,
  status: item.diagnosisStatus === 'COMPLETED' ? 'Hoàn tất' : item.diagnosisStatus === 'PENDING' ? 'Chờ xử lý' : item.diagnosisStatus === 'FAILED' ? 'Thất bại' : 'Chưa có dữ liệu',
  symptoms: 'Chưa có thông tin',
  treatment: 'Chưa có thông tin',
});


export const AIDiagnosisHistoryTab: React.FC = () => {
  const [diagnoses, setDiagnoses] = useState<DiagnosisItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('6_MONTHS');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState<DiagnosisItem | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const items: DiagnosisItem[] = [];
        let page = 0;
        let totalPages = 1;
        while (page < totalPages) {
          const { data } = await apiClient.get<HistoryPage>('/ai/history', {
            params: { page, size: 100 }, signal: controller.signal,
          });
          items.push(...data.content.map(toItem));
          totalPages = data.totalPages;
          page++;
        }
        if (!controller.signal.aborted) setDiagnoses([...new Map(items.map(item => [item.id, item])).values()]);
      } catch (error) {
        if (!controller.signal.aborted) setError(getErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [retry]);

  const showDetail = async (item: DiagnosisItem) => {
    setDetailLoading(true); setError('');
    try {
      const { data } = await apiClient.get<DiagnosisResponseDTO>('/ai/history/' + item.id);
      setSelectedItem({
        ...item,
        scientificName: data.scientificName || '',
        image: imageUrl(data.originalImageUrl) || item.image,
        symptoms: data.symptoms || 'Chưa có thông tin',
        treatment: data.treatmentProtocol || 'Chưa có thông tin',
      });
    } catch (error) { setError(getErrorMessage(error)); }
    finally { setDetailLoading(false); }
  };
  const pageSize = 5;

  // Filter diagnoses based on search and status
  const filteredData = useMemo(() => {
    return diagnoses.filter((item) => {
      const matchSearch =
        item.plantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.scientificName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.issue.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === 'ALL' || item.status === statusFilter;

      const now = new Date();
      const cutoff = new Date(now);
      const months = timeFilter === '3_MONTHS' ? 3 : timeFilter === '1_YEAR' ? 12 : 6;
      cutoff.setMonth(cutoff.getMonth() - months);
      const timestamp = item.createdAt ? new Date(item.createdAt).getTime() : NaN;
      const matchTime = timeFilter === 'ALL' || (timestamp >= cutoff.getTime() && timestamp <= now.getTime());
      return matchSearch && matchStatus && matchTime;
    });
  }, [diagnoses, searchQuery, statusFilter, timeFilter]);

  // Paginated items
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const confidenceValues = filteredData.flatMap(item => item.confidence == null ? [] : [item.confidence]);
  const averageConfidence = confidenceValues.length
    ? (confidenceValues.reduce((sum, value) => sum + value, 0) / confidenceValues.length).toFixed(1) + '%'
    : '—';

  const statusPillStyle = (status: DiagnosisItem['status']) => {
    switch (status) {
      case 'Hoàn tất':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
      case 'Chờ xử lý':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' };
      case 'Thất bại':
        return { bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' };
      case 'Chưa có dữ liệu':
        return { bg: 'bg-slate-50 text-slate-500 border-slate-200', dot: 'bg-slate-400' };
      case 'Đã xử lý':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dot: 'bg-emerald-500',
        };
      case 'Cần theo dõi':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          dot: 'bg-amber-500',
        };
      case 'Đang điều trị':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          dot: 'bg-blue-500',
        };
    }
  };

  if (loading) {
    return (
      <div role="status" className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
        <Loader2 aria-hidden="true" className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-xs text-ink-muted">Đang tải lịch sử chẩn đoán AI...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && <div role="alert" className="p-4 rounded-lg bg-rose-50 text-rose-700 text-sm"><p>{error}</p><button type="button" className="underline" onClick={() => { setLoading(true); setError(''); setCurrentPage(1); setRetry(value => value + 1); }}>Thử lại</button></div>}
      {/* 1. Header Banner */}
      <div className="bg-white rounded-[8px] shadow-xs border border-emerald-100/70 p-5 sm:p-6 space-y-5">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0 shadow-xs">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#064e3b] tracking-tight">
              Lịch sử chẩn đoán AI
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Theo dõi kết quả nhận diện, tình trạng xử lý và khuyến nghị chăm sóc cho từng cây.
            </p>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="bg-[#f3faf5] rounded-[8px] border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 tracking-tight">{loading || error ? '—' : filteredData.length}</span>
                <span className="text-xs font-semibold text-slate-700">lượt chẩn đoán</span>
              </div>
            </div>
          </div>

          <div className="bg-[#f3faf5] rounded-[8px] border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 tracking-tight">—</span>
                <span className="text-xs font-semibold text-slate-700">lượt đã xử lý</span>
              </div>
            </div>
          </div>

          <div className="bg-[#f3faf5] rounded-[8px] border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 tracking-tight">{loading || error ? '—' : averageConfidence}</span>
                <span className="text-xs font-semibold text-slate-700">độ tin cậy trung bình</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History Table Card */}
      <div className="bg-white rounded-[8px] shadow-xs border border-emerald-100/70 p-5 sm:p-6">
        {/* Table Title & Filter Bar */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-bold text-[#064e3b]">Các lần chẩn đoán gần đây</h2>
          </div>
          <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-100">
            {filteredData.length} kết quả
          </span>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-5">
          {/* Search Input */}
          <div className="relative flex-1">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Tìm theo tên cây hoặc vấn đề..."
              className="w-full pl-10 pr-4 py-2 rounded-[8px] border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition-all font-light"
            />
          </div>

          {/* Status Dropdown */}
          <div className="relative">
          <select
            value={statusFilter}
            aria-label="Lọc theo trạng thái chẩn đoán"
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-[8px] border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-emerald-600 cursor-pointer font-medium"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="Chờ xử lý">Chờ xử lý</option>
            <option value="Hoàn tất">Hoàn tất</option>
            <option value="Thất bại">Thất bại</option>
            <option value="Chưa có dữ liệu">Chưa có dữ liệu</option>
          </select>
          <ChevronDown aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-slate-400" />
          </div>

          {/* Time Filter */}
          <div className="relative">
            <select
              value={timeFilter}
              aria-label="Lọc theo thời gian chẩn đoán"
              onChange={(e) => { setTimeFilter(e.target.value); setCurrentPage(1); }}
              className="w-full appearance-none pl-8 pr-9 py-2 rounded-[8px] border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-emerald-600 cursor-pointer font-medium"
            >
              <option value="6_MONTHS">6 tháng gần nhất</option>
              <option value="3_MONTHS">3 tháng gần nhất</option>
              <option value="1_YEAR">1 năm qua</option>
              <option value="ALL">Tất cả thời gian</option>
            </select>
            <ChevronDown aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none text-slate-400" />
            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Responsive Data Table */}
        <div className="overflow-x-auto mt-5">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-emerald-50/50 text-[10px] text-center font-semibold text-slate-600 uppercase tracking-wider border-y border-emerald-100/60">
                <th className="py-3 px-4 text-center rounded-l-xl">Cây trồng</th>
                <th className="py-3 px-4 text-center">Ngày chẩn đoán</th>
                <th className="py-3 px-4 text-center">Vấn đề phát hiện</th>
                <th className="py-3 px-4 text-center">Tin cậy</th>
                <th className="py-3 px-4 text-center">Trạng thái</th>
                <th className="py-3 px-4 text-center rounded-r-xl">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedData.length > 0 ? (
                paginatedData.map((item) => {
                  const style = statusPillStyle(item.status);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* Cây trồng */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.plantName}
                            className="w-11 h-11 rounded-xl object-cover border border-emerald-100 shadow-xs shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=150&q=80';
                            }}
                          />
                          <div>
                            <div className="font-bold text-slate-800 text-xs sm:text-sm">
                              {item.plantName}
                            </div>
                            <div className="text-[11px] italic text-slate-400">
                              {item.scientificName}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Ngày chẩn đoán */}
                      <td className="py-3.5 px-4 text-slate-600 text-center font-medium whitespace-nowrap text-xs">
                        {item.date}
                      </td>

                      {/* Vấn đề phát hiện */}
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5 text-slate-800 font-semibold text-xs">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>{item.issue}</span>
                        </div>
                      </td>

                      {/* Tin cậy */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1 w-24">
                          <span className="font-bold text-slate-800 text-xs">
                            {item.confidence == null ? '—' : item.confidence + '%'}
                          </span>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#059669] h-full rounded-full transition-all duration-500"
                              style={{ width: `${item.confidence ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Trạng thái */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                          {item.status}
                        </span>
                      </td>

                      {/* Thao tác */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          disabled={detailLoading}
                          onClick={() => void showDetail(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-xs font-medium text-slate-700 transition-colors cursor-pointer bg-white"
                        >
                          <span>Xem chi tiết</span>
                          <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-emerald-600" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    {loading ? 'Đang tải dữ liệu…' : error ? 'Không tải được dữ liệu.' : 'Không tìm thấy kết quả nào phù hợp.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-medium">
            Trang {currentPage} / {totalPages}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer font-medium"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Trước</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentPage === pageNum
                    ? 'bg-[#059669] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer font-medium"
            >
              <span>Tiếp theo</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <DiagnosisDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
};

export default AIDiagnosisHistoryTab;
