interface StatusBadgeProps {
  phase: string;
}

interface PhaseConfig {
  color: string;
  bg: string;
  label: string;
}

const PHASE_MAP: Record<string, PhaseConfig | undefined> = {
  asking: { color: '#4F46E5', bg: '#EEF2FF', label: '提问中' },
  listening: { color: '#059669', bg: '#ECFDF5', label: '等待回答' },
  thinking: { color: '#7C3AED', bg: '#F5F3FF', label: '思考中' },
  paused: { color: '#D97706', bg: '#FFFBEB', label: '已暂停' },
  ended: { color: '#64748B', bg: '#F8FAFC', label: '已结束' },
  idle: { color: '#64748B', bg: '#F8FAFC', label: '准备就绪' },
};

export function StatusBadge({ phase }: StatusBadgeProps) {
  const entry = PHASE_MAP[phase];
  const config: PhaseConfig = entry ?? { color: '#64748B', bg: '#F8FAFC', label: '准备就绪' };

  return (
    <div className="flex items-center gap-1.5">
      <span
        className="inline-block w-2 h-2 rounded-full"
        style={{ backgroundColor: config.color }}
      />
      <span
        className="text-xs font-medium px-2 py-0.5 rounded-md"
        style={{ color: config.color, backgroundColor: config.bg }}
      >
        {config.label}
      </span>
    </div>
  );
}
