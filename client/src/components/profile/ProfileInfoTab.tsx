import { authStore } from '../../store/authStore';
import { useState, useRef } from 'react';
import { Camera, Mail, User as UserIcon, Phone, Calendar, Lock, Save, Sprout, CheckCircle2, Stethoscope, Flame, ArrowRight, TrendingUp, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../services/apiClient';
import { profileService, imageUrl, type ProfileStats } from '../../services/profileService';
import type { User } from '../../types/auth';

interface ProfileInfoTabProps {
  user: User | null;
  onUpdateUser: (updatedData: Partial<User>) => Promise<void>;
  stats: ProfileStats | null;
  onNavigateToAiHistory: () => void;
}

export const ProfileInfoTab: React.FC<ProfileInfoTabProps> = ({
  user,
  onUpdateUser,
  stats,
  onNavigateToAiHistory,
}) => {
  const initialName = user?.fullName || '';
  const initialPhone = user?.phone || '';
  const email = user?.email || '';
  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'Chưa có thông tin';

  const [fullName, setFullName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const avatarUrl = imageUrl(user?.avatar_url);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [previousUser, setPreviousUser] = useState(user);
  if (user !== previousUser) {
    setPreviousUser(user);
    setFullName(user?.fullName || '');
    setPhone(user?.phone || '');
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Chỉ nhận ảnh JPG, PNG, WebP tối đa 5 MB.'); return;
    }
    setBusy(true); setError(''); setSavedSuccess(false);
    try {
      const updated = await profileService.uploadAvatar(file);
      authStore.updateUser(updated);
      setSavedSuccess(true);
    } catch (error) { setError(getErrorMessage(error)); }
    finally { setBusy(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setSavedSuccess(false);
    try {
      await onUpdateUser({ fullName: fullName.trim(), phone: phone.trim() });
      setSavedSuccess(true);
    } catch (error) { setError(getErrorMessage(error)); }
    finally { setBusy(false); }
  };

  const handleCancel = () => {
    setFullName(initialName);
    setPhone(initialPhone);
  };

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="text-rose-700 bg-rose-50 p-4 rounded-lg">{error}</p>}
      {/* Pop-up Toast Alert */}
      {savedSuccess && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-3 bg-white border border-emerald-200 shadow-xl shadow-emerald-950/10 px-4 py-3 rounded-2xl text-slate-800 transition-all duration-300 animate-in slide-in-from-top-4 fade-in">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <div className="text-xs font-bold text-emerald-900">Cập nhật thông tin cá nhân thành công!</div>
          </div>
          <button
            type="button"
            onClick={() => setSavedSuccess(false)}
            className="ml-3 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Card 1: Avatar Header */}
      <div className="bg-white rounded-[8px] shadow-xs border border-emerald-100/70 p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative group shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-emerald-100 shadow-xs"
              />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-emerald-100/70 border-2 border-emerald-200/80 text-emerald-800 flex flex-col items-center justify-center font-bold text-2xl shadow-xs">
                {fullName ? fullName.trim().split(' ').pop()?.charAt(0).toUpperCase() : <UserIcon className="w-10 h-10 text-emerald-600" />}
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} disabled={busy} accept="image/jpeg,image/png,image/webp" className="hidden" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-[#064e3b] tracking-tight">
                {fullName || 'Hồ sơ cá nhân'}
              </h1>
            </div>

            <div className="flex items-center gap-2 text-slate-500 text-xs sm:text-sm mt-1.5">
              <Mail className="w-4 h-4 text-slate-400" />
              <span>{email}</span>
            </div>

            <div className="mt-3">
              <button
                type="button"
                disabled={busy} onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-100/80 hover:bg-emerald-200/80 text-emerald-900 text-xs font-semibold transition-colors cursor-pointer border border-emerald-200/70"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-800" />
                <span>Thay đổi ảnh đại diện</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Thông tin cá nhân (Form) */}
      <div className="bg-white rounded-[8px] shadow-xs border border-emerald-100/70 p-6">
        <div>
          <h2 className="text-lg font-bold text-[#064e3b]">Thông tin cá nhân</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Cập nhật hồ sơ cá nhân và phương thức liên hệ
          </p>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Họ và tên <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Nhập họ và tên..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 text-sm text-slate-800 font-medium placeholder-slate-400 outline-none transition-all" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Email</label>
              </div>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input type="email" value={email} disabled
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed outline-none select-none font-medium" />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Số điện thoại <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="Nhập số điện thoại..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 text-sm text-slate-800 font-medium placeholder-slate-400 outline-none transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ngày tham gia
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <input type="text" value={joinDate} disabled
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed outline-none select-none font-medium" />
              </div>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={busy} onClick={handleCancel}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit" disabled={busy}
              className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#043d2e] text-white text-xs sm:text-sm font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Lưu thay đổi</span>
            </button>
          </div>
        </form>
      </div>

      {/* Card 3: Hoạt động làm vườn của tôi */}
      <div className="bg-white rounded-[8px] shadow-xs border border-emerald-100/70 p-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#064e3b]">Hoạt động làm vườn của tôi</h2>
            </div>
          </div>

          <Link
            to="/my-garden?tab=diary"
            className="text-xs font-bold text-emerald-800 hover:text-emerald-900 inline-flex items-center gap-1 transition-colors group"
          >
            <span>Xem nhật ký chăm sóc</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {/* Cây đang quản lý */}
          <div className="bg-[#f3faf5] border border-emerald-100/80 rounded-2xl p-4 flex flex-col justify-between transition-all hover:shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shadow-xs">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold text-slate-900 tracking-tight">{stats?.plants ?? '—'}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Cây đang quản lý</div>
            </div>
          </div>

          {/* Lần hoàn thành chăm sóc */}
          <div className="bg-[#f3faf5] border border-emerald-100/80 rounded-2xl p-4 flex flex-col justify-between transition-all hover:shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold text-slate-900 tracking-tight">{stats?.careLogs ?? '—'}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Lần hoàn thành chăm sóc</div>
            </div>
          </div>

          {/* Lần chẩn đoán AI */}
          <button
            type="button"
            onClick={onNavigateToAiHistory}
            className="bg-[#f3faf5] border border-emerald-100/80 rounded-2xl p-4 flex flex-col justify-between text-left transition-all hover:shadow-xs hover:border-emerald-300 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shadow-xs">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold text-slate-900 tracking-tight">{stats?.diagnoses ?? '—'}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Lần chẩn đoán AI</div>
            </div>
          </button>

          {/* Ngày chăm cây liên tục */}
          <div className="bg-[#f3faf5] border border-emerald-100/80 rounded-2xl p-4 flex flex-col justify-between transition-all hover:shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shadow-xs">
              <Flame className="w-5 h-5 text-amber-600" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold text-slate-900 tracking-tight">{stats?.streak ?? '—'}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Ngày chăm cây liên tục</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileInfoTab;
