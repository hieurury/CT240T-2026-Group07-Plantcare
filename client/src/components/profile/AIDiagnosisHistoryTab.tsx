import { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { DiagnosisDetailModal, type DiagnosisItem } from './DiagnosisDetailModal';

// Local images
import monsteraImg from '../../assets/plant-guide/monstera.jpg';
import zzPlantImg from '../../assets/plant-guide/zz-plant.jpg';
import snakePlantImg from '../../assets/plant-guide/snake-plant.jpg';
import philodendronImg from '../../assets/plant-guide/philodendron.jpg';
import roseImg from '../../assets/plant-guide/climbing-rose.jpg';

const initialDiagnosisData: DiagnosisItem[] = [
  {
    id: 1,
    plantName: 'Trầu bà lá xẻ',
    scientificName: 'Monstera deliciosa',
    image: monsteraImg,
    date: '28/09/2026',
    issue: 'Đốm lá do nấm',
    confidence: 94,
    status: 'Đã xử lý',
    symptoms: 'Các đốm tròn nâu sẫm viền quầng vàng xuất hiện rải rác trên bề mặt lá già phía dưới.',
    treatment: 'Cắt tỉa lá bệnh, ngừng phun nước lên mặt lá, phun dung dịch vi sinh Nano Bạc hoặc Antracol 2 lần cách nhau 5 ngày.',
  },
  {
    id: 2,
    plantName: 'Cây kim tiền',
    scientificName: 'Zamioculcas zamiifolia',
    image: zzPlantImg,
    date: '21/09/2026',
    issue: 'Vàng lá do úng nước',
    confidence: 89,
    status: 'Cần theo dõi',
    symptoms: 'Cuống lá bị mềm, úng nước, các phiến lá chét ngả sang màu vàng trong suốt.',
    treatment: 'Ngưng tưới nước lập tức, đặt cây nơi thông thoáng gió, xới tơi mặt đất và kiểm tra lỗ thoát nước đáy chậu.',
  },
  {
    id: 3,
    plantName: 'Húng quế',
    scientificName: 'Ocimum basilicum',
    image: 'https://images.unsplash.com/photo-1618164435735-413d3b066c9a?auto=format&fit=crop&w=300&q=80',
    date: '12/09/2026',
    issue: 'Sâu vẽ bùa',
    confidence: 96,
    status: 'Đang điều trị',
    symptoms: 'Xuất hiện các đường ngoằn ngoèo màu trắng bạc do ấu trùng sâu ăn mô diệp lục bên trong biểu bì lá.',
    treatment: 'Ngắt bỏ tiêu hủy lá bị vẽ bùa nặng, xịt dung dịch dầu neem nguyên chất 5ml/lít nước vào buổi chiều tắt nắng.',
  },
  {
    id: 4,
    plantName: 'Lan hồ điệp',
    scientificName: 'Phalaenopsis',
    image: 'https://images.unsplash.com/photo-1566873535350-466d3a95d7eb?auto=format&fit=crop&w=300&q=80',
    date: '30/08/2026',
    issue: 'Thối rễ giai đoạn sớm',
    confidence: 91,
    status: 'Đã xử lý',
    symptoms: 'Đầu rễ bị nhũn nâu đen, giá thể ẩm ướt kéo dài, chóp rễ non bị teo tóp.',
    treatment: 'Gỡ bầu rễ, cắt tỉa phần rễ hỏng bằng kéo sát trùng, bôi keo liền sẹo và thay vỏ thông dớn khô mới.',
  },
  {
    id: 5,
    plantName: 'Cây lưỡi hổ',
    scientificName: 'Dracaena trifasciata',
    image: snakePlantImg,
    date: '18/08/2026',
    issue: 'Cháy mép do nắng gắt',
    confidence: 87,
    status: 'Cần theo dõi',
    symptoms: 'Mép viền vàng bị khô rát, bạc màu chuyển thành mảng giòn nâu xám do phơi nắng trực tiếp buổi trưa.',
    treatment: 'Di dời chậu cây vào khu vực ánh sáng tán xạ dịu nhẹ, phun sương làm mát không gian xung quanh.',
  },
  {
    id: 6,
    plantName: 'Trầu bà thanh xuân',
    scientificName: 'Philodendron bipinnatifidum',
    image: philodendronImg,
    date: '05/08/2026',
    issue: 'Nhện đỏ gây hại',
    confidence: 93,
    status: 'Đã xử lý',
    symptoms: 'Mặt dưới lá có màng tơ mỏng li ti, mặt trên lấm tấm các chấm vàng nhỏ li ti làm lá xỉn màu.',
    treatment: 'Dùng vòi nước xịt mạnh mặt dưới lá, phun dung dịch dầu tỏi ớt sinh học định kỳ 3 ngày/lần.',
  },
  {
    id: 7,
    plantName: 'Hoa hồng leo',
    scientificName: 'Rosa hybrid',
    image: roseImg,
    date: '19/07/2026',
    issue: 'Bệnh phấn trắng',
    confidence: 95,
    status: 'Đã xử lý',
    symptoms: 'Lớp phấn trắng mịn như bột bao phủ đọt non, nụ hoa và lá non làm lá bị quăn queo dị dạng.',
    treatment: 'Tỉa thông thoáng tán lá, phun dung dịch baking soda hoặc chế phẩm sinh học Chitosan trị nấm.',
  },
  {
    id: 8,
    plantName: 'Sen đá ngọc bích',
    scientificName: 'Crassula ovata',
    image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=300&q=80',
    date: '02/07/2026',
    issue: 'Rệp sáp bám nách lá',
    confidence: 90,
    status: 'Đã xử lý',
    symptoms: 'Các đốm bông trắng như sáp bông gòn bám tại kẽ các cuống lá, cây sinh trưởng chậm lại.',
    treatment: 'Dùng tăm bông nhúng cồn 70 độ chấm trực tiếp tiêu diệt rệp sáp, rửa lại bằng nước sạch sau 30 phút.',
  },
];

export const AIDiagnosisHistoryTab: React.FC = () => {
  const [diagnoses, setDiagnoses] = useState<DiagnosisItem[]>(initialDiagnosisData);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('6_MONTHS');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState<DiagnosisItem | null>(null);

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

      return matchSearch && matchStatus;
    });
  }, [diagnoses, searchQuery, statusFilter]);

  // Paginated items
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const handleStatusChange = (id: number, newStatus: DiagnosisItem['status']) => {
    setDiagnoses((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    if (selectedItem && selectedItem.id === id) {
      setSelectedItem((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const statusPillStyle = (status: DiagnosisItem['status']) => {
    switch (status) {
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

  return (
    <div className="space-y-6">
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
                <span className="text-2xl font-bold text-slate-900 tracking-tight">8</span>
                <span className="text-xs font-semibold text-slate-700">lượt chẩn đoán</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Trong 6 tháng gần nhất</p>
            </div>
          </div>

          <div className="bg-[#f3faf5] rounded-[8px] border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-slate-900 tracking-tight">6</span>
                <span className="text-xs font-semibold text-slate-700">lượt đã xử lý</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">75% vấn đề đã ổn định</p>
            </div>
          </div>

          <div className="bg-[#f3faf5] rounded-[8px] border border-emerald-100/80 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100/80">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-slate-900 tracking-tight">92%</span>
                <span className="text-xs font-semibold text-slate-700">độ tin cậy trung bình</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Độ chính xác AI cao</p>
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
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3.5 py-2 rounded-[8px] border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-emerald-600 cursor-pointer font-medium"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="Đã xử lý">Đã xử lý</option>
            <option value="Cần theo dõi">Cần theo dõi</option>
            <option value="Đang điều trị">Đang điều trị</option>
          </select>

          {/* Time Filter */}
          <div className="relative">
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="pl-8 pr-4 py-2 rounded-[8px] border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-emerald-600 cursor-pointer font-medium"
            >
              <option value="6_MONTHS">6 tháng gần nhất</option>
              <option value="3_MONTHS">3 tháng gần nhất</option>
              <option value="1_YEAR">1 năm qua</option>
              <option value="ALL">Tất cả thời gian</option>
            </select>
            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Responsive Data Table */}
        <div className="overflow-x-auto mt-5">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-emerald-50/50 text-[11px] text-center font-semibold text-slate-600 uppercase tracking-wider border-y border-emerald-100/60">
                <th className="py-3 px-4 rounded-l-xl">Cây trồng</th>
                <th className="py-3 px-4">Ngày chẩn đoán</th>
                <th className="py-3 px-4">Vấn đề phát hiện</th>
                <th className="py-3 px-4">Tin cậy</th>
                <th className="py-3 px-4">Trạng thái</th>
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
                            {item.confidence}%
                          </span>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#059669] h-full rounded-full transition-all duration-500"
                              style={{ width: `${item.confidence}%` }}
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
                          onClick={() => setSelectedItem(item)}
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
                    Không tìm thấy kết quả nào phù hợp.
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
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

export default AIDiagnosisHistoryTab;
