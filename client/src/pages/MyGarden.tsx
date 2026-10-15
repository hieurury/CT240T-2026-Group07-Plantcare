import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { gardenService, getCurrentUserId, type Plant } from '../services/myGraden';
import PottedPlantIllustration from '../components/garden/PottedPlantIllustration';
import PlantDetailModal from '../components/garden/PlantDetailModal';
import {
  CalendarDays,
  CircleCheck,
  ChevronDown,
  ChevronUp,
  Droplet,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
  Sprout,
  X,
} from '../components/ui/Icons';

export default function MyGarden() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'garden' | 'grid' | 'list'>('garden');

  // Trạng thái expand đóng/mở thanh công cụ tìm kiếm & layout bên trên (mặc định mở)
  const [isToolsExpanded, setIsToolsExpanded] = useState<boolean>(true);

  // Cây đang được hover để hiển thị popover nổi
  const [hoveredPlant, setHoveredPlant] = useState<Plant | null>(null);
  // Vị trí mở popover: 'left' hoặc 'right'
  const [popoverSide, setPopoverSide] = useState<'left' | 'right'>('right');
  // Cây đang mở modal chi tiết
  const [modalPlant, setModalPlant] = useState<Plant | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const gardenAreaRef = useRef<HTMLDivElement>(null);
  // Timer duy trì hiển thị khi chuột di chuyển giữa chậu và popover, chống khựng
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Tải danh sách cây
  const fetchPlants = async () => {
    try {
      setLoading(true);
      setError(null);
      const userId = getCurrentUserId();
      const data = await gardenService.getUserPlants(userId);
      setPlants(data);
    } catch (err: unknown) {
      console.error('Lỗi khi tải vườn cây:', err);
      setError('Không thể tải danh sách cây trồng. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  // Lọc cây theo từ khóa tìm kiếm (đã bỏ bộ lọc vị trí theo yêu cầu)
  const filteredPlants = useMemo(() => {
    return plants.filter((plant) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        plant.plantName.toLowerCase().includes(q) ||
        (plant.location && plant.location.toLowerCase().includes(q)) ||
        (plant.notes && plant.notes.toLowerCase().includes(q))
      );
    });
  }, [plants, searchQuery]);

  // Xử lý khi hover vào chậu cây để xác định hướng popover (trái hay phải)
  const handlePlantMouseEnter = (plant: Plant, e: React.MouseEvent<HTMLDivElement>) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const isRightHalf = rect.left + rect.width / 2 > window.innerWidth / 2;
    // Nếu nằm bên nửa phải màn hình thì mở popover sang bên trái, ngược lại mở sang phải
    setPopoverSide(isRightHalf ? 'left' : 'right');
    setHoveredPlant(plant);
  };

  // Giữ lại 200ms grace period khi rời chuột để di chuyển sang popover mượt mà, không bị khựng/tắt
  const handlePlantMouseLeave = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setHoveredPlant(null);
    }, 200);
  };

  // Khi chuột đã vào vùng popover thì giữ nguyên trạng thái hiển thị
  const handlePopoverMouseEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  // Hiệu ứng GSAP staggered entrance cho các chậu cây
  useGSAP(
    () => {
      if (!loading && filteredPlants.length > 0 && gardenAreaRef.current) {
        gsap.from('.garden-pot-node', {
          opacity: 0,
          scale: 0.88,
          y: 24,
          duration: 0.4,
          ease: 'back.out(1.4)',
          stagger: 0.05,
          clearProps: 'opacity,transform',
        });
      }
    },
    { scope: containerRef, dependencies: [loading, filteredPlants.length, viewMode] }
  );

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8">
      {/* TIÊU ĐỀ & THANH ĐIỀU HƯỚNG CHÍNH */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              Vườn cây của tôi
            </h1>
            <span className="rounded bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-800">
              {filteredPlants.length} chậu
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Rê chuột vào từng chậu cây để xem chi tiết và lịch chăm sóc
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Nút thêm cây mới */}
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded bg-primary-500 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-primary-600 hover:shadow-md active:bg-primary-700"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Thêm cây</span>
          </button>
        </div>
      </div>

      {/* THANH CÔNG CỤ TÌM KIẾM & LỰA CHỌN LAYOUT */}
      <div className="mb-8 flex justify-end">
        <div
          className={`flex items-center gap-3 rounded bg-surface p-2 sm:p-2.5 shadow-sm transition-all duration-300 ${
            isToolsExpanded ? 'w-full' : 'w-auto'
          }`}
        >
          {isToolsExpanded && (
            /* THANH TÌM KIẾM - CHỈ XUẤT HIỆN KHI MỞ RỘNG (HÌNH 1) */
            <div className="relative flex-1 animate-in fade-in duration-200">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm chậu cây..."
                className="h-10 w-full rounded bg-surface-muted pl-9 pr-8 text-sm text-ink shadow-inset transition placeholder:text-ink-faint focus:bg-surface focus:outline-none focus:shadow-focus"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-2.5 flex items-center text-ink-faint hover:text-ink"
                  aria-label="Xóa tìm kiếm"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}

          {/* CỤM LỰA CHỌN LAYOUT KÈM NÚT MŨI TÊN (HÌNH 1 & HÌNH 2) */}
          <div className="inline-flex rounded bg-surface-muted p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('garden')}
              className={`flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition ${
                viewMode === 'garden'
                  ? 'bg-surface text-primary-600 shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
              title="Giao diện khu vườn chậu cây"
            >
              <Sprout size={16} />
              <span className="hidden sm:inline">Khu vườn</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex size-8 items-center justify-center rounded-sm transition ${
                viewMode === 'grid'
                  ? 'bg-surface text-primary-600 shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
              title="Dạng thẻ"
              aria-label="Chế độ xem lưới"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`flex size-8 items-center justify-center rounded-sm transition ${
                viewMode === 'list'
                  ? 'bg-surface text-primary-600 shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
              title="Dạng danh sách"
              aria-label="Chế độ xem danh sách"
            >
              <List size={16} />
            </button>

            {/* Nút đóng / mở thanh tìm kiếm */}
            <button
              type="button"
              onClick={() => setIsToolsExpanded(!isToolsExpanded)}
              className="flex size-8 items-center justify-center rounded-sm text-ink-muted transition hover:bg-surface hover:text-ink"
              title={isToolsExpanded ? 'Thu gọn thanh tìm kiếm' : 'Mở rộng thanh tìm kiếm'}
              aria-label={isToolsExpanded ? 'Thu gọn thanh tìm kiếm' : 'Mở rộng thanh tìm kiếm'}
            >
              {isToolsExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* THÔNG BÁO LỖI NẾU CÓ */}
      {error && (
        <div className="mb-6 flex items-center justify-between rounded bg-danger-bg p-4 shadow-sm">
          <p className="text-sm font-medium text-danger">{error}</p>
          <button
            type="button"
            onClick={fetchPlants}
            className="h-8 rounded bg-surface px-3 text-xs font-medium text-ink shadow-sm transition hover:bg-surface-muted"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* TRẠNG THÁI LOADING (4 CỘT) */}
      {loading && (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 py-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center p-4">
              <div className="pc-skeleton mb-3 h-32 w-24 rounded-lg" />
              <div className="pc-skeleton mb-1.5 h-4 w-20 rounded-sm" />
              <div className="pc-skeleton h-3 w-16 rounded-sm" />
            </div>
          ))}
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. GIAO DIỆN KHU VƯỜN CHẬU CÂY: 4 CÂY / HÀNG, POPOVER GỌN*/}
      {/* ======================================================== */}
      {!loading && !error && viewMode === 'garden' && (
        <div ref={gardenAreaRef} className="py-4">
          {filteredPlants.length === 0 ? (
            /* TRẠNG THÁI RỖNG */
            <div className="flex flex-col items-center justify-center rounded-lg bg-surface px-4 py-16 text-center shadow-sm">
              <span className="mb-4 grid size-12 place-items-center rounded bg-primary-50 text-primary-600">
                <Sprout size={24} />
              </span>
              <h3 className="text-base font-semibold text-ink">
                {plants.length === 0 ? 'Vườn của bạn chưa có chậu cây nào' : 'Không tìm thấy chậu cây phù hợp'}
              </h3>
              <p className="mt-1 max-w-sm text-xs text-ink-muted">
                {plants.length === 0
                  ? 'Hãy thêm cây đầu tiên vào khu vườn của bạn để bắt đầu chăm sóc.'
                  : 'Hãy thử tìm kiếm với tên hoặc từ khóa khác.'}
              </p>
            </div>
          ) : (
            /* LƯỚI 4 CHẬU CÂY / HÀNG TRÊN MÀN HÌNH DESKTOP */
            <div className="grid grid-cols-2 gap-x-8 gap-y-14 sm:grid-cols-3 lg:grid-cols-4 pt-4 pb-20">
              {filteredPlants.map((plant) => {
                const isHovered = hoveredPlant?.id === plant.id;
                const isOtherHovered = hoveredPlant !== null && !isHovered;

                return (
                  <div
                    key={plant.id}
                    onMouseEnter={(e) => handlePlantMouseEnter(plant, e)}
                    onMouseLeave={handlePlantMouseLeave}
                    onClick={() => setModalPlant(plant)}
                    className={`garden-pot-node relative flex flex-col items-center cursor-pointer transition-all duration-300 ${
                      isHovered
                        ? 'z-40 scale-105'
                        : isOtherHovered
                        ? 'opacity-30 filter blur-[1.5px] scale-95'
                        : 'opacity-100 scale-100'
                    }`}
                  >
                    {/* HÌNH CHẬU CÂY */}
                    <div className="transition-transform duration-300 hover:-translate-y-2">
                      <PottedPlantIllustration plantName={plant.plantName} size={135} />
                    </div>

                    {/* TÊN CÂY VÀ VỊ TRÍ (KHÔNG CÓ NỀN HỘP) */}
                    <div className="mt-3 text-center w-full px-2">
                      <h3 className="text-sm md:text-base font-semibold text-ink leading-tight truncate">
                        {plant.plantName}
                      </h3>
                      {plant.location && (
                        <p className="mt-1 flex items-center justify-center gap-1 text-xs text-ink-muted">
                          <MapPin size={12} className="shrink-0 text-primary-600" />
                          <span className="truncate max-w-[150px]">{plant.location}</span>
                        </p>
                      )}
                    </div>

                    {/* POPOVER NỔI GỌN GÀNG KÈM MŨI TÊN TAM GIÁC & CẦU NỐI HOVER KHÔNG BỊ KHỰNG */}
                    {isHovered && (
                      <div
                        onMouseEnter={handlePopoverMouseEnter}
                        onMouseLeave={handlePlantMouseLeave}
                        className={`absolute top-1/2 -translate-y-1/2 z-50 w-[265px] sm:w-[280px] rounded-lg bg-surface p-3.5 shadow-lg text-left transition-all duration-200 pointer-events-auto ${
                          popoverSide === 'left'
                            ? 'max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:top-full max-sm:mt-3.5 max-sm:translate-y-0 sm:right-full sm:mr-3.5'
                            : 'max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:top-full max-sm:mt-3.5 max-sm:translate-y-0 sm:left-full sm:ml-3.5'
                        }`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* CẦU NỐI HOVER VÔ HÌNH: ĐẢM BẢO CHUỘT RÊ QUA KHE HỞ KHÔNG BỊ TẮT/KHỰNG */}
                        {popoverSide === 'right' ? (
                          <div className="max-sm:hidden absolute -left-4 top-0 bottom-0 w-4 pointer-events-auto" />
                        ) : (
                          <div className="max-sm:hidden absolute -right-4 top-0 bottom-0 w-4 pointer-events-auto" />
                        )}
                        <div className="sm:hidden absolute -top-4 left-0 right-0 h-4 pointer-events-auto" />

                        {/* MŨI TÊN TAM GIÁC CHỈ VÀO CHẬU CÂY ĐANG HOVER */}
                        {popoverSide === 'right' ? (
                          /* Mũi tên nằm bên mép trái popover chỉ về phía chậu cây bên trái */
                          <div
                            className="max-sm:hidden absolute top-1/2 -translate-y-1/2 -left-2 size-0 border-y-[7px] border-y-transparent border-r-8 border-r-surface drop-shadow-xs pointer-events-none"
                            aria-hidden="true"
                          />
                        ) : (
                          /* Mũi tên nằm bên mép phải popover chỉ về phía chậu cây bên phải */
                          <div
                            className="max-sm:hidden absolute top-1/2 -translate-y-1/2 -right-2 size-0 border-y-[7px] border-y-transparent border-l-8 border-l-surface drop-shadow-xs pointer-events-none"
                            aria-hidden="true"
                          />
                        )}
                        {/* Mũi tên trên mobile khi popover rớt xuống phía dưới */}
                        <div
                          className="sm:hidden absolute -top-2 left-1/2 -translate-x-1/2 size-0 border-x-[7px] border-x-transparent border-b-8 border-b-surface drop-shadow-xs pointer-events-none"
                          aria-hidden="true"
                        />

                        {/* HEADER POPOVER */}
                        <div className="mb-2 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 rounded-sm bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-800">
                            <CircleCheck size={12} />
                            <span>Khoẻ mạnh</span>
                          </span>
                          <span className="text-[11px] text-ink-muted">#{plant.id}</span>
                        </div>

                        {/* ẢNH THẬT CỦA CÂY (KÍCH THƯỚC GỌN GÀNG) */}
                        <div className="relative h-28 sm:h-32 w-full overflow-hidden rounded bg-surface-muted shadow-xs">
                          {plant.imageUrl ? (
                            <img
                              src={plant.imageUrl}
                              alt={plant.plantName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-ink-faint">
                              <Sprout size={32} />
                            </div>
                          )}
                        </div>

                        {/* TÊN & VỊ TRÍ */}
                        <div className="mt-2.5">
                          <h4 className="text-sm font-semibold text-ink line-clamp-1">{plant.plantName}</h4>
                          {plant.location && (
                            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
                              <MapPin size={12} className="text-primary-600 shrink-0" />
                              <span className="truncate">{plant.location}</span>
                            </p>
                          )}
                        </div>

                        {/* THÔNG SỐ CHĂM SÓC GỌN GÀNG */}
                        <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                          <div className="rounded bg-surface-muted p-1.5">
                            <span className="flex items-center gap-1 text-ink-muted">
                              <CalendarDays size={11} className="text-primary-600" />
                              <span>Ngày trồng</span>
                            </span>
                            <p className="mt-0.5 font-medium text-ink truncate">
                              {plant.plantingDate || 'Chưa có'}
                            </p>
                          </div>

                          <div className="rounded bg-surface-muted p-1.5">
                            <span className="flex items-center gap-1 text-ink-muted">
                              <Droplet size={11} className="text-primary-600" />
                              <span>Tưới nước</span>
                            </span>
                            <p className="mt-0.5 font-medium text-ink">Định kỳ</p>
                          </div>
                        </div>

                        {/* GHI CHÚ CHĂM SÓC */}
                        {plant.notes && (
                          <div className="mt-2 rounded bg-surface-muted p-1.5 text-[11px]">
                            <p className="text-ink-faint leading-snug line-clamp-2">
                              {plant.notes}
                            </p>
                          </div>
                        )}

                        {/* NÚT VÀO XEM CHI TIẾT */}
                        <button
                          type="button"
                          onClick={() => setModalPlant(plant)}
                          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded bg-primary-500 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-primary-600 hover:shadow-sm"
                        >
                          <Sprout size={13} />
                          <span>Xem hồ sơ chi tiết cây</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. CHẾ ĐỘ XEM DẠNG THẺ (GRID CARDS)                      */}
      {/* ======================================================== */}
      {!loading && !error && viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredPlants.map((plant) => (
            <article
              key={plant.id}
              onClick={() => setModalPlant(plant)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-4/3 w-full overflow-hidden bg-surface-muted">
                {plant.imageUrl ? (
                  <img
                    src={plant.imageUrl}
                    alt={plant.plantName}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-103"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-ink-faint">
                    <Sprout size={36} />
                  </div>
                )}
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-800 shadow-sm">
                  <CircleCheck size={14} />
                  <span>Khoẻ mạnh</span>
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-base font-semibold text-ink line-clamp-1">{plant.plantName}</h3>
                {plant.location && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                    <MapPin size={13} className="text-primary-600" />
                    <span>{plant.location}</span>
                  </p>
                )}
                <ul className="mb-2 mt-3 flex items-center gap-3 text-xs text-ink-muted">
                  {plant.plantingDate && (
                    <li className="inline-flex items-center gap-1">
                      <CalendarDays size={14} className="text-primary-600" />
                      <span>{plant.plantingDate}</span>
                    </li>
                  )}
                </ul>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. CHẾ ĐỘ XEM DẠNG DANH SÁCH (LIST VIEW)                 */}
      {/* ======================================================== */}
      {!loading && !error && viewMode === 'list' && (
        <div className="flex flex-col gap-2">
          {filteredPlants.map((plant) => (
            <div
              key={plant.id}
              onClick={() => setModalPlant(plant)}
              className="flex cursor-pointer items-center gap-4 rounded bg-surface p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="size-16 shrink-0 overflow-hidden rounded bg-surface-muted">
                {plant.imageUrl ? (
                  <img
                    src={plant.imageUrl}
                    alt={plant.plantName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-ink-faint">
                    <Sprout size={24} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-base font-semibold text-ink">{plant.plantName}</h3>
                  <span className="hidden items-center gap-1 rounded-sm bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-800 shadow-sm sm:inline-flex">
                    <CircleCheck size={12} />
                    <span>Khoẻ mạnh</span>
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                  {plant.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} className="text-primary-600" />
                      <span>{plant.location}</span>
                    </span>
                  )}
                  {plant.plantingDate && (
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={13} className="text-primary-600" />
                      <span>Ngày trồng: {plant.plantingDate}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL CHI TIẾT CÂY KHI CHỌN VÀO */}
      <PlantDetailModal plant={modalPlant} onClose={() => setModalPlant(null)} />
    </div>
  );
}
