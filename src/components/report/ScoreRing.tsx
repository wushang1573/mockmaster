interface ScoreRingProps {
  score: number; // 0-100
  size?: number;
  strokeWidth?: number;
}

function scoreConfig(score: number) {
  if (score >= 90) return { stroke: '#059669', bg: 'rgba(5,150,105,0.1)', label: '卓越', glow: 'shadow-emerald-200' };
  if (score >= 80) return { stroke: '#4F46E5', bg: 'rgba(79,70,229,0.1)', label: '优秀', glow: 'shadow-indigo-200' };
  if (score >= 70) return { stroke: '#D97706', bg: 'rgba(217,119,6,0.1)', label: '良好', glow: 'shadow-amber-200' };
  if (score >= 60) return { stroke: '#EA580C', bg: 'rgba(234,88,12,0.1)', label: '中等', glow: 'shadow-orange-200' };
  return { stroke: '#DC2626', bg: 'rgba(220,38,38,0.1)', label: '待提升', glow: 'shadow-red-200' };
}

export function ScoreRing({ score, size = 120, strokeWidth = 10 }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const config = scoreConfig(clamped);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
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
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={config.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
        {/* Score text */}
        <text
          x={size / 2}
          y={size / 2 - 6}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#0F172A"
          fontSize={size * 0.22}
          fontWeight="800"
          fontFamily="'Inter', -apple-system, sans-serif"
        >
          {clamped}
        </text>
        <text
          x={size / 2}
          y={size / 2 + size * 0.18}
          textAnchor="middle"
          dominantBaseline="central"
          fill={config.stroke}
          fontSize={size * 0.11}
          fontWeight="600"
        >
          {config.label}
        </text>
      </svg>
    </div>
  );
}
