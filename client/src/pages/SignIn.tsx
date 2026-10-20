import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../store";
import { getErrorMessage } from "../services/apiClient";
import { Leaf, LogIn, Lock, Mail, AlertCircle, Loader2 } from "lucide-react";

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Đường dẫn muốn quay lại sau khi đăng nhập thành công (nếu có)
  const searchParams = new URLSearchParams(location.search);
  const queryFrom = searchParams.get("from");
  const stateFrom = (
    location.state as { from?: { pathname?: string } | string }
  )?.from;
  const from =
    queryFrom ||
    (typeof stateFrom === "string" ? stateFrom : stateFrom?.pathname) ||
    "/my-garden";

  const isExpired = Boolean(
    (location.state as { expired?: boolean })?.expired ||
    searchParams.get("expired") === "true",
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu");
      return;
    }

    try {
      setIsSubmitting(true);
      const authResponse = await login({ email: email.trim(), password });
      const isAdmin = authResponse.role.trim().toUpperCase().replace(/^ROLE_/, '') === 'ADMIN';
      const isDefaultUserDestination =
        from === '/' || from === '/my-garden' || from.startsWith('/my-garden?');
      const destination =
        isAdmin && isDefaultUserDestination
          ? "/admin"
          : from;
      navigate(destination, { replace: true });
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-teal-50/40 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-emerald-900/5 border border-emerald-100/80 p-8 space-y-6">
        {/* Header / Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
            <Leaf className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Đăng Nhập PlantCare
          </h1>
          <p className="text-sm text-slate-500">
            Truy cập khu vườn số và quản lý lịch trình chăm sóc cây trồng của
            bạn
          </p>
        </div>

        {/* Thông báo phiên làm việc hết hạn */}
        {isExpired && !error && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-3 text-amber-800 text-sm animate-in fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
            <span className="leading-snug">
              Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục vào
              khu vườn.
            </span>
          </div>
        )}

        {/* Thông báo lỗi nếu có */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200/80 flex items-start gap-3 text-red-700 text-sm animate-in fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* Form đăng nhập */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Mật khẩu
              </label>
            </div>
            <div className="relative">
              <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium text-sm shadow-md shadow-emerald-600/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang xử lý đăng nhập...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Đăng Nhập</span>
              </>
            )}
          </button>
        </form>

        {/* Footer chuyển sang Sign Up */}
        <div className="pt-2 border-t border-slate-100 text-center text-sm text-slate-500">
          Chưa có tài khoản?{" "}
          <Link
            to="/sign-up"
            className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
          >
            Đăng ký tài khoản mới
          </Link>
        </div>
      </div>
    </div>
  );
}
