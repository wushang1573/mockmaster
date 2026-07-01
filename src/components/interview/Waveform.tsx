interface WaveformProps {
  isActive: boolean;
}

export function Waveform({ isActive }: WaveformProps) {
  return (
    <div className="flex items-center justify-center gap-[3px] h-8" aria-label={isActive ? 'AI 正在说话' : 'AI 沉默中'}>
      {Array.from({ length: 18 }).map((_, i) => {
        const delay = `${(i * 0.06).toFixed(2)}s`;
        return (
          <span
            key={i}
            className={`w-[3px] rounded-none transition-colors duration-200 ${
              isActive ? 'bg-[#2B4C7E]' : 'bg-[#1A1A2E]/20'
            }`}
            style={{
              height: isActive ? undefined : '6px',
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
