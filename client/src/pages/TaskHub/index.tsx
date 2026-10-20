import { Link } from 'react-router-dom';
import {
  Sprout,
  ScanEye,
  Activity,
  Cpu,
  UploadCloud,
  Clock,
  FileCheck2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export default function TaskHubPage() {
  const tasks = [
    {
      code: '2.1.6',
      title: 'Chẩn đoán AI (AI Plant Doctor)',
      role: 'Giao diện Người dùng (User)',
      badge: 'Trực quan hóa & Khuyến nghị',
      desc: 'Người dùng tải ảnh lá cây, hệ thống quét AI phát hiện mầm bệnh, hiển thị độ tin cậy, đối chiếu ảnh mẫu và đưa ra phác đồ điều trị 3 bước chuẩn BR-27.',
      path: '/my-garden?tab=ai-diagnosis',
      icon: ScanEye,
      color: 'emerald',
      features: [
        'Kéo thả/chụp ảnh lá & chọn cây liên kết trong vườn',
        'Hiệu ứng quét radar AI với 3 bước phân tích',
        'Thước đo độ tin cậy trực quan & Cảnh báo chuẩn BR-26',
        'Phác đồ điều trị 3 bước: Cơ học &bull; Sinh học hữu cơ &bull; Hóa học đặc trị',
        'Lưu vào hồ sơ cây trồng (Chuyển DISEASED theo BR-28)',
        'Báo cáo kết quả sai (Human-in-the-loop feedback)',
      ],
    },
    {
      code: '2.1.7.3',
      title: 'Thẩm định lại bằng AI (Re-evaluation)',
      role: 'Giao diện Người dùng (User)',
      badge: 'Đánh giá phục hồi sau điều trị',
      desc: 'Đối chiếu song song ảnh chẩn đoán ban đầu và ảnh mới sau 11 ngày điều trị. Kết hợp nhật ký chăm sóc 14 ngày để đánh giá chỉ số phục hồi.',
      path: '/my-garden?tab=ai-diagnosis&view=re-evaluation',
      icon: Activity,
      color: 'teal',
      features: [
        'So sánh hình thái trực quan: Trước (Before) vs Sau (After)',
        'Đo lường độ thu hẹp vết bệnh (-88% diện tích)',
        'Tương quan chéo nhật ký tưới nước & phun chế phẩm sinh học',
        'Chỉ số phục hồi sức khỏe (Health Recovery Score 92/100)',
        'Xác nhận chuyển trạng thái cây sang Khỏe mạnh (HEALTHY)',
      ],
    },
    {
      code: '3.4',
      title: 'Huấn luyện AI (AI Model Training)',
      role: 'Giao diện Quản trị viên (Admin)',
      badge: 'Giám sát MLOps thời gian thực',
      desc: 'Theo dõi trực tiếp phiên huấn luyện PlantNet-VN v2.4 (Epoch 34/50), tài nguyên GPU NVIDIA T4, 2 biểu đồ đường độ chính xác và hàm mất mát (loss).',
      path: '/admin/ai-training',
      icon: Cpu,
      color: 'purple',
      features: [
        'Giám sát thời gian thực: Epoch, thời gian còn lại, GPU 87%',
        '2 Biểu đồ đường SVG tương tác: Độ chính xác (%) & Hàm mất mát (Loss)',
        'Terminal Log Console thời gian thực kèm nút Tải log',
        'Tự lưu checkpoint tốt nhất (best_e31.pt)',
        'Quản lý phiên bản mô hình (Model Registry v2.4, v2.3, v2.2, v2.1)',
      ],
    },
    {
      code: '3.4.1',
      title: 'Tải dữ liệu (Dataset Management)',
      role: 'Giao diện Quản trị viên (Admin)',
      badge: 'Quản lý tập tin huấn luyện',
      desc: 'Quản lý 24 tập dữ liệu ảnh lá cây (.zip), xem phân chia train/val/test 70/20/10, biểu đồ nhãn, lưới xem trước 8 ảnh mẫu và kiểm tra chất lượng.',
      path: '/admin/ai-training',
      icon: UploadCloud,
      color: 'blue',
      features: [
        'Bảng danh sách tập tin dữ liệu (lua_dao_on_v3.zip, ...)',
        'Khung chi tiết: Phân chia Train 70% / Val 20% / Test 10%',
        'Biểu đồ phân bố các lớp nhãn bệnh',
        'Lưới xem trước 8 ảnh mẫu lá bệnh',
        'Kiểm tra chất lượng tự động: Kích thước 512x512, trùng lặp, thiếu sáng',
        'Modal tải lên dữ liệu mới & tính toán SHA-256 Checksum',
      ],
    },
    {
      code: '3.4.2',
      title: 'Xem lịch sử phiên huấn luyện',
      role: 'Giao diện Quản trị viên (Admin)',
      badge: 'Lịch sử Training Runs',
      desc: 'Truy vết toàn bộ các đợt huấn luyện trước đây, so sánh siêu tham số (Hyperparameters), kiến trúc mạng, độ chính xác và tải checkpoint weights.',
      path: '/admin/ai-training',
      icon: Clock,
      color: 'indigo',
      features: [
        'Bảng lịch sử các đợt huấn luyện (Run ID, Kiến trúc, Thời lượng)',
        'Đối chiếu Best Val Accuracy, Loss, Macro F1-Score',
        'Xem chi tiết siêu tham số: Batch size, LR, Optimizer, Thiết bị',
        'Tải tệp trọng số Checkpoint (.pt / .onnx)',
      ],
    },
    {
      code: '3.5',
      title: 'Kết quả chẩn đoán (Diagnosis Monitoring)',
      role: 'Giao diện Quản trị viên (Admin)',
      badge: 'Thẩm định chuyên gia & Retraining',
      desc: 'Giám sát 5.732 kết quả chẩn đoán từ người dùng, biểu đồ phân bố độ tin cậy <70% vs >=70%, và Drawer thẩm định chuyên gia Human-in-the-loop.',
      path: '/admin/ai-diagnoses',
      icon: FileCheck2,
      color: 'amber',
      features: [
        'Top 4 KPIs: 5.732 ca quét, 91.2% tin cậy TB, 38 ca chờ, 12 ca báo sai',
        'Biểu đồ phân bố độ tin cậy theo khoảng (<50, 50-59, 60-69, 70-100)',
        'Thẻ tóm tắt kết quả xem xét: 173 AI đúng, 32 hiệu chỉnh, 41 vào retrain',
        'Bảng kết quả chẩn đoán với bộ lọc, search và thumbnail ảnh',
        'Drawer thẩm định chuyên gia (#CD-10492) khoanh vùng vết bệnh',
        'Hiệu chỉnh nhãn đúng & Gửi vào hàng chờ retraining mô hình',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-slate-800 font-sans antialiased py-12 px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* HERO BANNER */}
        <div className="bg-white rounded-3xl p-8 md:p-12 border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-100/60 rounded-full blur-3xl -z-10" />

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <Sprout className="w-4 h-4 text-emerald-600" />
              <span>Dự án PlantCare &bull; CT240 Nguyên lý xây dựng phần mềm (HK1 2026 - 2027)</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Phân hệ Giao diện &bull; Trần Tường Vy
            </h1>

            <p className="text-base text-slate-600 leading-relaxed">
              Thiết kế hoàn chỉnh 6 màn hình giao diện chuyên trách thuộc vị trí{' '}
              <strong className="text-slate-900 font-bold">
                Backend AI (Kỹ sư Huấn luyện mô hình AI &amp; Xử lý Tri thức)
              </strong>{' '}
              dựa trên thiết kế Figma chuẩn và tài liệu phân rã chức năng nhóm.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                6 Nhiệm vụ hoàn thành đầy đủ
              </span>
              <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl">
                <Sparkles className="w-4 h-4 text-purple-600" />
                Khớp 100% Figma &amp; Bảng biểu .xlsx
              </span>
              <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-sky-600" />
                Tuân thủ BR-25, BR-26, BR-27, BR-28
              </span>
            </div>
          </div>
        </div>

        {/* 6 TASKS GRID */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Danh mục 6 màn hình giao diện đã thiết kế
            </h2>
            <span className="text-xs text-slate-500 font-medium">Bấm vào thẻ để trải nghiệm</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => {
              const Icon = task.icon;
              return (
                <div
                  key={task.code}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-black font-mono bg-slate-100 text-slate-800">
                        Task {task.code}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">{task.role}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Icon className="w-6 h-6 stroke-[2.2]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors">
                          {task.title}
                        </h3>
                        <span className="text-[11px] font-bold text-emerald-700">
                          {task.badge}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{task.desc}</p>

                    {/* Features list */}
                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-600">
                      <div className="font-bold text-slate-700 mb-1">Tính năng cốt lõi:</div>
                      {task.features.map((feat, i) => (
                        <div key={i} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-emerald-600 font-bold">&bull;</span>
                          <span dangerouslySetInnerHTML={{ __html: feat }} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <Link
                    to={task.path}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <span>Mở giao diện {task.code}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* QUICK NAVIGATION BUTTONS */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1">
            <h3 className="text-lg font-bold">Khám phá theo vai trò giao diện</h3>
            <p className="text-xs text-slate-400">
              Trải nghiệm luồng tương tác thực tế từ phía Người trồng cây (User) hoặc Quản trị viên (Admin)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/diagnose"
              className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-colors"
            >
              <ScanEye className="w-4 h-4" />
              <span>Giao diện User (2.1.6 &amp; 2.1.7.3)</span>
            </Link>

            <Link
              to="/admin/ai-training"
              className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 border border-white/20 transition-colors"
            >
              <Cpu className="w-4 h-4" />
              <span>Giao diện Admin (3.4 &amp; 3.5)</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
