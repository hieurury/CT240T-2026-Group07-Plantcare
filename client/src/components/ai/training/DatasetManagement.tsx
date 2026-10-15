import { useState } from 'react';
import {
  UploadCloud,
  Search,
  CheckCircle2,
  FileArchive,
  Download,
} from 'lucide-react';
import { mockDatasetFiles } from '../../../data/mockTrainingData';
import type { DatasetFile } from '../../../types/ai-training';
import FileDetailDrawer from './FileDetailDrawer';
import UploadModal from './UploadModal';

export interface DatasetManagementProps {
  initialDatasets?: DatasetFile[];
  onFileSelect?: (file: DatasetFile) => void;
  className?: string;
}

export default function DatasetManagement({
  initialDatasets = mockDatasetFiles,
  onFileSelect,
  className = '',
}: DatasetManagementProps) {
  const [datasetList, setDatasetList] = useState<DatasetFile[]>(initialDatasets);
  const [selectedFile, setSelectedFile] = useState<DatasetFile | null>(initialDatasets[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [plantTypeFilter, setPlantTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Filter datasets
  const filteredDatasets = datasetList.filter((f) => {
    const matchesSearch =
      f.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.diseaseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.plantType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlant = plantTypeFilter === 'ALL' || f.plantType === plantTypeFilter;
    const matchesStatus = statusFilter === 'ALL' || f.status === statusFilter;
    return matchesSearch && matchesPlant && matchesStatus;
  });

  const handleSelectFile = (file: DatasetFile) => {
    setSelectedFile(file);
    if (onFileSelect) onFileSelect(file);
  };

  const handleUploadSuccess = (newFile: DatasetFile) => {
    setDatasetList((prev) => [newFile, ...prev]);
    setSelectedFile(newFile);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* SECTION HEADER & QUICK ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileArchive className="w-5 h-5 text-emerald-600" />
            <span>3.4.1 Quản lý tập tin dữ liệu huấn luyện (Datasets)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Tải lên, kiểm tra chất lượng và phân chia tập train/val/test các tập tin ảnh lá cây (.zip)
          </p>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-200 transition-all self-start sm:self-auto"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Tải lên tập dữ liệu mới</span>
        </button>
      </div>

      {/* MAIN CONTENT: TABLE + DETAIL DRAWER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Table Area (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          {/* Search & Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên tập tin, nhãn bệnh..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <select
                value={plantTypeFilter}
                onChange={(e) => setPlantTypeFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
              >
                <option value="ALL">Loại cây: Tất cả</option>
                <option value="Lúa">Lúa</option>
                <option value="Xoài">Xoài</option>
                <option value="Cà chua">Cà chua</option>
                <option value="Bưởi">Bưởi</option>
                <option value="Cà phê vối">Cà phê vối</option>
                <option value="Lan Ý">Lan Ý</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
              >
                <option value="ALL">Trạng thái: Tất cả</option>
                <option value="VERIFIED">Đã xác thực</option>
                <option value="PROCESSING">Đang xử lý</option>
                <option value="LABEL_ERROR">Lỗi nhãn</option>
              </select>
            </div>
          </div>

          {/* Datasets Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3">TẬP TIN</th>
                  <th className="py-3 px-3">NHÃN / LOẠI CÂY</th>
                  <th className="py-3 px-3 text-right">SỐ ẢNH</th>
                  <th className="py-3 px-3">TRẠNG THÁI</th>
                  <th className="py-3 px-3 text-right">THAO TÁC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDatasets.map((file) => {
                  const isSelected = selectedFile?.id === file.id;
                  return (
                    <tr
                      key={file.id}
                      onClick={() => handleSelectFile(file)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-emerald-50/60 font-medium' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      {/* File info */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <FileArchive
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          />
                          <div>
                            <div className="font-bold text-slate-900">{file.fileName}</div>
                            <div className="text-[11px] text-slate-500">
                              {file.fileSize} &bull; {file.uploadedAt}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Label / Plant */}
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-800">{file.diseaseName}</div>
                        <div className="text-[11px] text-slate-500">{file.plantType}</div>
                      </td>

                      {/* Image count */}
                      <td className="py-3.5 px-3 text-right font-bold text-slate-800">
                        {file.totalImages > 0 ? file.totalImages.toLocaleString() : '—'}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3">
                        {file.status === 'VERIFIED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Đã xác thực
                          </span>
                        )}
                        {file.status === 'PROCESSING' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-spin" />
                            Đang xử lý {file.progress}%
                          </span>
                        )}
                        {file.status === 'LABEL_ERROR' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60">
                            Lỗi nhãn dữ liệu
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            alert(`Đang tải xuống tệp dữ liệu ${file.fileName}`);
                          }}
                          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                          title="Tải xuống tệp .zip"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination note */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
            <div>
              Hiển thị <strong>{filteredDatasets.length}</strong> trên{' '}
              <strong>{datasetList.length}</strong> tập tin
            </div>
          </div>
        </div>

        {/* Right Side Drawer (4 Cols) */}
        <div className="lg:col-span-4">
          <FileDetailDrawer
            file={selectedFile}
            onClose={() => setSelectedFile(null)}
          />
        </div>
      </div>

      {/* Upload Modal (Task 3.4.1) */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={handleUploadSuccess}
      />
    </div>
  );
}
