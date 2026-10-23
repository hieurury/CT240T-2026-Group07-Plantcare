import { useState } from 'react';

export default function NewsletterBanner() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      alert(`Cảm ơn bạn! Đã đăng ký nhận tin với email: ${email}`);
      setEmail('');
    }
  };

  return (
    <section className="py-8">
      <div className="bg-[#059669] rounded-xl p-6 sm:p-8 lg:p-10 shadow-lg text-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
              Cùng xây dựng ngôi nhà tràn ngập<br className="hidden sm:inline" /> sắc xanh
            </h2>
            <p className="text-emerald-100 text-xs sm:text-sm font-normal max-w-lg">
              Đăng ký nhận cẩm nang chăm cây theo mùa và nhắc lịch tưới cây tự động miễn phí qua email mỗi tuần.
            </p>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập địa chỉ email của bạn..."
                className="w-full px-4 py-2.5 rounded-[5px] bg-white text-gray-800 placeholder-gray-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-[5px] bg-[#064e3b] hover:bg-[#043d2e] text-white font-bold text-xs sm:text-sm shrink-0 transition shadow-sm cursor-pointer"
              >
                Đăng ký ngay
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
