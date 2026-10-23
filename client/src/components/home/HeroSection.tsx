import { Link } from 'react-router-dom';
import { Sprout, BookOpen, Sparkles } from 'lucide-react';
import heroImg from '../../assets/homepage-pic.jpg';

export default function HeroSection() {
    return (
        <section className="py-8 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Cột trái */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/70 border border-emerald-200 text-[#064e3b] text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Giải pháp nông nghiệp số 4.0</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#064e3b] tracking-tight leading-[1.2]">
                        Chăm sóc cây dễ dàng hơn cùng 
                        <span className="text-emerald-500"> PlantCare</span>
                    </h1>
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-xl inline-flex">
                        Quản lý cây trồng, theo dõi lịch chăm sóc, cập nhật tình trạng sức khỏe và sử dụng công nghệ AI để hỗ trợ 
                        phát hiện bệnh – tất cả được tích hợp trong một nền tảng trực quan, tiện lợi và dễ sử dụng. Tận hưởng không 
                        gian sống ngập tràn sắc xanh tự nhiên không âu lo.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Link to="/my-garden" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer">
                            <Sprout className="w-4 h-4" />
                            <span>Bắt đầu chăm cây</span>
                        </Link>
                        <Link to="/plant-guide" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200/80 text-[#064e3b] font-semibold text-sm shadow-xs transition-all cursor-pointer">
                            <BookOpen className="w-4 h-4 text-emerald-600" />
                            <span>Khám phá cẩm nang</span>
                        </Link>
                    </div>
                </div>

                {/* Cột phải */}
                <div className="lg:col-span-5 relative">
                    <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-emerald-950/10 border-4 border-white aspect-4/3 sm:aspect-5/4">
                        <img src={heroImg} alt="Vườn cây PlantCare" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent" />
                    </div>
                </div>
            </div>
        </section>
    );
}