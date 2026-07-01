import type { DimensionScore } from '@/types/report';

interface DimensionBarsProps {
  dimensions: DimensionScore[];
}

function dimColor(value: number) {
  if (value >= 85) return '#2D6A4F';
  if (value >= 70) return '#E8C547';
  if (value >= 55) return '#E08C3A';
  return '#B83B3B';
}

export function DimensionBars({ dimensions }: DimensionBarsProps) {
  return (
    <div className="space-y-3">
      {dimensions.map((dim) => {
        const pct = Math.max(0, Math.min(100, dim.value));
        const color = dimColor(pct);
        return (
          <div key={dim.name}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-[#1A1A2E]/60 tracking-wide">
                {dim.name}
              </span>
              <span className="text-xs font-mono font-bold text-[#1A1A2E]" style={{ color }}>
                {pct}
              </span>
            </div>
            <div className="w-full h-3 bg-[#1A1A2E]/8 rounded-sm overflow-hidden">
              <div
                className="h-full rounded-sm transition-all duration-700 ease-out"
                style={{
                  width: `${pct}%`,
                  backgroundColor: color,
                  opacity: 0.85,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
