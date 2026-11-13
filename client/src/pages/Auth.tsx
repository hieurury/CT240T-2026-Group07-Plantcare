import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store';
import { getErrorMessage } from '../services/apiClient';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  HelpCircle,
  Leaf,
  Calendar,
  Sparkles,
  Stethoscope,
  AlertCircle,
  Loader2,
  User,
} from 'lucide-react';
import authPlantsImg from '../assets/auth-plants.jpg';

interface AuthProps {
  defaultTab?: 'signin' | 'signup';
}

export default function Auth({ defaultTab }: AuthProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();

  // Xác định tab mặc định dựa trên prop hoặc URL
  const searchParams = new URLSearchParams(location.search);
  const getInitialTab = (): 'signin' | 'signup' => {
    if (defaultTab) return defaultTab;
    if (searchParams.get('tab') === 'signup' || location.pathname.includes('sign-up')) {
      return 'signup';
    }
    return 'signin';
  };

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>(getInitialTab);

  // Đồng bộ tab nếu defaultTab thay đổi trong cùng một phiên mà không gây cascading render trong useEffect
  const [prevDefaultTab, setPrevDefaultTab] = useState(defaultTab);
  if (defaultTab !== prevDefaultTab) {
    setPrevDefaultTab(defaultTab);
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }

  // State Đăng nhập
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // State Đăng ký
  const [signUpFullName, setSignUpFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const queryFrom = searchParams.get('from');
  const stateFrom = (
    location.state as {
      from?: { pathname?: string; search?: string; hash?: string } | string;
    }
  )?.from;
  // Giữ cả query/hash của trang đích (ví dụ /my-garden?tab=ai-diagnosis từ nút "Chẩn đoán bệnh ngay").
  const stateFromPath =
    typeof stateFrom === 'string'
      ? stateFrom
      : stateFrom?.pathname
        ? `${stateFrom.pathname}${stateFrom.search ?? ''}${stateFrom.hash ?? ''}`
        : undefined;
  const from = queryFrom || stateFromPath || '/my-garden';

  const isExpired = Boolean(
    (location.state as { expired?: boolean })?.expired ||
    searchParams.get('expired') === 'true'
  );

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu');
      return;
    }

    try {
      setIsSubmitting(true);
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!signUpFullName.trim() || !signUpEmail.trim() || !signUpPassword) {
      setError('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
      return;
    }

    if (signUpPassword.length < 6) {
      setError('Mật khẩu cần ít nhất 6 ký tự');
      return;
    }

    if (signUpPassword !== signUpConfirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    if (!agreeTerms) {
      setError('Vui lòng đồng ý với Điều khoản và Chính sách');
      return;
    }

    try {
      setIsSubmitting(true);
      await register({
        fullName: signUpFullName.trim(),
        email: signUpEmail.trim(),
        password: signUpPassword,
      });
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen lg:h-screen lg:overflow-hidden w-full flex flex-col lg:flex-row bg-[#EDFBF1] antialiased selection:bg-emerald-500 selection:text-emerald-900"
      style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}
    >
      {/* CỘT TRÁI: BANNER */}
      <div className="w-full lg:w-[48%] xl:w-[45%] lg:h-screen lg:max-h-screen bg-[#e6f4ea] p-6 lg:p-8 xl:p-10 flex flex-col relative overflow-hidden border-b lg:border-b-0 lg:border-r border-gray-300">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 rounded-full bg-emerald-200/40 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-60 h-60 rounded-full bg-emerald-300/30 blur-2xl pointer-events-none" />

        {/* Logo & Badge */}
        <div className="flex items-center justify-between relative z-10 shrink-0 max-w-md xl:max-w-lg mx-auto w-full">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 group-hover:bg-emerald-700 transition">
              <Leaf className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#064e3b]">
              Plant<span className="text-emerald-700">Care</span>
            </span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-emerald-300/80 text-[#064e3b] text-xs font-semibold shadow-xs backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Nền tảng sinh học AI</span>
          </div>
        </div>

        {/* Tiêu đề lớn & Thẻ tính năng căn giữa hoàn hảo */}
        <div className="flex-1 flex flex-col justify-center py-4 relative z-10 max-w-md xl:max-w-lg mx-auto w-full">
          <h1 className="text-2xl sm:text-3xl xl:text-[38px] font-black text-[#064e3b] tracking-tight leading-[1.2] mb-3">
            Chăm cây dễ dàng hơn<br />
            <span className="text-emerald-700"> cùng PlantCare</span>
          </h1>

          <p className="text-[#064e3b]/80 text-xs sm:text-sm leading-relaxed mb-4 font-normal">
            Theo dõi sức khỏe, quản lý lịch chăm sóc và phát hiện bệnh cây bằng AI với độ chính xác cao ngay tại khu vườn của bạn.
          </p>

          <div className="flex flex-col gap-2 mb-4 items-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 border border-emerald-300/70 text-[#064e3b] text-xs font-medium shadow-xs">
              <Leaf className="w-3.5 h-3.5 text-emerald-600" />
              <span>Quản lý hơn 50+ loài cây</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 border border-emerald-300/70 text-[#064e3b] text-xs font-medium shadow-xs">
              <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
              <span>Chẩn đoán bệnh bằng AI một cách tức thì</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 border border-emerald-300/70 text-[#064e3b] text-xs font-medium shadow-xs">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Nhắc nhở chăm sóc thông minh</span>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-lg shadow-emerald-950/10 border border-emerald-200/60 h-36 xl:h-44 w-full group">
            <img
              src={authPlantsImg}
              alt="Cây cảnh trong nhà"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-linear-to-t from-emerald-950/40 via-transparent to-transparent opacity-60" />
          </div>
        </div>
      </div>

      {/* CỘT PHẢI: FORM CARD */}
      <div className="w-full lg:w-[52%] xl:w-[55%] lg:h-screen lg:max-h-screen flex flex-col justify-between p-4 sm:p-6 lg:p-6 xl:p-8 relative lg:overflow-hidden">
        {/* Điều hướng trên card */}
        <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-[#064e3b] mb-2 xl:mb-3 max-w-122.5 mx-auto w-full shrink-0">
          <Link to="/" className="flex items-center gap-1.5 text-[#064e3b] hover:opacity-80 transition font-medium">
            <ArrowLeft className="w-4 h-4 text-[#064e3b]" />
            <span>Về trang chủ</span>
          </Link>

          <a href="mailto:support@plantcare.vn"
            className="flex items-center gap-1.5 text-[#064e3b] hover:opacity-80 transition hover:underline">
            <HelpCircle className="w-4 h-4 text-[#064e3b]" />
            <span>Hỗ trợ kỹ thuật</span>
          </a>
        </div>

        {/* Card Form Sign In / Sign Up */}
        <div className="max-w-122.5 w-full mx-auto bg-white rounded-2xl xl:rounded-b-xl border border-gray-300 p-5 sm:p-6 xl:p-7 my-auto">
          <div className="bg-[#eaf4ec] p-1 rounded-xl relative grid grid-cols-2 text-xs sm:text-sm font-semibold mb-3.5 xl:mb-4 select-none">
            <div
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-xs transition-all duration-300 ease-in-out pointer-events-none"
              style={{ left: activeTab === 'signin' ? '4px' : 'calc(50%)' }}
            />

            <button type="button" onClick={() => {setActiveTab('signin');setError(null);}}
              className={`relative z-10 py-1.5 rounded-lg text-center font-bold transition-colors duration-200 cursor-pointer ${
              activeTab === 'signin' ? 'text-[#064e3b]' : 'text-[#064e3b]/60 hover:text-[#064e3b]'}`}>
              Đăng nhập
            </button>

            <button type="button" onClick={() => {setActiveTab('signup'); setError(null);}}
              className={`relative z-10 py-1.5 rounded-lg text-center font-bold transition-colors duration-200 cursor-pointer ${
              activeTab === 'signup' ? 'text-[#064e3b]' : 'text-[#064e3b]/60 hover:text-[#064e3b]'}`}>
              Đăng ký
            </button>
          </div>

          <div className="mb-3.5 xl:mb-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#064e3b] tracking-tight transition-all">
              {activeTab === 'signin' ? 'Chào mừng trở lại! 🌱' : 'Tạo tài khoản mới! 🌿'}
            </h2>
            <p className="text-[#064e3b] text-xs sm:text-sm mt-0.5 opacity-80">
              {activeTab === 'signin'
                ? 'Đăng nhập để tiếp tục chăm sóc khu vườn của bạn.'
                : 'Bắt đầu hành trình chăm sóc khu vườn xanh cùng PlantCare.'}
            </p>
          </div>

          {/* Thông báo phiên làm việc hết hạn (chỉ khi đang ở tab đăng nhập) */}
          {activeTab === 'signin' && isExpired && !error && (
            <div className="mb-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-2 text-amber-800 text-xs animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span className="leading-snug">
                Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục vào khu vườn.
              </span>
            </div>
          )}

          {/* Thông báo lỗi nếu có */}
          {error && (
            <div className="mb-3 p-2.5 bg-red-50/90 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1 leading-snug">{error}</div>
            </div>
          )}

          {/* Form Đăng nhập */}
          {activeTab === 'signin' ? (
            <form onSubmit={handleSignInSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#064e3b] mb-1">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#064e3b]/60">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm text-[#064e3b] placeholder:text-[14px] placeholder:text-[#064e3b]/40 bg-gray-50/50 border border-gray-200 rounded-[8px] focus:bg-white focus:border-[#064e3b] focus:ring-2 focus:ring-[#064e3b]/20 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-[#064e3b]">
                    Mật khẩu
                  </label>
                  <a href="#" onClick={(e) => {e.preventDefault(); 
                    alert('Vui lòng liên hệ quản trị viên qua email hỗ trợ để thiết lập lại mật khẩu.');}}
                    className="text-xs font-medium text-[#064e3b] hover:underline">
                    Quên mật khẩu?
                  </a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#064e3b]/60">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="w-full pl-10 pr-10 py-2 text-xs sm:text-sm text-[#064e3b] placeholder:text-[14px] placeholder:text-[#064e3b]/40 bg-gray-50/50 border border-gray-200 rounded-[8px] focus:bg-white focus:border-[#064e3b] focus:ring-2 focus:ring-[#064e3b]/20 focus:outline-none transition"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#064e3b]/60 hover:text-[#064e3b] cursor-pointer">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#064e3b]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-[#064e3b] focus:ring-[#064e3b] border-gray-300 accent-[#064e3b] cursor-pointer"
                  />
                  <span className="text-[#064e3b]">Ghi nhớ đăng nhập trên thiết bị này</span>
                </label>
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full py-2.5 px-4 bg-[#064e3b] hover:bg-[#043d2e] active:scale-[0.99] text-white font-semibold rounded-[8px] shadow-md shadow-[#064e3b]/20 transition-all duration-200 flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-60 cursor-pointer">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  <>
                    <span>Đăng nhập vào vườn cây</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Form Đăng ký */
            <form onSubmit={handleSignUpSubmit} className="space-y-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#064e3b] mb-0.5">
                  Họ và tên
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#064e3b]/60">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={signUpFullName}
                    onChange={(e) => setSignUpFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full pl-10 pr-4 py-1.5 text-xs sm:text-sm text-[#064e3b] placeholder:text-[13px] placeholder:text-[#064e3b]/40 bg-gray-50/50 border border-gray-200 rounded-[8px] focus:bg-white focus:border-[#064e3b] focus:ring-2 focus:ring-[#064e3b]/20 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#064e3b] mb-0.5">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#064e3b]/60">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-1.5 text-xs sm:text-sm text-[#064e3b] placeholder:text-[13px] placeholder:text-[#064e3b]/40 bg-gray-50/50 border border-gray-200 rounded-[8px] focus:bg-white focus:border-[#064e3b] focus:ring-2 focus:ring-[#064e3b]/20 focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#064e3b] mb-0.5">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#064e3b]/60">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      required
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Ít nhất 6 ký tự"
                      className="w-full pl-10 pr-8 py-1.5 text-xs sm:text-sm text-[#064e3b] placeholder:text-[13px] placeholder:text-[#064e3b]/40 bg-gray-50/50 border border-gray-200 rounded-[8px] focus:bg-white focus:border-[#064e3b] focus:ring-2 focus:ring-[#064e3b]/20 focus:outline-none transition"
                    />
                    <button type="button" onClick={() => setShowSignUpPassword(!showSignUpPassword)} className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#064e3b]/60 hover:text-[#064e3b] cursor-pointer">
                      {showSignUpPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#064e3b] mb-0.5">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#064e3b]/60">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={signUpConfirmPassword}
                      onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu"
                      className="w-full pl-10 pr-8 py-1.5 text-xs sm:text-sm text-[#064e3b] placeholder:text-[13px] placeholder:text-[#064e3b]/40 bg-gray-50/50 border border-gray-200 rounded-[8px] focus:bg-white focus:border-[#064e3b] focus:ring-2 focus:ring-[#064e3b]/20 focus:outline-none transition"
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#064e3b]/60 hover:text-[#064e3b] cursor-pointer">
                      {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#064e3b]">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-[#064e3b] focus:ring-[#064e3b] border-gray-300 accent-[#064e3b] cursor-pointer"
                  />
                  <span className="text-[#064e3b]">Đồng ý với Điều khoản &amp; Chính sách</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-[#064e3b] hover:bg-[#043d2e] active:scale-[0.99] text-white font-semibold rounded-[8px] shadow-md shadow-[#064e3b]/20 transition-all duration-200 flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang tạo tài khoản...</span>
                  </>
                ) : (
                  <>
                    <span>Tạo tài khoản miễn phí</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Dòng phân cách "Hoặc tiếp tục với" */}
          <div className="relative my-3 xl:my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#064e3b]/15" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-[#064e3b] font-medium">Hoặc tiếp tục với</span>
            </div>
          </div>

          {/* Nút Social Login */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => alert('Chức năng đăng nhập Google đang được phát triển!')}
              className="flex items-center justify-center gap-2 py-2 px-3 bg-white hover:bg-[#eaf4ec]/40 border border-emerald-200/80 rounded-xl text-xs font-semibold text-[#064e3b] shadow-2xs transition active:scale-[0.98] cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.97 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => alert('Chức năng đăng nhập Apple đang được phát triển!')}
              className="flex items-center justify-center gap-2 py-2 px-3 bg-white hover:bg-[#eaf4ec]/40 border border-emerald-200/80 rounded-xl text-xs font-semibold text-[#064e3b] shadow-2xs transition active:scale-[0.98] cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current text-[#064e3b]" viewBox="0 0 170 170">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.67-7.81-11.96-14.34-6.41-9.67-11.49-20.73-15.23-33.17-3.74-12.44-5.61-24.16-5.61-35.16 0-14.34 3.6-26.39 10.8-36.14 7.2-9.75 16.27-14.7 27.21-14.86 4.93 0 10.46 1.34 16.59 4.02 6.13 2.68 10.23 4.08 12.3 4.2 2.3-.23 6.64-1.7 13.02-4.42 6.38-2.72 11.83-3.95 16.34-3.69 13.91.75 24.89 5.86 32.94 15.34-11.83 7.18-17.61 17.06-17.34 29.64.25 10.14 4.14 18.66 11.66 25.56 7.52 6.9 16.63 10.74 27.34 11.53-2.3 7.02-5.11 14.18-8.43 21.49zM119.22 31.84c0-7.39 2.63-14.3 7.89-20.74 5.26-6.44 11.85-10.45 19.78-12.04.14 1.25.21 2.36.21 3.33 0 7.39-2.73 14.33-8.19 20.82-5.46 6.49-12.18 10.37-20.15 11.64-.13-1-.21-2-.21-3.01z" />
              </svg>
              <span>Apple</span>
            </button>
          </div>

          {/* Chuyển đổi giữa Đăng nhập / Đăng ký ở chân form */}
          <div className="mt-3 xl:mt-4 text-center text-xs text-[#064e3b]">
            {activeTab === 'signin' ? (
              <>
                Chưa có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signup');
                    setError(null);
                  }}
                  className="font-bold text-[#064e3b] underline cursor-pointer hover:opacity-80"
                >
                  Đăng ký ngay
                </button>
              </>
            ) : (
              <>
                Đã có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signin');
                    setError(null);
                  }}
                  className="font-bold text-[#064e3b] underline cursor-pointer hover:opacity-80"
                >
                  Đăng nhập ngay
                </button>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-2 xl:mt-3 pt-3 border-t border-[#064e3b]/10 max-w-122.5 mx-auto w-full text-center text-[11px] text-[#064e3b]/70 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
          <div>© 2026 PlantCare Việt Nam. Bảo mật và an toàn.</div>
          <div className="flex items-center gap-2 text-[#064e3b]">
            <span className="hover:underline cursor-pointer">Chính sách bảo mật</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer">Điều khoản</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer">Liên hệ</span>
          </div>
        </div>
      </div>
    </div>
  );
}
