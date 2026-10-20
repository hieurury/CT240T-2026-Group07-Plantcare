import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import warningIcon from "../../../assets/plant-health/icon-warning.svg";
import infoIcon from "../../../assets/plant-health/icon-info.svg";
import {
  CHART_COLORS,
  PLANT_HEALTH_HISTORY_PATH,
} from "../../../constants/plantHealth";
import type { WaterMoistureChartData } from "../../../types/plantHealth";
import { clampPercent } from "../../../utils/plantHealth";

interface WaterMoistureChartProps {
  chart: WaterMoistureChartData;
  /** Nội dung phụ đặt cuối thẻ, ví dụ 2 ô Độ thoát nước / Nhiệt độ vùng rễ */
  children?: ReactNode;
}

interface IndexRange {
  start: number;
  end: number;
}

// Gom các ngày liên tiếp vượt ngưỡng thành từng đoạn để tô nền.
const getRuns = (flags: boolean[]) =>
  flags.reduce<IndexRange[]>((runs, flag, index) => {
    if (!flag) return runs;
    const last = runs[runs.length - 1];
    if (last && last.end === index - 1) {
      last.end = index;
    } else {
      runs.push({ start: index, end: index });
    }
    return runs;
  }, []);

export default function WaterMoistureChart({
  chart,
  children,
}: WaterMoistureChartProps) {
  const { points, moistureThreshold, waterScaleMaxMl } = chart;
  const total = points.length;
  const overFlags = points.map((point) => point.moisture > moistureThreshold);
  const overDays = overFlags.filter(Boolean).length;
  const runs = getRuns(overFlags);
  const labelRun = runs[0];
  const toPercent = (index: number) => (index / total) * 100;

  return (
    <section
      aria-labelledby="water-chart-title"
      className="water-moisture-chart flex flex-col gap-px rounded-2xl border border-[#d2e6dc] bg-white p-4 sm:p-6"
    >
      <h3
        id="water-chart-title"
        className="text-[17px] font-semibold leading-[26.35px] text-[#0b3d2c]"
      >
        Biểu đồ đối chiếu nước tưới & hấp thụ đất ({total} ngày qua)
      </h3>
      <p className="pb-[11.6px] text-xs leading-[18.6px] text-[#3f5048]">
        Trực quan hóa diễn biến độ ẩm đất và nguy cơ úng rễ cục bộ
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#9fb3a9] pt-2 pb-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold leading-[18.6px] text-[#2f3e37]">
          <i
            aria-hidden="true"
            className={`size-[11px] rounded-[2px] ${CHART_COLORS.water}`}
          />
          Lượng nước tưới (ml)
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold leading-[18.6px] text-[#2f3e37]">
          <i
            aria-hidden="true"
            className={`size-[11px] rounded-[2px] ${CHART_COLORS.moisture}`}
          />
          Độ ẩm đất trung bình (%)
        </span>
        {overDays > 0 && (
          <span className="inline-flex items-center gap-1 border border-[#fcd34d] bg-[#fffbeb] px-2 py-0.5 text-[11.5px] font-semibold leading-[17.83px] text-[#b45309] sm:ml-auto">
            <img src={warningIcon} alt="" aria-hidden="true" />
            Độ ẩm &gt;{moistureThreshold}% kéo dài {overDays} ngày
          </span>
        )}
      </div>

      <figure className="flex flex-col gap-2.5 rounded-md border border-[#6cc9a1] bg-[#e8f8f0] px-4 pt-[27px] pb-4">
        <div className="overflow-x-auto">
          {/* Hình học theo Figma: khung 199px, cột cao tối đa 167px, đáy cột tại 169px. */}
          <div
            aria-hidden="true"
            className="relative h-[199px] min-w-[440px] overflow-hidden"
          >
            {runs.map((run) => (
              <div
                key={run.start}
                className="absolute top-[22px] bottom-0 bg-[#fdf3d7]/70"
                style={{
                  left: `${toPercent(run.start)}%`,
                  width: `${toPercent(run.end - run.start + 1)}%`,
                }}
              />
            ))}

            <span
              className={`absolute top-[11.5px] z-10 whitespace-nowrap rounded-[3px] border border-[#fcd34d] bg-[#fffbeb] px-1.5 text-[10px] font-bold leading-[15px] text-[#b45309] ${
                labelRun ? "-translate-x-1/2" : "right-0"
              }`}
              style={
                labelRun
                  ? {
                      left: `${toPercent((labelRun.start + labelRun.end + 1) / 2)}%`,
                    }
                  : undefined
              }
            >
              Ngưỡng báo động {moistureThreshold}% ẩm
            </span>

            <div className="absolute inset-x-0 top-[2px] h-[167px]">
              <svg
                className="absolute inset-x-0 h-px w-full overflow-visible"
                style={{ top: `${100 - clampPercent(moistureThreshold)}%` }}
              >
                <line
                  x1="0"
                  y1="0.5"
                  x2="100%"
                  y2="0.5"
                  stroke="#f59e0b"
                  strokeDasharray="4 3"
                />
              </svg>

              <div className="relative flex h-full">
                {points.map((point, index) => (
                  <div
                    key={point.label}
                    className="flex h-full flex-1 items-end justify-center gap-[2px]"
                  >
                    {point.waterMl > 0 && (
                      <span
                        className={`w-[10px] rounded-[1px] ${CHART_COLORS.water}`}
                        style={{
                          height: `${clampPercent((point.waterMl / waterScaleMaxMl) * 100)}%`,
                        }}
                      />
                    )}
                    <span
                      className={`w-[10px] rounded-[1px] ${
                        overFlags[index]
                          ? CHART_COLORS.moistureOverThreshold
                          : CHART_COLORS.moisture
                      }`}
                      style={{ height: `${clampPercent(point.moisture)}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute inset-x-0 top-[177px] flex">
              {points.map((point, index) => {
                const highlighted = overFlags[index] || index === total - 1;
                return (
                  <span
                    key={point.label}
                    className={`flex-1 text-center text-[10.5px] leading-[13px] ${
                      highlighted
                        ? "font-bold text-[#92400e]"
                        : "text-[#6b7f76]"
                    }`}
                  >
                    {point.label}
                  </span>
                );
              })}
            </div>

            <div className="absolute inset-x-0 top-[197px] h-px bg-[#9fb3a9]" />
          </div>

          {/* Bọc div vì bảng không co về width 1px của sr-only. */}
          <div className="sr-only">
            <table>
              <caption>
                Lượng nước tưới và độ ẩm đất trong {total} ngày qua, ngưỡng báo
                động {moistureThreshold}% độ ẩm
              </caption>
              <thead>
                <tr>
                  <th scope="col">Ngày</th>
                  <th scope="col">Lượng nước tưới (ml)</th>
                  <th scope="col">Độ ẩm đất (%)</th>
                </tr>
              </thead>
              <tbody>
                {points.map((point) => (
                  <tr key={point.label}>
                    <th scope="row">{point.label}</th>
                    <td>{point.waterMl}</td>
                    <td>{point.moisture}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <figcaption className="flex flex-col gap-3 border-t border-[#9fb3a9] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-1.5 text-[12.5px] leading-[19.38px] text-[#3f5048] sm:max-w-[340px]">
            <img src={infoIcon} alt="" aria-hidden="true" className="shrink-0" />
            {chart.caption}
          </span>
          <Link
            to={PLANT_HEALTH_HISTORY_PATH}
            className="shrink-0 text-[14.5px] font-semibold leading-[22.48px] text-[#047857] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10b981]"
          >
            Xem lịch sử chi tiết →
          </Link>
        </figcaption>
      </figure>

      {children}
    </section>
  );
}
