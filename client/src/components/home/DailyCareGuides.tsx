import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  getPlantGuideDetailPath,
  PLANT_GUIDE_PATH,
} from '../../constants/plantGuide';
import useFeaturedGuides from '../../hooks/useFeaturedGuides';

const FEATURED_COUNT = 4;

const GRID_CLASS = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5';

function GuideCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-white rounded-2xl overflow-hidden border border-emerald-100 shadow-sm animate-pulse"
    >
      <div className="h-44 bg-emerald-50" />
      <div className="p-4 space-y-2">
        <div className="h-4 w-3/4 rounded bg-emerald-50" />
        <div className="h-3 w-full rounded bg-emerald-50" />
        <div className="h-3 w-2/3 rounded bg-emerald-50" />
      </div>
    </div>
  );
}

export default function DailyCareGuides() {
  const { state, retry } = useFeaturedGuides(FEATURED_COUNT);

  return (
    <section className="py-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#064e3b] tracking-tight mt-1">
            Cẩm nang hữu ích mỗi ngày
          </h2>
        </div>
        <Link to={PLANT_GUIDE_PATH} className="text-xs font-bold text-[#064e3b] hover:text-emerald-700 flex items-center gap-1 group hover:underline">
          <span>Xem tất cả bài viết</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {state.phase === 'loading' && (
        <div className={GRID_CLASS} role="status" aria-label="Đang tải cẩm nang">
          {Array.from({ length: FEATURED_COUNT }, (_, index) => (
            <GuideCardSkeleton key={index} />
          ))}
        </div>
      )}

      {state.phase === 'error' && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-100 bg-white p-8 text-center text-sm text-gray-600"
        >
          <p className="font-semibold text-[#b91c1c]">{state.message}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#10b981] px-[18px] text-sm font-semibold text-white hover:bg-[#0e9f6e]"
          >
            Thử lại
          </button>
        </div>
      )}

      {state.phase === 'ready' && state.items.length === 0 && (
        <p className="rounded-2xl border border-emerald-100 bg-white p-8 text-center text-sm text-gray-500">
          Chưa có cẩm nang nào để hiển thị.
        </p>
      )}

      {state.phase === 'ready' && state.items.length > 0 && (
        <div className={GRID_CLASS}>
          {state.items.map((item) => (
            <Link
              key={item.id}
              to={getPlantGuideDetailPath(item.id)}
              aria-label={`Xem cẩm nang: ${item.title}`}
              className="bg-white rounded-2xl overflow-hidden border border-emerald-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-44 overflow-hidden bg-[#e2f2e8]">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-sm text-[#064e3b] mb-1.5 group-hover:text-emerald-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{item.summary}</p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                <span>Xem chi tiết</span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
