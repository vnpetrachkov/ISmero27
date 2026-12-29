import { QUESTIONS } from '../data/questions';
import type { ScoreValue } from '../types';

interface RadarChartProps {
  answers: Record<string, ScoreValue>;
  size?: number;
}

export function RadarChart({ answers, size = 340 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size * 0.31;
  const count = QUESTIONS.length;
  const levels = [0.5, 1];

  const getPoint = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      x: cx + Math.cos(angle) * maxRadius * ratio,
      y: cy + Math.sin(angle) * maxRadius * ratio,
      angle,
    };
  };

  const buildPolygon = (ratio: number) =>
    QUESTIONS.map((_, i) => {
      const p = getPoint(i, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const dataPoints = QUESTIONS.map((q, i) => {
    const raw = answers[q.id];
    const score = typeof raw === 'number' ? raw : 0;
    const ratio = score === 0 ? 0.14 : score === 1 ? 0.56 : 1;
    return {
      ...getPoint(i, ratio),
      score,
      label: q.shortLabel,
      number: q.number,
    };
  });

  const dataPolygon = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const vertexColor = (score: ScoreValue) => {
    if (score === 0) return '#ef4444';
    if (score === 1) return '#f59e0b';
    return '#10b981';
  };

  return (
    <div className="w-full flex items-center justify-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[380px] h-auto select-none"
        role="img"
        aria-label="Радарная диаграмма зрелости по 10 направлениям информационной безопасности"
      >
        {/* Outer grid polygon */}
        {levels.map((ratio) => (
          <polygon
            key={ratio}
            points={buildPolygon(ratio)}
            fill={ratio === 1 ? 'rgba(30, 41, 59, 0.45)' : 'none'}
            stroke="#334155"
            strokeWidth={ratio === 1 ? 1.25 : 0.9}
            strokeDasharray={ratio === 1 ? undefined : '3 3'}
          />
        ))}

        {/* Axis spokes */}
        {QUESTIONS.map((q, i) => {
          const outer = getPoint(i, 1);
          return (
            <line
              key={q.id}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#334155"
              strokeWidth={0.9}
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={dataPolygon}
          fill="rgba(16, 185, 129, 0.2)"
          stroke="#10b981"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Data vertices */}
        {dataPoints.map((p, i) => (
          <circle
            key={QUESTIONS[i].id}
            cx={p.x}
            cy={p.y}
            r={4.2}
            fill={vertexColor(p.score as ScoreValue)}
            stroke="#0f172a"
            strokeWidth={1.5}
          />
        ))}

        {/* Labels around perimeter */}
        {QUESTIONS.map((q, i) => {
          const labelPoint = getPoint(i, 1.26);
          const cos = Math.cos(labelPoint.angle);
          const textAnchor = cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle';
          const dy = Math.sin(labelPoint.angle) > 0.65 ? 6 : Math.sin(labelPoint.angle) < -0.65 ? -2 : 4;
          const score = answers[q.id];
          const valColor =
            score === 0 ? '#fca5a5' : score === 1 ? '#fcd34d' : score === 2 ? '#6ee7b7' : '#94a3b8';

          return (
            <g key={`lbl-${q.id}`}>
              <text
                x={labelPoint.x}
                y={labelPoint.y + dy - 4}
                textAnchor={textAnchor}
                fill="#cbd5e1"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="Manrope, system-ui, sans-serif"
              >
                {q.number}. {q.shortLabel}
              </text>
              <text
                x={labelPoint.x}
                y={labelPoint.y + dy + 9}
                textAnchor={textAnchor}
                fill={valColor}
                fontSize="9.5"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                {typeof score === 'number' ? `${score}/2` : '—'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
