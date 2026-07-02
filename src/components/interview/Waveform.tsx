interface WaveformProps {
  isActive: boolean;
}

export function Waveform({ isActive }: WaveformProps) {
  return (
    <div className="flex items-center justify-center gap-[3px] h-6" aria-label={isActive ? 'AI 正在说话' : 'AI 沉默中'}>
      {Array.from({ length: 12 }).map((_, i) => {
        const delay = `${(i * 0.08).toFixed(2)}s`;
        return (
          <span
            key={i}
            className={`rounded-full transition-colors duration-200 ${
              isActive
                ? 'bg-indigo-500'
                : 'bg-slate-300'
            }`}
            style={{
              width: '3px',
              height: isActive ? undefined : '4px',
              animation: isActive
                ? `waveform-${i % 3} 0.8s ease-in-out infinite alternate`
                : 'none',
              animationDelay: delay,
            }}
          />
        );
      })}
    </div>
  );
}
