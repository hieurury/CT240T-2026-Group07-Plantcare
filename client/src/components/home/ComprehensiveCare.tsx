import { Link } from 'react-router-dom';
import { Layers, Calendar, Stethoscope, BookOpen, ArrowRight } from 'lucide-react';

const features = [
    {
        icon: Layers,
        title: 'Quản lý vườn cây',
        desc: 'Lưu trữ và quản lý thông tin từng loại cây, từ xuất xứ, độ tuổi đến nhu cầu chăm sóc, giúp bạn theo dõi khu vườn dễ dàng và khoa học hơn.',
        linkText: 'Đến vườn cây',
        linkTo: '/my-garden',
    },
    {
        icon: Calendar,
        title: 'Lịch chăm sóc thông minh',
        desc: 'Tự động lên lịch tưới nước, bón phân và thay chậu theo đặc tính từng loại cây, giúp bạn chăm sóc đúng cách và giữ vườn luôn xanh tốt.',
        linkText: 'Chăm sóc cây ngay',
        linkTo: '/my-garden?tab=schedule',
    },
    {
        icon: Stethoscope,
        title: 'Bác sĩ AI cho cây',
        desc: 'Phát hiện sớm dấu hiệu sâu bệnh qua hình ảnh, gợi ý nguyên nhân và hướng xử lý phù hợp để cây luôn khỏe mạnh, phát triển tốt.',
        linkText: 'Chẩn đoán ngay',
        linkTo: '/diagnose',
    },
    {
        icon: BookOpen,
        title: 'Cẩm nang cây trồng',
        desc: 'Khám phá kho tàng kiến thức về cây cối cùng những bí quyết chăm sóc hữu ích dành cho người yêu cây.',
        linkText: 'Tra cứu ngay',
        linkTo: '/plant-guide',
    },
];

export default function ComprehensiveCare(){
    return (
        <section className="py-12">
            <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="text-2xl sm:text-3xl font-black text-[#064e3b] tracking-tight">
                    <span className="text-emerald-500"> PlantCare</span> giúp bạn chăm sóc cây toàn diện
                </h2>
                <p className="text-gray-600 text-xs sm:text-sm mt-2">
                    Tích hợp khoa học thực vật hiện đại và trí tuệ nhân tạo, đồng hành cùng từng mầm xanh trong khu vườn của bạn.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {features.map((item, idx) => (
                    <div key={idx} className="bg-white rounded-xl p-6 border border-emerald-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
                        <div>
                            <div className="w-12 h-12 rounded-xl bg-[#eaf4ec] text-[#064e3b] flex items-center justify-center mb-4">
                                <item.icon className="w-6 h-6 stroke-[2.2]" />
                            </div>
                            <h3 className="font-bold text-base text-[#064e3b] mb-2">{item.title}</h3>
                            <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                        </div>
                        <Link to={item.linkTo} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064e3b] hover:text-emerald-700 mt-4 pt-3 group border-t border-gray-300">
                            <span>{item.linkText}</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                ))}
            </div>
        </section>
    );
}