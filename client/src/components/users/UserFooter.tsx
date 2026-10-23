import { Link } from 'react-router-dom';
import { Leaf, Phone, Mail, MapPin } from 'lucide-react';

export default function UserFooter() {
  return (
    <footer className="bg-white border-t border-emerald-100 text-slate-700 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-3">
            <Link to="/" className="flex items-center gap-2.5 w-fit">
              <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                <Leaf className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-xl font-bold tracking-tight text-[#064e3b]">
                Plant<span className="text-emerald-600">Care</span>
              </span>
            </Link>

            <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed max-w-sm">
              Nền tảng ứng dụng trí tuệ nhân tạo giúp người dùng nhận diện, chẩn đoán bệnh và theo dõi sức khỏe cây trồng. Với các công cụ chăm sóc thông minh, PlantCare hỗ trợ quản lý vườn cây hiệu quả, tối ưu quy trình chăm sóc và góp phần xây dựng không gian sống xanh.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-[#064e3b] tracking-wider uppercase">
              Điều hướng
            </h4>
            <ul className="space-y-2.5 text-[13px] sm:text-sm">
              <li>
                <Link to="/" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link to="/my-garden" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Vườn cây của tôi
                </Link>
              </li>
              <li>
                <Link to="/plant-guide" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Cẩm nang cây trồng
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Tài khoản
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-[#064e3b] tracking-wider uppercase">
              Chính sách &amp; Điều khoản
            </h4>
            <ul className="space-y-2.5 text-[13px] sm:text-sm">
              <li>
                <Link to="#" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link to="#" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link to="#" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Quy định bảo vệ dữ liệu
                </Link>
              </li>
              <li>
                <a href="mailto:support@plantcare.vn" className="text-slate-600 hover:text-emerald-700 transition-colors">
                  Hỗ trợ kỹ thuật
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-[#064e3b] tracking-wider uppercase">
              Thông tin liên hệ
            </h4>

            <div className="space-y-2.5 text-[13px] sm:text-sm text-slate-600">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Hotline: <strong>1900 6868</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                <a href="mailto:support@plantcare.vn" className="hover:text-emerald-700 hover:underline">
                  support@plantcare.vn
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-snug">Đại học Cần Thơ, Đ. 3 Tháng 2, Ninh Kiều, Cần Thơ</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1.5">
              <a
                href="#"
                target="_blank"
                rel="noreferrer"
                title="Facebook"
                className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-600 text-slate-500 hover:text-white border border-slate-200 flex items-center justify-center transition-all shadow-2xs"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="#"
                target="_blank"
                rel="noreferrer"
                title="YouTube"
                className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-600 text-slate-500 hover:text-white border border-slate-200 flex items-center justify-center transition-all shadow-2xs"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href="https://github.com/hieurury/CT240T-2026-Group07-Plantcare"
                target="_blank"
                rel="noreferrer"
                title="GitHub"
                className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-emerald-600 text-slate-500 hover:text-white border border-slate-200 flex items-center justify-center transition-all shadow-2xs"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            © 2026 PlantCare. Đề tài CT240 - Nhóm 07.
          </div>
        </div>
      </div>
    </footer>
  );
}
