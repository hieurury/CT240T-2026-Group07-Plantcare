import { Link } from 'react-router-dom';
import { ArrowRight, Droplets, Sparkles, Scissors, ShieldAlert } from 'lucide-react';
import guide1 from '../../assets/plant-guide/monstera.jpg';
import guide2 from '../../assets/plant-guide/philodendron.jpg';
import guide3 from '../../assets/plant-guide/climbing-rose.jpg';
import guide4 from '../../assets/plant-guide/mealybug-succulent.jpg';

const articles = [
  {
    icon: Droplets,
    title: 'Tưới nước đúng cách',
    desc: "Dạy bảo 'ngón tay trỏ' kiểm tra độ ẩm đất sâu 3cm trước khi tưới nhằm ngăn ngừa thối rễ.",
    readDetail: 'Xem chi tiết',
    img: guide1,
  },
  {
    icon: Sparkles,
    title: 'Bón phân định kỳ',
    desc: 'Hiểu rõ chu kỳ sinh trưởng theo mùa để bổ sung vi lượng hữu cơ đúng liều lượng.',
    readDetail: 'Xem chi tiết',
    img: guide2,
  },
  {
    icon: Scissors,
    title: 'Cắt tỉa tạo tán',
    desc: 'Loại bỏ các cành già yếu, mở rộng không gian đón sáng trung tâm tán cây.',
    readDetail: 'Xem chi tiết',
    img: guide3,
  },
  {
    icon: ShieldAlert,
    title: 'Phòng bệnh sinh học',
    desc: 'Sử dụng các loại dung dịch gừng tỏi ớt lên men và nấm đối kháng Trichoderma.',
    readDetail: 'Xem chi tiết',
    img: guide4,
  },
];

export default function DailyCareGuides() {
  return (
    <section className="py-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#064e3b] tracking-tight mt-1">
            Cẩm nang hữu ích mỗi ngày
          </h2>
        </div>
        <Link to="/plant-guide" className="text-xs font-bold text-[#064e3b] hover:text-emerald-700 flex items-center gap-1 group hover:underline">
          <span>Xem tất cả bài viết</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {articles.map((item, idx) => (
          <div key={idx} className="bg-white rounded-2xl overflow-hidden border border-emerald-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="relative h-44 overflow-hidden">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-sm text-[#064e3b] mb-1.5 group-hover:text-emerald-700 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{item.desc}</p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
              <span>{item.readDetail}</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-all" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
