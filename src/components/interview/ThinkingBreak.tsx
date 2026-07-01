import { useState, useEffect, useCallback } from 'react';

interface ThinkingBreakProps {
  isActive: boolean;
  durationMs?: number;
}

export function ThinkingBreak({ isActive, durationMs = 5000 }: ThinkingBreakProps) {
  const [remaining, setRemaining] = useState(0);
  const [progress, setProgress] = useState(100);

  const startCountdown = useCallback(() => {
    setRemaining(durationMs);
    setProgress(100);
  }, [durationMs]);

  useEffect(() => {
    if (!isActive) {
      setRemaining(0);
      setProgress(100);
      return;
    }
    startCountdown();
  }, [isActive, startCountdown]);

  useEffect(() => {
    if (!isActive || remaining <= 0) return;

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
  }, [isActive, remaining]);

  useEffect(() => {
    setProgress(remaining > 0 ? (remaining / durationMs) * 100 : 0);
  }, [remaining, durationMs]);

  if (!isActive) return null;

  const seconds = (remaining / 1000).toFixed(1);

  return (
    <div className="rounded-none border border-[#6C5CE7]/30 bg-[#6C5CE7]/5 p-4">
      <div className="flex items-start gap-3">
        <span className="text-xl mt-[-2px]">💭</span>
        <div className="flex-1 min-w-0">
          <p className="font-serif text-sm text-[#6C5CE7] mb-1">
            给自己一点思考时间
          </p>
          <p className="text-xs text-[#6C5CE7]/70 font-mono mb-2">
            面试官正在整理下一个问题...
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 bg-[#6C5CE7]/15 overflow-hidden">
              <div
                className="h-full bg-[#6C5CE7] transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-mono text-[#6C5CE7] w-10 text-right">
              {seconds}s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
