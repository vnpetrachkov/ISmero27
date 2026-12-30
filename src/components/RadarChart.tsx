import { useTheme } from '../context/ThemeContext';
import { QUESTIONS } from '../data/questions';
import type { ScoreValue } from '../types';

interface RadarChartProps {
  answers: Record<string, ScoreValue>;
  size?: number;
  forceLight?: boolean;
}

export function RadarChart({ answers, size = 340, forceLight = false }: RadarChartProps) {
  const { isDark: themeDark } = useTheme();
  const isDark = forceLight ? false : themeDark;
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

  const gridFill = isDark ? 'rgba(30, 41, 59, 0.45)' : 'rgba(226, 232, 240, 0.45)';
  const gridStroke = isDark ? '#334155' : '#cbd5e1';
  const vertexStroke = isDark ? '#0f172a' : '#ffffff';
  const labelColor = isDark ? '#cbd5e1' : '#334155';
  const dataFill = isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.18)';
  const dataStroke = isDark ? '#10b981' : '#059669';

  return (
    <div className="w-full flex items-center justify-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[380px] h-auto select-none"
        role="img"
        aria-label="Радарная диаграмма зрелости по 10 направлениям информационной безопасности"
      >
        {levels.map((ratio) => (
          <polygon
            key={ratio}
            points={buildPolygon(ratio)}
            fill={ratio === 1 ? gridFill : 'none'}
            stroke={gridStroke}
            strokeWidth={ratio === 1 ? 1.25 : 0.9}
            strokeDasharray={ratio === 1 ? undefined : '3 3'}
          />
        ))}

        {QUESTIONS.map((q, i) => {
          const outer = getPoint(i, 1);
          return (
            <line
              key={q.id}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke={gridStroke}
              strokeWidth={0.9}
            />
          );
        })}

        <polygon
          points={dataPolygon}
          fill={dataFill}
          stroke={dataStroke}
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {dataPoints.map((p, i) => (
          <circle
            key={QUESTIONS[i].id}
            cx={p.x}
            cy={p.y}
            r={4.2}
            fill={vertexColor(p.score as ScoreValue)}
            stroke={vertexStroke}
            strokeWidth={1.5}
          />
        ))}

        {QUESTIONS.map((q, i) => {
          const labelPoint = getPoint(i, 1.26);
          const cos = Math.cos(labelPoint.angle);
          const textAnchor = cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle';
          const dy =
            Math.sin(labelPoint.angle) > 0.65 ? 6 : Math.sin(labelPoint.angle) < -0.65 ? -2 : 4;
          const score = answers[q.id];
          const valColor = isDark
            ? score === 0
              ? '#fca5a5'
              : score === 1
                ? '#fcd34d'
                : score === 2
                  ? '#6ee7b7'
                  : '#94a3b8'
            : score === 0
              ? '#dc2626'
              : score === 1
                ? '#b45309'
                : score === 2
                  ? '#047857'
                  : '#64748b';

          return (
            <g key={`lbl-${q.id}`}>
              <text
                x={labelPoint.x}
                y={labelPoint.y + dy - 4}
                textAnchor={textAnchor}
                fill={labelColor}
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
