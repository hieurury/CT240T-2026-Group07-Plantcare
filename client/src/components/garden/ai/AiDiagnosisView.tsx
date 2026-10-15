import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Camera,
  Check,
  ChevronRight,
  Info,
  Lightbulb,
  Radio,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import cercosporaImg from '../../../assets/plant-guide/cercospora-leaf-spot.jpg';
import powderyMildewImg from '../../../assets/plant-guide/powdery-mildew.jpg';
import rootRotImg from '../../../assets/plant-guide/root-rot.jpg';
import mealybugImg from '../../../assets/plant-guide/mealybug-succulent.jpg';

export const AiDiagnosisView: React.FC = () => {
  const [selectedPlant, setSelectedPlant] = useState('Cây Lan Ý (Phòng khách)');
  const [isSaved, setIsSaved] = useState(false);
  const [feedback, setFeedback] = useState<'helpful' | 'not-helpful' | null>(null);

  const handleSaveToProfile = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Title & Engine status badge */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Chẩn đoán bệnh cây bằng AI
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Tải ảnh lá cây để PlantCare phân tích tình trạng và hỗ trợ nhận diện sâu bệnh bằng công nghệ AI.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#f0f9ff] border border-[#bae6fd] px-3 py-1 text-xs font-semibold text-[#0284c7] shrink-0">
          <Radio size={13} className="text-[#0284c7] animate-pulse" />
          <span>AI Vision Engine v2.4 sẵn sàng</span>
        </div>
      </div>

      {/* 2. Main Two-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Photo Upload & Inspection Box */}
        <div className="lg:col-span-5 space-y-5">
          {/* Box 1: Image container with bounding boxes */}
          <div className="rounded-xl bg-surface p-5 shadow-sm border border-surface-muted/60 space-y-4">
            <div className="flex items-center justify-between border-b border-surface-muted pb-3">
              <div className="flex items-center gap-2">
                <Camera size={15} className="text-primary-600" />
                <h3 className="text-xs sm:text-sm font-bold text-ink">Hình ảnh kiểm tra</h3>
              </div>
              <span className="text-[11px] text-ink-faint">Độ nét cao • 2.4 MB</span>
            </div>

            {/* Bounding box image preview */}
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-black">
              <img
                src={cercosporaImg}
                alt="Kiểm tra đốm lá"
                className="h-full w-full object-cover opacity-90"
              />

              {/* HUD / Scanning Overlay */}
              <div className="absolute inset-4 border border-dashed border-[#38bdf8]/70 rounded-lg pointer-events-none">
                <span className="absolute -top-2.5 left-2 bg-[#0284c7] text-white text-[10px] font-bold px-1.5 py-0.2 rounded">
                  RD1: 84% PHỦ LÁ
                </span>

                {/* Cercospora bounding target box */}
                <div className="absolute top-[28%] left-[28%] size-[44%] border-2 border-[#f43f5e] rounded-md shadow-xs animate-pulse">
                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-danger text-white text-[9px] font-semibold px-1 rounded whitespace-nowrap">
                    VÙNG TỔN THƯƠNG
                  </span>
                </div>
              </div>

              {/* Bottom tag */}
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-black/60 backdrop-blur-xs rounded px-2.5 py-1 text-[11px] text-white">
                <span className="truncate">Bệnh đốm lá do nấm (Fungal Leaf Spot)</span>
                <span className="font-bold text-primary-300">92%</span>
              </div>
            </div>

            {/* File info and change button */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-ink-muted font-medium truncate max-w-[180px]">
                lan_y_dom_nau_01.jpg
              </span>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded bg-surface-muted px-2.5 py-1 text-xs font-semibold text-ink-muted hover:text-ink hover:bg-surface-sunken transition"
              >
                <RefreshCw size={12} />
                <span>Thay ảnh</span>
              </button>
            </div>

            {/* Plant linkage dropdown */}
            <div className="space-y-1.5 pt-2 border-t border-surface-muted">
              <label className="text-xs font-semibold text-ink">
                Liên kết cây trong vườn của bạn
              </label>
              <select
                value={selectedPlant}
                onChange={(e) => setSelectedPlant(e.target.value)}
                className="h-9 w-full rounded-lg border border-surface-muted bg-surface-muted/40 px-3 text-xs font-medium text-ink focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary-200"
              >
                <option value="Cây Lan Ý (Phòng khách)">Cây Lan Ý (Phòng khách)</option>
                <option value="Monstera Deliciosa (Ban công)">Monstera Deliciosa (Ban công)</option>
                <option value="Cây Kim Tiền (Bàn làm việc)">Cây Kim Tiền (Bàn làm việc)</option>
              </select>
              <p className="text-[11px] text-ink-faint leading-snug">
                Gắn kết quả trực tiếp vào sổ tay sức khỏe để tự động cập nhật phác đồ tưới.
              </p>
            </div>

            {/* Run Analysis Button */}
            <button
              type="button"
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-primary-600 active:scale-98"
            >
              <Sparkles size={16} />
              <span>Phân tích bệnh bằng AI →</span>
            </button>
          </div>

          {/* Box 2: Photography Tips */}
          <div className="rounded-xl bg-[#fffdf7] p-5 shadow-sm border border-[#fef08a]/60 space-y-3">
            <h4 className="text-xs sm:text-sm font-bold text-[#854d0e] flex items-center gap-1.5">
              <Lightbulb size={15} className="text-[#ca8a04]" />
              <span>Mẹo chụp ảnh chẩn đoán chuẩn xác</span>
            </h4>

            <ul className="space-y-2 text-xs text-ink-muted leading-relaxed">
              <li className="flex items-start gap-2">
                <Check size={13} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-ink">Ánh sáng tự nhiên:</strong> Chụp gần cửa sổ hoặc ngoài trời, tránh chụp ngược sáng hoặc bóng đổ đậm.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={13} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-ink">Lấy nét vùng đốm bệnh:</strong> Giữ camera cách bề mặt lá từ 15 – 25cm để AI đọc rõ cấu trúc sợi nấm.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={13} className="text-[#ca8a04] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-ink">Chụp cả hai mặt lá:</strong> Sâu bọ và ổ bào tử thường ẩn náu dưới gân lá mặt sát.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Verification Report */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl bg-surface p-5 sm:p-6 shadow-sm border border-danger/20 space-y-5">
            {/* Report Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-muted pb-4">
              <div>
                <span className="text-[11px] font-mono font-semibold text-ink-faint">
                  MÃ PHÂN TÍCH #AI-8839-VN
                </span>
                <h3 className="text-base sm:text-lg font-bold text-ink">
                  BÁO CÁO KIỂM ĐỊNH AI
                </h3>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-danger-bg px-3 py-1 text-xs font-bold text-danger border border-danger/20">
                <ShieldAlert size={13} />
                <span>Nhiễm bệnh</span>
              </span>
            </div>

            {/* Disease Primary Finding Box */}
            <div className="rounded-xl bg-[#fff7f7] border border-danger/20 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-danger uppercase">
                  PHÁT HIỆN BỆNH HẠI
                </span>
                <AlertTriangle size={15} className="text-danger" />
              </div>
              <h4 className="text-base sm:text-lg font-bold text-ink">
                Bệnh Đốm Lá <span className="text-xs font-normal text-ink-muted">(Leaf Spot Disease)</span>
              </h4>
              <p className="text-xs text-danger font-medium">
                Tác nhân: Cercospora spp. & nấm hoại sinh
              </p>
              <p className="text-xs leading-relaxed text-ink-muted pt-1">
                Các đốm hoại tử màu nâu sẫm viền quầng vàng xuất hiện rải rác trên bề mặt lá Lan Ý. Nếu không ngăn chặn, nấm sẽ lan rộng làm khô cháy tán lá và suy kiệt bộ rễ.
              </p>
            </div>

            {/* Confidence Bar */}
            <div className="flex items-center justify-between rounded-lg bg-surface-muted/60 p-3 text-xs">
              <div className="flex items-center gap-2">
                <Bot size={16} className="text-primary-600" />
                <span className="font-semibold text-ink">
                  Độ tin cậy nhận diện AI:
                </span>
                <span className="font-bold text-primary-700">92% (Rất cao)</span>
              </div>
              <span className="text-[11px] text-ink-faint">Khớp 1.420 mẫu bệnh</span>
            </div>

            {/* 3 Impact Stat Boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-lg bg-surface-muted/50 p-2.5">
                <p className="text-[11px] text-ink-faint">Vùng ảnh hưởng</p>
                <p className="font-bold text-ink mt-0.5">Phiến lá & mép lá</p>
                <p className="text-[10px] text-ink-muted">Khoảng 15% diện tích</p>
              </div>

              <div className="rounded-lg bg-surface-muted/50 p-2.5">
                <p className="text-[11px] text-ink-faint">Tốc độ lây lan</p>
                <p className="font-bold text-amber-700 mt-0.5">Nhanh khi ẩm ướt</p>
                <p className="text-[10px] text-ink-muted">Chu kỳ 3-5 ngày</p>
              </div>

              <div className="rounded-lg bg-surface-muted/50 p-2.5">
                <p className="text-[11px] text-ink-faint">Khả năng phục hồi</p>
                <p className="font-bold text-primary-700 mt-0.5">95% (Nếu xử lý sớm)</p>
                <p className="text-[10px] text-ink-muted">Hồi phục sau 10-14 ngày</p>
              </div>
            </div>

            {/* Treatment Protocol (3 Levels) */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs sm:text-sm font-bold text-ink flex items-center gap-1.5">
                <ShieldAlert size={15} className="text-primary-600" />
                <span>Phác đồ xử lý & điều trị chuyên sâu (3 Cấp độ)</span>
              </h4>

              {/* Level 1 */}
              <div className="rounded-lg border border-primary-200 bg-[#fbfefc] p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary-800 text-xs">
                    CẤP 1: BIỆN PHÁP CANH TÁC
                  </span>
                  <span className="rounded bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-800">
                    Ưu tiên số 1 • Làm ngay
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  <strong className="text-ink">Cách ly cây bệnh</strong> khỏi khu vực các cây khác trong phòng khách. Dùng kéo đã tiệt trùng bằng cồn 70° cắt tỉa triệt để các phiến lá đốm nâu hoại tử, gom tiêu hủy rác. <strong className="text-ink">Tạm ngưng phun sương nước lên tán lá</strong>, chỉ tưới nhẹ vào gốc khi đất mặt se khô.
                </p>
              </div>

              {/* Level 2 */}
              <div className="rounded-lg border border-[#bae6fd] bg-[#f0f9ff]/50 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0369a1] text-xs">
                    CẤP 2: BIỆN PHÁP SINH HỌC
                  </span>
                  <span className="rounded bg-[#e0f2fe] px-2 py-0.5 text-[10px] font-bold text-[#0369a1]">
                    An toàn trong nhà
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Phun dung dịch nano bạc nồng độ nhẹ (5ppm) hoặc chế phẩm vi nấm đối kháng <strong className="text-ink">Trichoderma</strong> pha loãng ướt đều 2 mặt lá vào sáng sớm. Lặp lại 2 lần/tuần trong vòng 2 tuần để ức chế mầm bệnh lây lan sang các chồi non.
                </p>
              </div>

              {/* Level 3 */}
              <div className="rounded-lg border border-[#fed7aa] bg-[#fffaf5] p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#c2410c] text-xs">
                    CẤP 3: THUỐC ĐẶC TRỊ ĐỀ XUẤT
                  </span>
                  <span className="rounded bg-[#ffedd5] px-2 py-0.5 text-[10px] font-bold text-[#c2410c]">
                    Trường hợp nặng
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Nếu bệnh tiếp tục lây lan sau 5 ngày: Sử dụng hoạt chất phổ rộng như <strong className="text-ink">Mancozeb</strong> hoặc <strong className="text-ink">Ridomil Gold</strong> theo đúng hướng dẫn của kỹ sư nông nghiệp. Đưa cây ra khu vực thoáng khí (ban công/sân vườn) khi phun thuốc.
                </p>
              </div>

              {/* AI Disclaimer */}
              <div className="flex items-start gap-2 rounded-lg bg-surface-muted/40 p-2.5 text-[11px] text-ink-faint">
                <Info size={13} className="shrink-0 mt-0.5 text-ink-muted" />
                <p className="leading-snug">
                  Lưu ý từ PlantCare: Phân tích AI được huấn luyện dựa trên bộ dữ liệu thị giác thực vật học. Luôn quan sát biểu hiện thực tế của cây và tham khảo ý kiến chuyên gia nếu vết bệnh không thuyên giảm.
                </p>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 border-t border-surface-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={handleSaveToProfile}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#0e3a2f] px-4 text-xs font-semibold text-white transition hover:bg-[#134e3f] active:scale-98"
              >
                {isSaved ? <Check size={14} /> : <Save size={14} />}
                <span>{isSaved ? 'Đã lưu vào hồ sơ cây' : 'Lưu vào hồ sơ'}</span>
              </button>

              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span className="text-[11px]">Kết quả có chính xác?</span>
                <button
                  type="button"
                  onClick={() => setFeedback('helpful')}
                  className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] transition ${
                    feedback === 'helpful'
                      ? 'border-primary-500 bg-primary-50 text-primary-700 font-bold'
                      : 'border-surface-muted hover:bg-surface-muted'
                  }`}
                >
                  <ThumbsUp size={11} />
                  <span>Hữu ích</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeedback('not-helpful')}
                  className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] transition ${
                    feedback === 'not-helpful'
                      ? 'border-danger bg-danger-bg text-danger font-bold'
                      : 'border-surface-muted hover:bg-surface-muted'
                  }`}
                >
                  <ThumbsDown size={11} />
                  <span>Không chính xác</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Section: Similar Disease Cases */}
      <div className="space-y-3.5 pt-2">
        <div>
          <h3 className="text-base font-bold text-ink">Các ca bệnh tương tự</h3>
          <p className="text-xs text-ink-muted">
            Đối chiếu hình thái với các bệnh lý thường gặp khác để loại trừ sai số chẩn đoán.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1 */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 flex flex-col justify-between space-y-3">
            <div>
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-lg bg-surface-muted mb-3">
                <img
                  src={powderyMildewImg}
                  alt="Bệnh Thán Thư"
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2 right-2 rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-bold text-amber-700 shadow-xs">
                  Trùng khớp 78%
                </span>
              </div>
              <h4 className="text-sm font-bold text-ink">Bệnh Thán Thư (Anthracnose)</h4>
              <p className="text-[11px] italic text-ink-faint">Colletotrichum spp.</p>
              <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
                Vết bệnh lõm tròn có vòng đồng tâm đen, mép lá khô quăn queo từ chóp lá tiến dần vào bẹ lá.
              </p>
            </div>

            <div className="pt-2 border-t border-surface-muted flex items-center justify-between text-xs">
              <span className="text-[11px] font-semibold text-amber-700">Cần cắt nước tưới lá</span>
              <button type="button" className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary-700 hover:underline">
                <span>Chi tiết</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 flex flex-col justify-between space-y-3">
            <div>
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-lg bg-surface-muted mb-3">
                <img
                  src={rootRotImg}
                  alt="Vàng lá sinh lý"
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2 right-2 rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-bold text-[#0284c7] shadow-xs">
                  Trùng khớp 64%
                </span>
              </div>
              <h4 className="text-sm font-bold text-ink">Vàng lá sinh lý do ngập úng</h4>
              <p className="text-[11px] italic text-ink-faint">Rối loạn sinh lý rễ</p>
              <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
                Toàn bộ phiến lá vàng ươm đều màu, không có đốm nấm hoại tử; cuống lá mềm rũ do đất bí khí.
              </p>
            </div>

            <div className="pt-2 border-t border-surface-muted flex items-center justify-between text-xs">
              <span className="text-[11px] font-semibold text-[#0284c7]">Thay giá thể tơi xốp</span>
              <button type="button" className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary-700 hover:underline">
                <span>Chi tiết</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* Card 3 */}
          <div className="rounded-xl bg-surface p-4 shadow-sm border border-surface-muted/60 flex flex-col justify-between space-y-3">
            <div>
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-lg bg-surface-muted mb-3">
                <img
                  src={mealybugImg}
                  alt="Thối nhũn gốc"
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2 right-2 rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-bold text-danger shadow-xs">
                  Trùng khớp 51%
                </span>
              </div>
              <h4 className="text-sm font-bold text-ink">Thối nhũn gốc do vi khuẩn</h4>
              <p className="text-[11px] italic text-ink-faint">Erwinia carotovora</p>
              <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
                Gốc thân bị úng nước và bốc mùi chua hôi nhẹ, lá non mới mọc bị vàng nhăn và đứt rời khỏi bẹ.
              </p>
            </div>

            <div className="pt-2 border-t border-surface-muted flex items-center justify-between text-xs">
              <span className="text-[11px] font-semibold text-danger">Xử lý sát khuẩn khẩn cấp</span>
              <button type="button" className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary-700 hover:underline">
                <span>Chi tiết</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiDiagnosisView;
