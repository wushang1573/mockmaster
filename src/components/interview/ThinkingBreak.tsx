import { useState, useEffect, useCallback } from 'react';

interface ThinkingBreakProps {
  isActive?: boolean;
  durationMs?: number;
  thinkingDurationMs?: number;
}

export function ThinkingBreak({ isActive, durationMs, thinkingDurationMs = 5000 }: ThinkingBreakProps) {
  const effectiveDuration = durationMs ?? thinkingDurationMs ?? 5000;
  const effectiveActive = isActive ?? true;

  const [remaining, setRemaining] = useState(0);

  const startCountdown = useCallback(() => {
    setRemaining(effectiveDuration);
  }, [effectiveDuration]);

  useEffect(() => {
    if (!effectiveActive) {
      setRemaining(0);
      return;
    }
    startCountdown();
  }, [effectiveActive, startCountdown]);

  useEffect(() => {
    if (!effectiveActive || remaining <= 0) return;

    const interval = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          clearInterval(interval);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [effectiveActive, remaining]);

  if (!effectiveActive) return null;

  const seconds = (remaining / 1000).toFixed(1);

  return (
    <div className="flex items-center justify-center py-2">
      <div className="flex items-center gap-2 px-4 py-2 bg-violet-50 border border-violet-200/60 rounded-full text-xs text-violet-600">
        <span>💭</span>
        <span>思考中...</span>
        <span className="font-mono">{seconds}s</span>
      </div>
    </div>
  );
}
