interface StatusBadgeProps {
  phase: string;
}

const PHASE_MAP = {
  asking: { color: '#2B4C7E', label: '提问中' },
  listening: { color: '#2D6A4F', label: '等待回答' },
  thinking: { color: '#6C5CE7', label: '思考中' },
  paused: { color: '#E8C547', label: '已暂停' },
  ended: { color: '#1A1A2E', label: '已结束' },
  idle: { color: '#1A1A2E', label: '准备就绪' },
} as const;

export function StatusBadge({ phase }: StatusBadgeProps) {
  const entry = (PHASE_MAP as Record<string, unknown>)[phase];
  const config = entry && typeof entry === 'object' && 'color' in entry && 'label' in entry
    ? entry as { color: string; label: string }
    : PHASE_MAP.idle;

  return (
    <div className="flex items-center gap-2">
      <span
        className="inline-block w-2.5 h-2.5 flex-shrink-0"
        style={{ backgroundColor: config.color }}
      />
      <span className="text-xs font-mono tracking-wide" style={{ color: config.color }}>
        {config.label}
      </span>
    </div>
  );
}
