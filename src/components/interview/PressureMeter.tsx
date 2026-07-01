interface PressureMeterProps {
  level: number; // 1-5
}

const barColors = [
  '#2D6A4F', // green
  '#2D6A4F',
  '#E8C547', // yellow
  '#E8C547',
  '#B83B3B', // red
];

const levelLabels = ['', '轻松', '温和', '中等', '施压', '高压'];

export function PressureMeter({ level }: PressureMeterProps) {
  const clamped = Math.max(1, Math.min(5, level));

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-mono text-[#1A1A2E]/50 tracking-wide">
        追问强度
      </span>
      <div className="flex gap-[3px]">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className="w-4 h-3 transition-colors duration-300"
            style={{
              backgroundColor: i < clamped ? barColors[i] : '#1A1A2E/10',
            }}
          />
        ))}
      </div>
      <span className="text-xs font-mono text-[#1A1A2E]/40 w-10 text-right">
        {levelLabels[clamped]}
      </span>
    </div>
  );
}
