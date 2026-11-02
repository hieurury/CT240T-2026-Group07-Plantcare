import { useState } from 'react';
import {
  FileSpreadsheet,
  Search,
  ScanEye,
  TrendingUp,
  Clock,
  Flag,
  Calendar,
} from 'lucide-react';
import { mockDiagnoses, mockDiagnosisStats } from '../../../data/mockDiagnoses';
import type { DiagnosisRecord } from '../../../types/ai-diagnosis';
import ConfidenceChart from './ConfidenceChart';
import ReviewDrawer from './ReviewDrawer';
import ExportDiagnosisReportModal from './ExportDiagnosisReportModal';
import reportIcon from '../../../assets/ai-report/icon-report-white.svg';
import { saveBlob } from '../../../utils/download';
import { fetchAllAdminDiagnoses } from '../../../services/aiFeedbackService';
import { buildDiagnosisCsv, buildDiagnosisCsvFilename } from '../../../utils/diagnosisExport';

export interface AIDiagnosisResultsProps {
  initialDiagnoses?: DiagnosisRecord[];
  onReviewSave?: (record: DiagnosisRecord) => void;
  className?: string;
}

export default function AIDiagnosisResults({
  initialDiagnoses = mockDiagnoses,
  onReviewSave,
  className = '',
}: AIDiagnosisResultsProps) {
  const [diagnoses, setDiagnoses] = useState<DiagnosisRecord[]>(initialDiagnoses);
  const [selectedRecord, setSelectedRecord] = useState<DiagnosisRecord | null>(initialDiagnoses[0] || null);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'FEEDBACK' | 'PROCESSED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [plantFilter, setPlantFilter] = useState('ALL');
  const [confidenceFilter, setConfidenceFilter] = useState('ALL');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const selectedDate = '30/09/2026';

  // Filter diagnoses based on activeTab, search, plantFilter, confidenceFilter
  const filteredList = diagnoses.filter((d) => {
    // Tab filtering
    if (activeTab === 'PENDING' && d.status !== 'PENDING_REVIEW') return false;
    if (activeTab === 'FEEDBACK' && d.status !== 'USER_REPORTED_ERROR') return false;
    if (activeTab === 'PROCESSED' && d.status !== 'VERIFIED' && d.status !== 'CORRECTED')
      return false;

    // Search filtering
    const matchesSearch =
      d.diagnosisCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.disease.commonName.toLowerCase().includes(searchQuery.toLowerCase());

    // Plant filter
    const matchesPlant =
      plantFilter === 'ALL' ||
      (d.plantName && d.plantName.toLowerCase().includes(plantFilter.toLowerCase()));

    // Confidence filter
    let matchesConfidence = true;
    if (confidenceFilter === 'LOW') matchesConfidence = d.confidenceScore < 70;
    if (confidenceFilter === 'HIGH') matchesConfidence = d.confidenceScore >= 70;

    return matchesSearch && matchesPlant && matchesConfidence;
  });

  const handleSaveReview = (updated: DiagnosisRecord) => {
    setDiagnoses((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setSelectedRecord(updated);
    if (onReviewSave) {
      onReviewSave(updated);
    }
    alert(`Đã cập nhật trạng thái chẩn đoán cho ca ${updated.diagnosisCode}!`);
  };

  // Xuất toàn bộ chẩn đoán thật từ Backend (GET /admin/ai-diagnoses). Bảng bên dưới vẫn là
  // dữ liệu mẫu nên bộ lọc tab/tìm kiếm của bảng không áp dụng cho file CSV.
  const handleExportExcel = async () => {
    if (isExportingCsv) return;
    setIsExportingCsv(true);
    try {
      const rows = await fetchAllAdminDiagnoses();
      if (rows.length === 0) {
        alert('Không có kết quả chẩn đoán nào để xuất.');
        return;
      }
      const csv = buildDiagnosisCsv(rows);
      saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), buildDiagnosisCsvFilename());
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Không thể xuất file Excel. Vui lòng thử lại.');
    } finally {
      setIsExportingCsv(false);
    }
  };

  const handleExportReport = () => setIsReportModalOpen(true);

  return (
    <div className={`space-y-8 ${className}`}>
      {/* PAGE HEADER & TOP ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Quản lý &bull; 5.732 lượt chẩn đoán trong 30 ngày</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            3.5 Kết quả chẩn đoán
          </h1>
          <p className="text-sm text-slate-600">
            Theo dõi kết quả AI từ người dùng, xem xét các ca độ tin cậy thấp và hiệu chỉnh nhãn.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportExcel}
            disabled={isExportingCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{isExportingCsv ? 'Đang xuất…' : 'Xuất Excel'}</span>
          </button>

          <button
            onClick={handleExportReport}
            className="inline-flex h-10 items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold bg-[#10b981] hover:bg-[#0ea371] text-white shadow-[0px_4px_12px_-2px_rgba(16,185,129,0.3)] transition-colors"
          >
            <img src={reportIcon} alt="" aria-hidden="true" className="h-5 w-4" />
            <span>Báo cáo chẩn đoán</span>
          </button>
        </div>
      </div>

      {/* 4 TOP KPI METRIC CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ScanEye className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {mockDiagnosisStats.totalDiagnoses30d.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 font-medium">Lượt chẩn đoán &bull; 30 ngày</div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {mockDiagnosisStats.averageConfidence}%
            </div>
            <div className="text-xs text-slate-500 font-medium">Độ tin cậy trung bình</div>
          </div>
        </div>

        {/* KPI 3: Pending Review */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-2xl font-black text-amber-600">
              {mockDiagnosisStats.pendingReviewCount}
            </div>
            <div className="text-xs text-slate-500 font-medium">Chờ xem xét (&lt; 70%)</div>
          </div>
        </div>

        {/* KPI 4: User Reported Error */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Flag className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-2xl font-black text-rose-600">
              {mockDiagnosisStats.userReportedErrorCount}
            </div>
            <div className="text-xs text-slate-500 font-medium">Người dùng báo sai</div>
          </div>
        </div>
      </div>

      {/* CHARTS & REVIEW SUMMARY ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Confidence Distribution Chart (7 Cols) */}
        <div className="lg:col-span-7">
          <ConfidenceChart />
        </div>

        {/* Right: Review Summary Card (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900">Kết quả xem xét</h3>
              <span className="text-xs text-slate-500 font-medium">
                {mockDiagnosisStats.reviewSummary.period} &bull;{' '}
                {mockDiagnosisStats.reviewSummary.processedCount} ca đã xử lý
              </span>
            </div>

            {/* Breakdown bars */}
            <div className="space-y-2.5 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">AI đúng</span>
                  <span className="font-bold text-slate-900">
                    {mockDiagnosisStats.reviewSummary.aiCorrect}
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full"
                    style={{
                      width: `${(mockDiagnosisStats.reviewSummary.aiCorrect / 214) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Hiệu chỉnh nhãn</span>
                  <span className="font-bold text-slate-900">
                    {mockDiagnosisStats.reviewSummary.reLabeled}
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-sky-500 h-full rounded-full"
                    style={{
                      width: `${(mockDiagnosisStats.reviewSummary.reLabeled / 214) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Ảnh không hợp lệ</span>
                  <span className="font-bold text-slate-900">
                    {mockDiagnosisStats.reviewSummary.invalidImage}
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-slate-400 h-full rounded-full"
                    style={{
                      width: `${(mockDiagnosisStats.reviewSummary.invalidImage / 214) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Retrain callout */}
            <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-200/80 text-[11px] text-emerald-900 font-medium leading-relaxed">
              &bull;{' '}
              <strong className="font-bold text-emerald-950">
                {mockDiagnosisStats.reviewSummary.retrainQueuedCount} ảnh đã hiệu chỉnh
              </strong>{' '}
              được đưa vào hàng chờ dữ liệu huấn luyện cho phiên bản kế tiếp.
            </div>
          </div>

          {/* Bottom stats */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-500 block">Thời gian xử lý TB</span>
              <span className="text-base font-extrabold text-slate-900">
                {mockDiagnosisStats.reviewSummary.avgProcessingHours} giờ
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Độ chính xác thực tế</span>
              <span className="text-base font-extrabold text-emerald-600">
                {mockDiagnosisStats.reviewSummary.realWorldAccuracyPct}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN DIAGNOSIS LIST & REVIEW DRAWER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Table Column (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Tất cả 5.732
            </button>
            <button
              onClick={() => setActiveTab('PENDING')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'PENDING'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Chờ xem xét 38
            </button>
            <button
              onClick={() => setActiveTab('FEEDBACK')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'FEEDBACK'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Báo sai 12
            </button>
            <button
              onClick={() => setActiveTab('PROCESSED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'PROCESSED'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Đã xử lý
            </button>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Mã chẩn đoán, người dùng..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <select
                value={plantFilter}
                onChange={(e) => setPlantFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
              >
                <option value="ALL">Loại cây: Tất cả</option>
                <option value="Cà chua">Cà chua</option>
                <option value="Xoài">Xoài</option>
                <option value="Lúa">Lúa</option>
                <option value="Bưởi">Bưởi</option>
                <option value="Lan Ý">Lan Ý</option>
                <option value="Cà phê">Cà phê</option>
              </select>

              <select
                value={confidenceFilter}
                onChange={(e) => setConfidenceFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
              >
                <option value="ALL">Độ tin cậy: Tất cả</option>
                <option value="LOW">&lt; 70% (Cần xem xét)</option>
                <option value="HIGH">&ge; 70% (Đạt chuẩn)</option>
              </select>

              <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold text-xs">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedDate}</span>
              </div>
            </div>
          </div>

          {/* Table matching Figma Admin-14 */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3 w-8">
                    <input type="checkbox" className="rounded text-emerald-600" />
                  </th>
                  <th className="py-3 px-3">MÃ &bull; THỜI GIAN</th>
                  <th className="py-3 px-3">NGƯỜI DÙNG</th>
                  <th className="py-3 px-3">KẾT QUẢ AI</th>
                  <th className="py-3 px-3">ĐỘ TIN CẬY</th>
                  <th className="py-3 px-3">TRẠNG THÁI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((row) => {
                  const isSelected = selectedRecord?.id === row.id;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedRecord(row)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-emerald-50/70 font-medium' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3.5 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded text-emerald-600"
                        />
                      </td>

                      {/* Code & Thumbnail */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                            <img
                              src={row.imageUrl}
                              alt="thumb"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{row.diagnosisCode}</div>
                            <div className="text-[11px] text-slate-500">{row.createdAt}</div>
                          </div>
                        </div>
                      </td>

                      {/* User */}
                      <td className="py-3.5 px-3 font-semibold text-slate-800">
                        {row.userName}
                      </td>

                      {/* AI Result */}
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-900">{row.disease.commonName}</div>
                        <div className="text-[11px] text-slate-500">
                          {row.plantName || 'Cây trồng'}
                        </div>
                      </td>

                      {/* Confidence Bar */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                row.confidenceScore >= 70 ? 'bg-emerald-600' : 'bg-rose-500'
                              }`}
                              style={{ width: `${row.confidenceScore}%` }}
                            />
                          </div>
                          <span
                            className={`font-bold ${
                              row.confidenceScore >= 70 ? 'text-slate-700' : 'text-rose-600'
                            }`}
                          >
                            {row.confidenceScore}%
                          </span>
                        </div>
                      </td>

                      {/* Status badge */}
                      <td className="py-3.5 px-3">
                        {row.status === 'PENDING_REVIEW' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            Chờ xem xét
                          </span>
                        )}
                        {row.status === 'USER_REPORTED_ERROR' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                            Báo sai
                          </span>
                        )}
                        {row.status === 'VERIFIED' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Đã xác nhận
                          </span>
                        )}
                        {row.status === 'CORRECTED' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                            Đã hiệu chỉnh
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
            <div>Hiển thị 1-{filteredList.length} trên 5.732 kết quả</div>
            <div className="flex items-center gap-1">
              <button className="px-2.5 py-1 rounded-lg border border-slate-200 bg-emerald-600 text-white font-bold">
                1
              </button>
              <button className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">
                2
              </button>
              <button className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">
                3
              </button>
              <span className="px-1 text-slate-400">...</span>
              <button className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">
                637
              </button>
            </div>
          </div>
        </div>

        {/* Right Drawer (4 Cols) */}
        <div className="lg:col-span-4">
          <ReviewDrawer
            diagnosis={selectedRecord}
            onClose={() => setSelectedRecord(null)}
            onSaveReview={handleSaveReview}
          />
        </div>
      </div>

      <ExportDiagnosisReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </div>
  );
}
