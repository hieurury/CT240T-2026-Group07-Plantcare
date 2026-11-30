import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  Clock,
  Percent,
  Search,
  Calendar,
  AlertTriangle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Loader2,
  Activity,
  Sprout,
  FileSpreadsheet,
  FileDown,
  CheckCircle2,
} from 'lucide-react';
import { DiagnosisDetailModal, type DiagnosisItem } from './DiagnosisDetailModal';
import { apiClient, getErrorMessage } from '../../services/apiClient';
import {
  gardenApiService,
  normalizeImageUrl,
  type DiagnosisResponseDTO,
  type PlantDTO,
} from '../../services/gardenService';
import { mockDiagnoses } from '../../data/mockDiagnoses';
import {
  exportUserDiagnosesToExcel,
  buildUserDiagnosisCsv,
  buildUserDiagnosisCsvFilename,
  buildSingleDiagnosisTextReport,
  buildSingleDiagnosisReportFilename,
} from '../../utils/diagnosisExport';
import { saveBlob } from '../../utils/download';

interface HistoryResponse {
  diagnosisStatus?: 'PENDING' | 'COMPLETED' | 'FAILED';
  id: number;
  plantId?: number;
  plantName?: string;
  commonName?: string;
  originalImageUrl?: string;
  thumbnailUrl?: string;
  confidenceScore?: number;
  createdAt?: string;
}

interface HistoryPage {
  content: HistoryResponse[];
  totalPages: number;
}

const toItem = (item: HistoryResponse): DiagnosisItem => {
  const scoreVal =
    item.confidenceScore != null
      ? item.confidenceScore > 1
        ? Math.round(item.confidenceScore)
        : Math.round(item.confidenceScore * 100)
      : null;

  return {
    id: item.id,
    plantId: item.plantId,
    plantName: item.plantName || 'Chưa gắn với cây',
    scientificName: '',
    image: normalizeImageUrl(item.originalImageUrl || item.thumbnailUrl),
    date: item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '—',
    createdAt: item.createdAt,
    issue: item.commonName || 'Chưa có kết quả',
    confidence: scoreVal,
    status:
      item.diagnosisStatus === 'COMPLETED'
        ? 'Hoàn tất'
        : item.diagnosisStatus === 'PENDING'
        ? 'Chờ xử lý'
        : item.diagnosisStatus === 'FAILED'
        ? 'Thất bại'
        : 'Chưa có dữ liệu',
    symptoms: 'Chưa có thông tin',
    treatment: 'Chưa có thông tin',
  };
};

export const AIDiagnosisHistoryTab: React.FC = () => {
  const navigate = useNavigate();
  const [diagnoses, setDiagnoses] = useState<DiagnosisItem[]>([]);
  const [plants, setPlants] = useState<PlantDTO[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('6_MONTHS');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState<DiagnosisItem | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Load plants for linking
  useEffect(() => {
    gardenApiService
      .getUserPlants()
      .then((res) => {
        if (Array.isArray(res)) setPlants(res);
      })
      .catch(() => setPlants([]));
  }, []);

  // Load all history items
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const items: DiagnosisItem[] = [];
        let page = 0;
        let totalPages = 1;
        while (page < totalPages) {
          const { data } = await apiClient.get<HistoryPage>('/ai/history', {
            params: { page, size: 50 },
            signal: controller.signal,
          });
          if (Array.isArray(data.content)) {
            items.push(...data.content.map(toItem));
          }
          totalPages = data.totalPages || 1;
          page++;
        }
        if (!controller.signal.aborted) {
          setDiagnoses([...new Map(items.map((item) => [item.id, item])).values()]);
        }
      } catch (err) {
        if (!controller.signal.aborted) setError(getErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [retry]);

  // Nạp dữ liệu mẫu khi offline hoặc để kiểm thử
  const handleLoadMockData = () => {
    const mockItems = mockDiagnoses.map((m) => {
      const protocolText = m.disease.treatmentProtocol
        ? `Cơ học: ${m.disease.treatmentProtocol.step1Mechanical}\nSinh học: ${m.disease.treatmentProtocol.step2Biological}\nHóa học: ${m.disease.treatmentProtocol.step3Chemical}`
        : 'Chăm sóc và cách ly cây bệnh.';

      return {
        id: m.id,
        plantId: m.plantId,
        plantName: m.plantName || 'Cây trong vườn',
        scientificName: m.disease.scientificName || '',
        image: normalizeImageUrl(m.imageUrl),
        date: m.createdAt ? m.createdAt.slice(0, 10) : '30/09/2026',
        createdAt: '2026-09-30T13:05:00',
        issue: m.disease.commonName || 'Bệnh cây',
        confidence: m.confidenceScore,
        status: (m.status === 'VERIFIED' ? 'Đã xử lý' : 'Chờ xử lý') as DiagnosisItem['status'],
        symptoms: m.disease.symptoms || '',
        treatment: protocolText,
      };
    });
    setDiagnoses(mockItems);
    setError('');
  };

  const showDetail = async (item: DiagnosisItem) => {
    setDetailLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get<DiagnosisResponseDTO>(`/ai/history/${item.id}`);
      setSelectedItem({
        ...item,
        plantId: data.plantId || item.plantId,
        plantName: data.plantName || item.plantName,
        scientificName: data.scientificName || '',
        image: normalizeImageUrl(data.originalImageUrl) || item.image,
        symptoms: data.symptoms || 'Chưa có thông tin',
        treatment: data.treatmentProtocol || 'Chưa có thông tin',
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  // Link history item with a garden plant
  const handleLinkPlant = async (historyId: number, plantId: number) => {
    try {
      const targetPlant = plants.find((p) => Number(p.id) === Number(plantId));
      await gardenApiService.linkPlantToHistory(historyId, plantId);

      setDiagnoses((prev) =>
        prev.map((d) =>
          d.id === historyId
            ? {
                ...d,
                plantId,
                plantName: targetPlant ? targetPlant.plantName : d.plantName,
              }
            : d
        )
      );

      if (selectedItem && selectedItem.id === historyId) {
        setSelectedItem((prev) =>
          prev
            ? {
                ...prev,
                plantId,
                plantName: targetPlant ? targetPlant.plantName : prev.plantName,
              }
            : null
        );
      }

      window.dispatchEvent(new CustomEvent('garden:plant-updated'));
    } catch (err) {
      console.warn('Không thể liên kết ca chẩn đoán với cây:', err);
    }
  };

  // Xuất danh sách kết quả chẩn đoán ra file Excel (.xlsx)
  const handleExportCsv = () => {
    if (filteredData.length === 0) return;
    setIsExportingCsv(true);
    try {
      const filename = exportUserDiagnosesToExcel(filteredData);

      setExportNotice(
        `Đã xuất thành công ${filteredData.length} ca chẩn đoán ra file Excel (${filename}).`
      );
      setTimeout(() => setExportNotice(null), 4000);
    } catch (err) {
      console.error('Lỗi khi xuất file Excel:', err);
      // Fallback sang CSV nếu thư viện Excel gặp sự cố
      try {
        const csvContent = buildUserDiagnosisCsv(filteredData);
        const filename = buildUserDiagnosisCsvFilename();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
        saveBlob(blob, filename);
        setExportNotice(`Đã xuất ${filteredData.length} ca chẩn đoán ra file CSV (${filename}).`);
        setTimeout(() => setExportNotice(null), 4000);
      } catch {
        setError('Không thể xuất file kết quả chẩn đoán. Vui lòng thử lại.');
      }
    } finally {
      setIsExportingCsv(false);
    }
  };

  // Xuất nhanh 1 phiếu chẩn đoán dạng file văn bản (.txt)
  const handleExportSingleItem = (item: DiagnosisItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const textContent = buildSingleDiagnosisTextReport(item);
      const filename = buildSingleDiagnosisReportFilename(item);
      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
      saveBlob(blob, filename);

      setExportNotice(`Đã xuất phiếu chẩn đoán ca #${item.id} (${item.plantName}).`);
      setTimeout(() => setExportNotice(null), 3000);
    } catch (err) {
      console.error('Lỗi khi xuất phiếu ca chẩn đoán:', err);
    }
  };

  const pageSize = 8;

  // Danh sách các cây/loại cây duy nhất có trong vườn hoặc trong các ca chẩn đoán
  const uniquePlantOptions = useMemo(() => {
    const plantSet = new Map<string, string>();
    plants.forEach((p) => {
      plantSet.set(`plant_${p.id}`, p.plantName);
    });
    diagnoses.forEach((d) => {
      if (
        d.plantId &&
        d.plantName &&
        d.plantName !== 'Chưa gắn với cây' &&
        d.plantName !== 'Chẩn đoán tự do'
      ) {
        plantSet.set(`plant_${d.plantId}`, d.plantName);
      }
    });
    return Array.from(plantSet.entries()).map(([key, name]) => ({
      key,
      name,
    }));
  }, [plants, diagnoses]);

  // Filter diagnoses based on search, plant source/type, and time
  const filteredData = diagnoses.filter((item) => {
    const matchSearch =
      item.plantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.scientificName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.issue.toLowerCase().includes(searchQuery.toLowerCase());

    const isUnlinked =
      !item.plantId ||
      item.plantName === 'Chưa gắn với cây' ||
      item.plantName === 'Chẩn đoán tự do';

    let matchPlant = true;
    if (plantFilter === 'UNLINKED') {
      matchPlant = isUnlinked;
    } else if (plantFilter === 'GARDEN_ALL') {
      matchPlant = !isUnlinked;
    } else if (plantFilter.startsWith('plant_')) {
      const targetPlantId = Number(plantFilter.replace('plant_', ''));
      const targetPlantName = uniquePlantOptions.find((o) => o.key === plantFilter)?.name;
      matchPlant =
        (item.plantId && Number(item.plantId) === targetPlantId) ||
        (Boolean(targetPlantName) &&
          item.plantName.trim().toLowerCase() === targetPlantName!.trim().toLowerCase());
    }

    const now = new Date();
    const cutoff = new Date(now);
    const months = timeFilter === '3_MONTHS' ? 3 : timeFilter === '1_YEAR' ? 12 : 6;
    cutoff.setMonth(cutoff.getMonth() - months);
    const timestamp = item.createdAt ? new Date(item.createdAt).getTime() : NaN;
    const matchTime =
      timeFilter === 'ALL' ||
      (timestamp >= cutoff.getTime() && timestamp <= now.getTime());

    return matchSearch && matchPlant && matchTime;
  });

  // Paginated items
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, currentPage, pageSize]);

  // Thống kê toàn bộ lịch sử, độc lập với bộ lọc của bảng.
  const confidenceValues = diagnoses.flatMap((item) =>
    item.confidence == null ? [] : [item.confidence]
  );
  const averageConfidence = confidenceValues.length
    ? `${(confidenceValues.reduce((sum, value) => sum + value, 0) / confidenceValues.length).toFixed(1)}%`
    : '—';

  const gardenLinkedCount = useMemo(() => {
    return diagnoses.filter(
      (item) =>
        Boolean(item.plantId && item.plantName !== 'Chưa gắn với cây' && item.plantName !== 'Chẩn đoán tự do')
    ).length;
  }, [diagnoses]);

  if (loading) {
    return (
      <div role="status" className="flex flex-col items-center justify-center min-h-[350px] space-y-3">
        <Loader2 aria-hidden="true" className="w-8 h-8 animate-spin text-[#00b074]" />
        <p className="text-xs text-slate-500">Đang tải lịch sử chẩn đoán AI...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-600 shrink-0" />
            <span className="leading-relaxed">
              Không thể kết nối đến máy chủ backend (cổng 8081). Bạn có thể kiểm tra ứng dụng backend hoặc nạp nhanh ca bệnh mẫu để kiểm thử.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadMockData}
              className="px-3.5 py-1.5 rounded-xl bg-[#00b074] hover:bg-[#009b66] text-white font-semibold transition cursor-pointer shadow-2xs"
            >
              Nạp dữ liệu mẫu
            </button>
            <button
              type="button"
              className="px-3.5 py-1.5 rounded-xl border border-amber-300 bg-white hover:bg-amber-100/50 font-semibold text-amber-900 transition cursor-pointer"
              onClick={() => {
                setLoading(true);
                setError('');
                setCurrentPage(1);
                setRetry((v) => v + 1);
              }}
            >
              Thử kết nối lại
            </button>
          </div>
        </div>
      )}

      {/* Thông báo xuất file thành công */}
      {exportNotice && (
        <div
          role="status"
          className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-3 shadow-2xs animate-in fade-in slide-in-from-top-1 duration-200"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="size-4 text-[#00b074] shrink-0" />
            <span className="font-semibold truncate">{exportNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold px-1.5 py-0.5 rounded-md hover:bg-emerald-100 transition-colors cursor-pointer text-sm"
            title="Đóng thông báo"
          >
            &times;
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-2xl shadow-xs border border-emerald-100/70 p-5 sm:p-6 space-y-5">
        <div className="flex items-start sm:items-center justify-between gap-3.5 flex-wrap">
          <div className="flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0 shadow-2xs">
              <Stethoscope className="size-5 text-[#00b074]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#064e3b] tracking-tight">
                Lịch sử chẩn đoán AI
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Theo dõi kết quả nhận diện, mức độ hồi phục và tiếp tục thẩm định lại tiến độ điều trị bệnh.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredData.length === 0 || isExportingCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              title="Xuất danh sách kết quả chẩn đoán ra file Excel (.csv)"
            >
              <FileSpreadsheet className="size-4 text-[#00b074]" />
              <span>{isExportingCsv ? 'Đang xuất…' : `Xuất Excel (${filteredData.length})`}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/my-garden?tab=ai-diagnosis')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00b074] hover:bg-[#009b66] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Activity size={14} />
              <span>Chẩn đoán bệnh mới &rarr;</span>
            </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="bg-[#f3faf5] rounded-xl border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <Clock className="size-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 tracking-tight">
                  {diagnoses.length}
                </span>
                <span className="text-xs font-semibold text-slate-700">lượt chẩn đoán</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Dữ liệu cá nhân</div>
            </div>
          </div>

          <div className="bg-[#f3faf5] rounded-xl border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <Sprout className="size-5 text-[#00b074]" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 tracking-tight">
                  {gardenLinkedCount}
                </span>
                <span className="text-xs font-semibold text-slate-700">cây trong vườn</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Đã gắn vào hồ sơ vườn</div>
            </div>
          </div>

          <div className="bg-[#f3faf5] rounded-xl border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <Percent className="size-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 tracking-tight">
                  {averageConfidence}
                </span>
                <span className="text-xs font-semibold text-slate-700">độ tin cậy trung bình</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Khớp mô hình AI Vision</div>
            </div>
          </div>
        </div>
      </div>

      {/* History Table Card */}
      <div className="bg-white rounded-2xl shadow-xs border border-emerald-100/70 p-5 sm:p-6 space-y-4">
        {/* Table Title & Filter Bar */}
        <div>
          <h2 className="text-lg font-bold text-[#064e3b]">Các lần chẩn đoán của bạn</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Bạn có thể chọn &ldquo;Thẩm định lại&rdquo; để đối chiếu tiến độ phục hồi sau điều trị
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
          {/* Search Input */}
          <div className="relative flex-1">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <Search className="size-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Tìm theo tên cây hoặc vấn đề..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition-all font-light"
            />
          </div>

          {/* Plant Source & Type Dropdown (Thay thế lọc trạng thái cũ) */}
          <div className="relative min-w-[210px]">
            <select
              value={plantFilter}
              aria-label="Lọc theo nguồn cây trồng và loại cây"
              onChange={(e) => {
                setPlantFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-emerald-600 cursor-pointer font-medium"
            >
              <option value="ALL">Tất cả nguồn cây trồng</option>
              <option value="UNLINKED">Cây không có trong vườn (Chẩn đoán tự do)</option>
              <option value="GARDEN_ALL">Tất cả cây trong vườn của tôi</option>
              {uniquePlantOptions.length > 0 && (
                <optgroup label="Cây trồng trong vườn">
                  {uniquePlantOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="absolute right-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none text-slate-400"
            />
          </div>

          {/* Time Filter */}
          <div className="relative">
            <select
              value={timeFilter}
              aria-label="Lọc theo thời gian chẩn đoán"
              onChange={(e) => {
                setTimeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full appearance-none pl-8 pr-9 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-emerald-600 cursor-pointer font-medium"
            >
              <option value="6_MONTHS">6 tháng gần nhất</option>
              <option value="3_MONTHS">3 tháng gần nhất</option>
              <option value="1_YEAR">1 năm qua</option>
              <option value="ALL">Tất cả thời gian</option>
            </select>
            <ChevronDown aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none text-slate-400" />
            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <Calendar className="size-3.5" />
            </div>
          </div>
        </div>

        {/* Responsive Data Table */}
        <div className="overflow-x-auto pt-1">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-emerald-50/50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider border-y border-emerald-100/60">
                <th className="py-3 px-4 rounded-l-xl">Cây trồng</th>
                <th className="py-3 px-4 text-center">Ngày quét</th>
                <th className="py-3 px-4">Vấn đề phát hiện</th>
                <th className="py-3 px-4 text-center">Tin cậy</th>
                <th className="py-3 px-4 text-center rounded-r-xl">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedData.length > 0 ? (
                paginatedData.map((item) => {
                  const isUnlinked =
                    !item.plantId ||
                    item.plantName === 'Chưa gắn với cây' ||
                    item.plantName === 'Chẩn đoán tự do';
                  const linkedPlant = !isUnlinked
                    ? plants.find((plant) => Number(plant.id) === Number(item.plantId))
                    : undefined;
                  const diagnosisImage = normalizeImageUrl(item.image);
                  const displayImage = normalizeImageUrl(linkedPlant?.imageUrl) || diagnosisImage;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* Cây trồng */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            key={`${item.id}-${displayImage}`}
                            src={displayImage || undefined}
                            alt={item.plantName}
                            className="size-11 rounded-xl object-cover border border-emerald-100 shadow-2xs shrink-0"
                            onError={(e) => {
                              const image = e.currentTarget;
                              if (image.dataset.fallback === 'placeholder') return;
                              if (diagnosisImage && displayImage !== diagnosisImage && !image.dataset.fallback) {
                                image.dataset.fallback = 'diagnosis';
                                image.src = diagnosisImage;
                              } else {
                                image.dataset.fallback = 'placeholder';
                                image.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect width="80" height="80" fill="%23f1f5f9"/%3E%3Ctext x="40" y="45" text-anchor="middle" font-size="24" fill="%2394a3b8"%3E?%3C/text%3E%3C/svg%3E';
                              }
                            }}
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 text-xs sm:text-sm truncate">
                              {item.plantName}
                            </div>
                            {isUnlinked ? (
                              <div className="text-[10px] text-amber-600 font-medium flex items-center gap-1 mt-0.5">
                                <Sprout size={11} />
                                <span>Chưa liên kết cây trong vườn</span>
                              </div>
                            ) : (
                              <div className="text-[10px] text-slate-400">
                                Mã hồ sơ #{item.plantId}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Ngày chẩn đoán */}
                      <td className="py-3 px-4 text-slate-600 text-center font-medium whitespace-nowrap text-xs">
                        {item.date}
                      </td>

                      {/* Vấn đề phát hiện */}
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5 text-slate-800 font-semibold text-xs">
                          <AlertTriangle className="size-3.5 text-rose-500 shrink-0" />
                          <span className="truncate max-w-[220px]">{item.issue}</span>
                        </div>
                      </td>

                      {/* Tin cậy */}
                      <td className="py-3 px-4 text-center">
                        <div className="inline-block space-y-1 w-20">
                          <span className="font-bold text-slate-800 text-xs">
                            {item.confidence == null ? '—' : `${item.confidence}%`}
                          </span>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#00b074] h-full rounded-full transition-all duration-500"
                              style={{ width: `${item.confidence ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Thao tác */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={detailLoading}
                            onClick={() => void showDetail(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-xs font-medium text-slate-700 transition-colors cursor-pointer bg-white"
                            title="Xem chi tiết ca bệnh"
                          >
                            <span>Chi tiết</span>
                            <ExternalLink className="size-3 text-slate-400 group-hover:text-emerald-600" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleExportSingleItem(item, e)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-xs font-medium text-slate-700 transition-colors cursor-pointer bg-white"
                            title="Tải phiếu chẩn đoán ca bệnh này (.txt)"
                          >
                            <FileDown className="size-3 text-slate-400 group-hover:text-emerald-600" />
                            <span>Xuất</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const plantParam = item.plantId ? `&plantId=${item.plantId}` : '';
                              navigate(
                                `/my-garden?tab=ai-diagnosis&view=re-evaluation&historyId=${item.id}${plantParam}`
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-colors cursor-pointer"
                            title="Chuyển sang thẩm định tiến độ phục hồi sau điều trị"
                          >
                            <Activity className="size-3.5 text-[#00b074]" />
                            <span>Thẩm định lại</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500 text-xs">
                    <p className="font-medium text-slate-700 mb-2">
                      {error ? 'Không thể tải dữ liệu chẩn đoán từ máy chủ.' : 'Chưa có ca chẩn đoán nào được ghi nhận.'}
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('/my-garden?tab=ai-diagnosis')}
                        className="px-3.5 py-1.5 rounded-xl bg-[#00b074] hover:bg-[#009b66] text-white font-semibold transition cursor-pointer"
                      >
                        Chẩn đoán ngay &rarr;
                      </button>
                      <button
                        type="button"
                        onClick={handleLoadMockData}
                        className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition cursor-pointer"
                      >
                        Nạp ca bệnh mẫu
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-slate-100 text-xs">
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
              <ChevronLeft className="size-3.5" />
              <span>Trước</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`size-7 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentPage === pageNum
                    ? 'bg-[#00b074] text-white shadow-xs'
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
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <DiagnosisDetailModal
        item={selectedItem}
        plants={plants}
        onClose={() => setSelectedItem(null)}
        onLinkPlant={handleLinkPlant}
      />
    </div>
  );
};

export default AIDiagnosisHistoryTab;
