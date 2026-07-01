import { useMemo } from 'react';

interface ScoreRingProps {
  score: number; // 0-100
  size?: number;
  strokeWidth?: number;
}

function scoreColor(score: number): { stroke: string; fill: string } {
  if (score >= 85) return { stroke: '#2D6A4F', fill: 'rgba(45,106,79,0.12)' };
  if (score >= 70) return { stroke: '#E8C547', fill: 'rgba(232,197,71,0.12)' };
  if (score >= 55) return { stroke: '#E08C3A', fill: 'rgba(224,140,58,0.12)' };
  return { stroke: '#B83B3B', fill: 'rgba(184,59,59,0.12)' };
}

export function ScoreRing({ score, size = 120, strokeWidth = 10 }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const color = scoreColor(clamped);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (clamped / 100) * circumference;

  const label = useMemo(() => {
    if (clamped >= 90) return '卓越';
    if (clamped >= 80) return '优秀';
    if (clamped >= 70) return '良好';
    if (clamped >= 60) return '中等';
    if (clamped >= 40) return '薄弱';
    return '需加强';
  }, [clamped]);

  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="shrink-0"
        aria-label={`得分 ${clamped} 分`}
      >
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1A1A2E"
          strokeWidth={strokeWidth}
          strokeOpacity={0.1}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
        />
        {/* Score text */}
        <text
          x={size / 2}
          y={size / 2 - 8}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#1A1A2E"
          fontSize={size * 0.2}
          fontWeight="700"
          fontFamily="'Courier New', monospace"
        >
          {clamped}
        </text>
        <text
          x={size / 2}
          y={size / 2 + size * 0.18}
          textAnchor="middle"
          dominantBaseline="central"
          fill={color.stroke}
          fontSize={size * 0.11}
          fontWeight="500"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}
