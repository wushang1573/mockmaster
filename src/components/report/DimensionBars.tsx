import type { DimensionScore } from '@/types/report';

interface DimensionBarsProps {
  dimensions: DimensionScore[];
}

function dimConfig(value: number) {
  if (value >= 85) return { bg: '#059669', light: 'bg-emerald-50' };
  if (value >= 70) return { bg: '#4F46E5', light: 'bg-indigo-50' };
  if (value >= 55) return { bg: '#D97706', light: 'bg-amber-50' };
  return { bg: '#DC2626', light: 'bg-red-50' };
}

export function DimensionBars({ dimensions }: DimensionBarsProps) {
  return (
    <div className="space-y-3">
      {dimensions.map((dim) => {
        const pct = Math.max(0, Math.min(100, dim.value));
        const { bg, light } = dimConfig(pct);
        return (
          <div key={dim.name}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-600">{dim.name}</span>
              <span className="text-xs font-bold text-slate-900">{pct}</span>
            </div>
            <div className={`w-full h-2 ${light} rounded-full overflow-hidden`}>
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${pct}%`, backgroundColor: bg }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
