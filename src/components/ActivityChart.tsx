import { useState } from "react";

export interface ChartPoint {
  label: string;
  value: number;
  unit?: string;
}

interface ActivityChartProps {
  points: ChartPoint[];
  defaultActiveIndex?: number;
}

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i === 0 ? i : i - 1];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function ActivityChart({
  points,
  defaultActiveIndex
}: ActivityChartProps) {
  const safeDefault =
    defaultActiveIndex !== undefined &&
    defaultActiveIndex >= 0 &&
    defaultActiveIndex < points.length
      ? defaultActiveIndex
      : Math.max(0, points.length - 1);

  const [activeIndex, setActiveIndex] = useState(safeDefault);

  const clampedIndex = Math.min(activeIndex, Math.max(0, points.length - 1));
  const width = 320;
  const height = 112;
  const padX = 14;
  const padTop = 36;
  const padBottom = 14;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const maxVal = Math.max(10, ...points.map((p) => p.value));
  const minVal = 0;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * innerW;
    const ratio = (p.value - minVal) / (maxVal - minVal || 1);
    const y = padTop + (1 - ratio) * innerH;
    return { x, y };
  });

  const pathD = buildSmoothPath(coords);
  const activeCoord = coords[clampedIndex] || { x: width / 2, y: height / 2 };
  const activePoint = points[clampedIndex];

  const tooltipW = 68;
  const tooltipH = 26;
  const tooltipX = Math.max(
    4,
    Math.min(width - tooltipW - 4, activeCoord.x - tooltipW / 2)
  );
  const tooltipY = Math.max(2, activeCoord.y - tooltipH - 12);

  return (
    <div className="activity-chart-wrap">
      <svg
        className="activity-chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Active minutes chart"
      >
        <path
          d={pathD}
          fill="none"
          stroke="#111111"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {activePoint && (
          <g>
            <rect
              x={tooltipX}
              y={tooltipY}
              width={tooltipW}
              height={tooltipH}
              rx={13}
              fill="#111111"
            />
            <text
              x={tooltipX + tooltipW / 2}
              y={tooltipY + tooltipH / 2 + 4}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={11}
              fontWeight={600}
            >
              {activePoint.value} {activePoint.unit || "min"}
            </text>
            <circle
              cx={activeCoord.x}
              cy={activeCoord.y}
              r={5}
              fill="#111111"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          </g>
        )}

        {coords.map((c, idx) => (
          <circle
            key={points[idx].label + idx}
            cx={c.x}
            cy={c.y}
            r={16}
            fill="transparent"
            style={{ cursor: "pointer" }}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </svg>

      <div
        className="chart-labels"
        style={{ gridTemplateColumns: `repeat(${points.length}, 1fr)` }}
      >
        {points.map((p, idx) => (
          <button
            key={p.label + idx}
            type="button"
            className={`chart-label-btn ${idx === clampedIndex ? "active" : ""}`}
            onClick={() => setActiveIndex(idx)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
