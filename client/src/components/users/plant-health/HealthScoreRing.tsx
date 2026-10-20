import { getScoreLevel, SCORE_LEVEL_META } from "../../../constants/plantHealth";
import type { HealthScore } from "../../../types/plantHealth";
import { clampPercent, formatScoreChange } from "../../../utils/plantHealth";

interface HealthScoreRingProps {
  score: HealthScore;
}

// Kích thước theo Figma: vòng 146px, nét 18px.
const RING_SIZE = 146;
const STROKE_WIDTH = 18;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function HealthScoreRing({ score }: HealthScoreRingProps) {
  const level = getScoreLevel(score.value, score.max);
  const meta = SCORE_LEVEL_META[level];
  const percent = clampPercent(
    score.max > 0 ? (score.value / score.max) * 100 : 0,
  );
  const filled = (CIRCUMFERENCE * percent) / 100;

  return (
    <div className="health-score-ring flex flex-col items-center">
      <div
        role="img"
        aria-label={`Điểm sức khỏe ${score.value} trên ${score.max}, ${meta.label}`}
        className="relative size-[146px]"
      >
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={meta.track}
            strokeWidth={STROKE_WIDTH}
          />
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={meta.ring}
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={`${filled} ${CIRCUMFERENCE}`}
          />
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <b className="-mb-px text-4xl font-semibold leading-10 text-[#0b3d2c]">
            {score.value}
          </b>
          <small className="text-[11px] leading-[17px] tracking-[0.66px] text-[#4e6b5f]">
            TRÊN {score.max}
          </small>
        </div>
      </div>

      <span
        className={`mt-3 inline-flex h-7 items-center rounded-full px-3 text-sm font-semibold leading-[21.7px] ${meta.pill}`}
      >
        {meta.label}
      </span>
      <span className="pt-1.5 text-[11.5px] font-semibold leading-[17.83px] text-[#3f5048]">
        {formatScoreChange(score.changeFromLastWeek)}
      </span>
    </div>
  );
}
