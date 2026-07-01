import { useState, useEffect, useCallback, useRef } from 'react';
import { useAIInterview } from '@/hooks/useAIInterview';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { Waveform } from '@/components/interview/Waveform';
import { Transcript } from '@/components/interview/Transcript';
import { ThinkingBreak } from '@/components/interview/ThinkingBreak';
import { InputZone } from '@/components/interview/InputZone';
import { PressureMeter } from '@/components/interview/PressureMeter';
import { StatusBadge } from '@/components/interview/StatusBadge';
import { ExchangeHistory } from '@/components/interview/ExchangeHistory';
import { CoachSidebar } from '@/components/layout/CoachSidebar';
import type { InterviewConfig } from '@/types/interview';

// Timer display
function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

interface InterviewPageProps {
  onReport?: () => void;
}

export function InterviewPage({ onReport }: InterviewPageProps) {
  const {
    phase,
    questions,
    pressureLevel,
    isProcessing,
    error,
    startInterview,
    submitAnswer,
    endInterview,
    reset,
  } = useAIInterview();

  const {
    isListening: _isListening,
    text: speechText,
    startListening: _startListening,
    stopListening: _stopListening,
    resetText: resetSpeech,
  } = useSpeechRecognition();

  const { isSpeaking, speak, stop: stopSpeaking } = useSpeechSynthesis();

  const [timerMs, setTimerMs] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [currentAiText, setCurrentAiText] = useState('');
  const [thinkingDuration] = useState(5000);
  const [coachOpen, setCoachOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Timer management
  useEffect(() => {
    if (timerRunning) {
      startTimeRef.current = Date.now() - timerMs;
      timerRef.current = setInterval(() => {
        setTimerMs(Date.now() - startTimeRef.current);
      }, 100);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setTimerMs(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  // Start timer when interview begins
  useEffect(() => {
    if (phase === 'asking' || phase === 'listening' || phase === 'thinking') {
      setTimerRunning(true);
    } else {
      setTimerRunning(false);
    }
  }, [phase]);

  // Handle speech recognition text
  useEffect(() => {
    if (speechText && phase === 'listening' && !isProcessing) {
      // Auto-submit when speech recognition completes
      submitAnswer(speechText);
      resetSpeech();
    }
  }, [speechText, phase, isProcessing, submitAnswer, resetSpeech]);

  // Handle phase transitions for AI speech
  useEffect(() => {
    const lastQuestion = questions[questions.length - 1];
    if (lastQuestion && lastQuestion.role === 'interviewer') {
      setCurrentAiText(lastQuestion.text);
    }
  }, [questions]);

  // Auto-speak the AI question when phase changes to listening
  useEffect(() => {
    if (phase === 'listening' && currentAiText && !isSpeaking) {
      speak(currentAiText);
    }
  }, [phase, currentAiText, isSpeaking, speak]);

  const handleTextSubmit = useCallback(
    (text: string) => {
      submitAnswer(text);
    },
    [submitAnswer],
  );

  const handleStart = useCallback(() => {
    const config: InterviewConfig = {
      jobId: 'full-stack-engineer',
      level: 'mid',
      experience: '1-3',
      style: 'gentle',
    };
    startInterview(config);
  }, [startInterview]);

  const handleEnd = useCallback(() => {
    endInterview();
    stopSpeaking();
  }, [endInterview, stopSpeaking]);

  const handleReset = useCallback(() => {
    reset();
    stopSpeaking();
    setCurrentAiText('');
  }, [reset, stopSpeaking]);

  // Determine if waveform/transcript should be active
  const isAiActive = phase === 'asking' || phase === 'listening';

  // Show thinking break when processing and phase is thinking
  const showThinkingBreak = phase === 'thinking' && isProcessing;

  return (
    <div className="min-h-screen bg-[#F7F4EE] flex flex-col">
      {/* Top bar */}
      <header className="h-[48px] bg-[#1A1A2E] text-[#F7F4EE] flex items-center justify-between px-2 md:px-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <StatusBadge phase={phase} />
          <span className="text-xs font-mono text-[#F7F4EE]/50">
            {formatDuration(timerMs)}
          </span>
        </div>
        <PressureMeter level={pressureLevel} />
        <button
          type="button"
          onClick={() => setCoachOpen((v) => !v)}
          className="flex items-center gap-1.5 bg-white/[0.08] hover:bg-white/[0.14] rounded px-3 py-1.5 text-xs font-mono tracking-wide text-[#F7F4EE] transition-colors cursor-pointer"
          aria-label="教练批注"
        >
          <span className="text-sm">✎</span>
          <span>{coachOpen ? '收起' : '批注'}</span>
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto px-2 md:p-4 pb-8">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Error banner */}
          {error && (
            <div className="border border-[#B83B3B]/40 bg-[#B83B3B]/5 p-3">
              <p className="text-sm text-[#B83B3B] font-mono">{error}</p>
            </div>
          )}

          {/* Idle state - show start button */}
          {phase === 'idle' && (
            <div className="flex flex-col items-center justify-center py-32 gap-6">
              <h1 className="font-serif text-2xl text-[#1A1A2E]">
                面试官模拟器
              </h1>
              <p className="text-sm text-[#1A1A2E]/50 max-w-sm text-center leading-relaxed">
                模拟真实面试场景，AI 面试官根据你的回答动态调整追问策略。
              </p>
              <button
                type="button"
                onClick={handleStart}
                className="bg-[#2B4C7E] text-white px-8 py-3 text-sm font-mono tracking-wider hover:bg-[#1A1A2E] transition-colors cursor-pointer"
                aria-label="开始面试"
              >
                开始面试
              </button>
            </div>
          )}

          {/* Ended state */}
          {phase === 'ended' && (
            <div className="flex flex-col items-center justify-center py-32 gap-6">
              <h1 className="font-serif text-2xl text-[#1A1A2E]">
                面试结束
              </h1>
              <p className="text-sm text-[#1A1A2E]/50">
                共进行了 {questions.length / 2} 轮问答
              </p>
              <div className="flex gap-3">
                {onReport && (
                  <button
                    type="button"
                    onClick={onReport}
                    className="bg-[#2B4C7E] text-white px-6 py-2 text-sm font-mono tracking-wider hover:bg-[#1A1A2E] transition-colors cursor-pointer rounded"
                    aria-label="查看报告"
                  >
                    查看报告
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="border border-[#2B4C7E] text-[#2B4C7E] px-6 py-2 text-sm font-mono tracking-wider hover:bg-[#2B4C7E]/5 transition-colors cursor-pointer"
                  aria-label="重新开始面试"
                >
                  重新开始
                </button>
              </div>
            </div>
          )}

          {/* Active interview */}
          {phase !== 'idle' && phase !== 'ended' && (
            <>
              {/* Exchange history */}
              <ExchangeHistory questions={questions} />

              {/* Current AI question area */}
              {(isAiActive || currentAiText) && (
                <div className="border border-[#2B4C7E]/20 bg-white/40 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Waveform isActive={isAiActive && !isSpeaking} />
                    <span className="text-[0.6rem] font-mono text-[#2B4C7E]/50 tracking-wider uppercase">
                      {isAiActive ? '当前问题' : '正在朗读'}
                    </span>
                  </div>
                  <Transcript
                    text={currentAiText}
                    isSpeaking={isAiActive}
                  />
                </div>
              )}

              {/* Thinking break */}
              {showThinkingBreak && (
                <ThinkingBreak
                  isActive={true}
                  durationMs={thinkingDuration}
                />
              )}

              {/* Input zone - enabled when listening */}
              {phase === 'listening' && !isProcessing && (
                <InputZone onSubmit={handleTextSubmit} disabled={false} />
              )}

              {/* Processing state */}
              {isProcessing && phase !== 'thinking' && (
                <div className="flex items-center justify-center py-4">
                  <span className="text-xs font-mono text-[#1A1A2E]/40">
                    {phase === 'asking' ? 'AI 正在出题...' : '处理中...'}
                  </span>
                </div>
              )}

              {/* End interview button */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleEnd}
                  className="text-xs font-mono text-[#B83B3B]/60 hover:text-[#B83B3B] transition-colors cursor-pointer"
                  aria-label="结束面试"
                >
                  结束面试
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Coach annotation sidebar */}
      <CoachSidebar open={coachOpen} onClose={() => setCoachOpen(false)} />
    </div>
  );
}
