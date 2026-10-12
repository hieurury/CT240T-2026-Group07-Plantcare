interface PottedPlantProps {
  plantName: string;
  className?: string;
  size?: number;
}

export default function PottedPlantIllustration({
  plantName,
  className = '',
  size = 110,
}: PottedPlantProps) {
  const name = plantName.toLowerCase();

  // Xác định loại cây tượng trưng dựa theo tên
  let type: 'snake' | 'zz' | 'monstera' | 'fiddle' | 'lily' | 'generic' = 'generic';
  if (name.includes('hổ') || name.includes('snake')) {
    type = 'snake';
  } else if (name.includes('tiền') || name.includes('zz')) {
    type = 'zz';
  } else if (name.includes('trầu') || name.includes('monstera') || name.includes('bà')) {
    type = 'monstera';
  } else if (name.includes('bàng') || name.includes('fig')) {
    type = 'fiddle';
  } else if (name.includes('lan') || name.includes('lily')) {
    type = 'lily';
  }

  return (
    <div
      style={{ width: size, height: size * 1.25 }}
      className={`relative flex flex-col items-center justify-end select-none ${className}`}
    >
      <svg
        viewBox="0 0 100 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
      >
        {/* === TÁN CÂY THEO LOẠI === */}
        {type === 'snake' && (
          // Cây Lưỡi Hổ (lá dài vươn thẳng)
          <g className="origin-bottom transition-transform duration-300 group-hover:-translate-y-1">
            {/* Lá sau */}
            <path
              d="M38 90 C36 50 42 20 44 8 C47 20 50 50 48 90 Z"
              fill="#065f46"
            />
            <path
              d="M58 90 C62 55 60 25 56 12 C52 25 50 55 52 90 Z"
              fill="#047857"
            />
            {/* Lá giữa & trước */}
            <path
              d="M48 90 C45 40 50 15 52 5 C55 15 58 40 55 90 Z"
              fill="#10b981"
            />
            <path
              d="M32 90 C28 65 32 40 38 25 C40 40 38 65 36 90 Z"
              fill="#047857"
            />
            <path
              d="M66 90 C70 65 68 40 62 26 C60 40 62 65 64 90 Z"
              fill="#34d399"
            />
            {/* Sọc lá vàng nhạt */}
            <path d="M51 20 Q52 45 52 75" stroke="#d1fae5" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M43 30 Q44 55 45 75" stroke="#a7f3d0" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        )}

        {type === 'zz' && (
          // Cây Kim Tiền (cuống vươn dài với các cặp lá bóng)
          <g className="origin-bottom transition-transform duration-300 group-hover:-translate-y-1">
            {/* Cuống */}
            <path d="M42 90 Q40 55 35 25" stroke="#065f46" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 90 Q50 50 50 15" stroke="#047857" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M58 90 Q62 55 68 30" stroke="#065f46" strokeWidth="3" strokeLinecap="round" />

            {/* Các cặp lá tròn bầu */}
            <ellipse cx="48" cy="22" rx="6" ry="10" transform="rotate(-25 48 22)" fill="#10b981" />
            <ellipse cx="55" cy="24" rx="6" ry="10" transform="rotate(25 55 24)" fill="#34d399" />
            <ellipse cx="46" cy="40" rx="7" ry="11" transform="rotate(-30 46 40)" fill="#047857" />
            <ellipse cx="56" cy="42" rx="7" ry="11" transform="rotate(30 56 42)" fill="#10b981" />
            <ellipse cx="45" cy="60" rx="8" ry="12" transform="rotate(-35 45 60)" fill="#065f46" />
            <ellipse cx="57" cy="62" rx="8" ry="12" transform="rotate(35 57 62)" fill="#047857" />

            {/* Nhánh phụ trái */}
            <ellipse cx="32" cy="35" rx="5" ry="9" transform="rotate(-40 32 35)" fill="#10b981" />
            <ellipse cx="39" cy="42" rx="5" ry="9" transform="rotate(20 39 42)" fill="#34d399" />
            {/* Nhánh phụ phải */}
            <ellipse cx="64" cy="40" rx="5" ry="9" transform="rotate(-20 64 40)" fill="#047857" />
            <ellipse cx="70" cy="45" rx="5" ry="9" transform="rotate(40 70 45)" fill="#10b981" />
          </g>
        )}

        {type === 'monstera' && (
          // Cây Trầu Bà / Monstera (tán lá xoè rộng)
          <g className="origin-bottom transition-transform duration-300 group-hover:-translate-y-1">
            <path d="M50 90 Q40 60 25 45" stroke="#065f46" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 90 Q50 55 52 35" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 90 Q62 62 76 50" stroke="#065f46" strokeWidth="3" strokeLinecap="round" />

            {/* Lá to giữa */}
            <path
              d="M52 35 C38 25 42 5 54 8 C66 10 68 28 52 35 Z"
              fill="#10b981"
            />
            <circle cx="50" cy="20" r="2" fill="#d1fae5" />
            <circle cx="56" cy="24" r="2" fill="#d1fae5" />

            {/* Lá xoè trái */}
            <path
              d="M25 45 C12 38 15 20 28 20 C40 20 38 40 25 45 Z"
              fill="#047857"
            />
            {/* Lá xoè phải */}
            <path
              d="M76 50 C90 42 88 24 74 24 C62 25 64 46 76 50 Z"
              fill="#065f46"
            />
            {/* Lá non mọc thấp */}
            <path
              d="M38 70 C30 65 32 55 40 55 C48 55 46 68 38 70 Z"
              fill="#34d399"
            />
          </g>
        )}

        {type === 'fiddle' && (
          // Cây Bàng Singapore (lá to hình đàn violin)
          <g className="origin-bottom transition-transform duration-300 group-hover:-translate-y-1">
            <path d="M50 90 L50 25" stroke="#064e3b" strokeWidth="4" strokeLinecap="round" />

            <path
              d="M50 25 C36 12 64 12 50 25 Z"
              fill="#10b981"
            />
            {/* Các phiến lá gân to */}
            <path
              d="M50 35 C28 26 24 44 48 40 Z"
              fill="#047857"
            />
            <path
              d="M50 42 C72 32 76 50 52 46 Z"
              fill="#10b981"
            />
            <path
              d="M50 56 C26 48 22 68 48 60 Z"
              fill="#065f46"
            />
            <path
              d="M50 62 C74 54 78 74 52 68 Z"
              fill="#047857"
            />
          </g>
        )}

        {type === 'lily' && (
          // Cây Lan Ý (lá xanh mướt với bông hoa trắng vươn cao)
          <g className="origin-bottom transition-transform duration-300 group-hover:-translate-y-1">
            {/* Lá rủ */}
            <path d="M48 90 Q30 65 20 60 Q32 75 48 90" fill="#065f46" />
            <path d="M52 90 Q70 65 80 60 Q68 75 52 90" fill="#047857" />
            <path d="M48 90 Q40 50 34 38 Q46 55 48 90" fill="#10b981" />
            <path d="M52 90 Q60 52 66 40 Q56 55 52 90" fill="#047857" />

            {/* Cành hoa trắng */}
            <path d="M50 90 Q50 40 52 16" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
            {/* Cánh hoa Lan Ý trắng muốt */}
            <path
              d="M52 16 C46 8 58 4 54 18 Z"
              fill="#ffffff"
              stroke="#a7f3d0"
              strokeWidth="0.8"
            />
            {/* Nhị hoa vàng/xanh nhạt */}
            <line x1="52" y1="14" x2="52" y2="8" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {type === 'generic' && (
          // Cây bụi nhỏ / cây cảnh thanh lịch mặc định
          <g className="origin-bottom transition-transform duration-300 group-hover:-translate-y-1">
            <path d="M50 90 Q42 65 30 50" stroke="#065f46" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M50 90 Q50 60 50 35" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 90 Q58 65 70 52" stroke="#065f46" strokeWidth="2.5" strokeLinecap="round" />

            <circle cx="50" cy="30" r="12" fill="#10b981" />
            <circle cx="34" cy="46" r="10" fill="#047857" />
            <circle cx="66" cy="48" r="10" fill="#065f46" />
            <circle cx="50" cy="48" r="11" fill="#34d399" />
          </g>
        )}

        {/* === ĐẤT VÀ MIỆNG CHẬU === */}
        <ellipse cx="50" cy="90" rx="26" ry="6" fill="#3f5f54" />
        <ellipse cx="50" cy="91" rx="24" ry="4" fill="#20382f" />

        {/* === THÂN CHẬU CÂY GỐM CERAMIC HIỆN ĐẠI === */}
        {/* Mặt trước chậu */}
        <path
          d="M24 90 L30 120 C31 123 35 125 50 125 C65 125 69 123 70 120 L76 90 Z"
          fill="#ffffff"
        />
        {/* Viền vành chậu */}
        <ellipse cx="50" cy="90" rx="26" ry="5" fill="#f0fdf4" stroke="#a7f3d0" strokeWidth="1" />

        {/* Dải hoạ tiết màu xanh ngọc bích thương hiệu (#047857) trên thân chậu */}
        <path
          d="M27 102 L29 110 C36 112 64 112 71 110 L73 102 C65 104 35 104 27 102 Z"
          fill="#d1fae5"
        />
        <circle cx="50" cy="106" r="2.5" fill="#047857" />

        {/* Đĩa lót đáy chậu */}
        <ellipse cx="50" cy="125" rx="22" ry="3.5" fill="#e4efe9" stroke="#c7dbd1" strokeWidth="0.8" />
        {/* Bóng đổ nhẹ dưới đáy */}
        <ellipse cx="50" cy="127" rx="24" ry="2.5" fill="rgb(32 56 47 / 0.12)" />
      </svg>
    </div>
  );
}
