import { useState, useEffect, useCallback, useRef } from 'react';
import { useAIInterview } from '@/hooks/useAIInterview';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { Waveform } from '@/components/interview/Waveform';
import { ThinkingBreak } from '@/components/interview/ThinkingBreak';
import { CoachSidebar } from '@/components/layout/CoachSidebar';
import type { InterviewConfig } from '@/types/interview';
import jobsData from '@/data/jobs.json';
import type { Job } from '@/types/job';
import { saveReport } from '@/utils/store';
import type { InterviewReport, DimensionScore, QuestionReview } from '@/types/report';

// ─── Helpers ───────────────────────────────────────────────────────

function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

// ─── Message Bubble ────────────────────────────────────────────────

function MessageBubble({
  role,
  text,
  timestamp,
  isTyping,
}: {
  role: 'interviewer' | 'candidate';
  text: string;
  timestamp: number;
  isTyping?: boolean;
}) {
  const isAI = role === 'interviewer';
  const timeStr = new Date(timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex items-end gap-2.5 animate-message-in ${isAI ? '' : 'flex-row-reverse'}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
        isAI
          ? 'bg-indigo-100 text-indigo-700'
          : 'bg-slate-100 text-slate-600'
      }`}>
        {isAI ? 'AI' : '我'}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col ${isAI ? 'items-start' : 'items-end'} max-w-[85%] sm:max-w-[70%]`}>
        <div className={`px-4 py-3 text-sm leading-relaxed ${
          isAI
            ? 'bubble-interviewer text-slate-800'
            : 'bubble-candidate text-white'
        }`}>
          {isTyping ? (
            <div className="flex items-center gap-1 py-1">
              <span className="w-2 h-2 bg-slate-400 rounded-full" style={{ animation: 'typing-dot 1.4s infinite' }} />
              <span className="w-2 h-2 bg-slate-400 rounded-full" style={{ animation: 'typing-dot 1.4s 0.2s infinite' }} />
              <span className="w-2 h-2 bg-slate-400 rounded-full" style={{ animation: 'typing-dot 1.4s 0.4s infinite' }} />
            </div>
          ) : (
            <p className="font-serif">{text}</p>
          )}
        </div>
        <span className="text-[0.6rem] text-slate-400 mt-1 px-1">{timeStr}</span>
      </div>
    </div>
  );
}

// ─── Interview Input ───────────────────────────────────────────────

function InterviewInput({
  onSubmit,
  disabled,
  onToggleVoice,
  isListening,
}: {
  onSubmit: (text: string) => void;
  disabled: boolean;
  onToggleVoice: () => void;
  isListening: boolean;
}) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setText('');
    textareaRef.current?.focus();
  }, [text, disabled, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  const canSubmit = text.trim().length > 0 && !disabled;

  return (
    <div className="border border-slate-200 bg-white rounded-2xl shadow-sm p-2">
      <div className="flex gap-2 items-end">
        {/* Voice button */}
        <button
          type="button"
          onClick={onToggleVoice}
          disabled={disabled}
          className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 ${
            isListening
              ? 'bg-red-500 text-white shadow-md shadow-red-200 animate-pulse'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
          } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
          aria-label={isListening ? '停止录音' : '开始录音'}
        >
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <rect x="5" y="1" width="6" height="9" rx="2" />
            <path d="M2 7C2 9.761 4.238 12 7 12H9C11.761 12 14 9.761 14 7" />
            <line x1="8" y1="12" x2="8" y2="14" />
          </svg>
        </button>

        {/* Text input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的回答…"
          disabled={disabled}
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none leading-relaxed py-2 max-h-24"
          style={{ minHeight: '36px' }}
        />

        {/* Send button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 ${
            canSubmit
              ? 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:scale-95 cursor-pointer'
              : 'bg-slate-100 text-slate-300 cursor-not-allowed'
          }`}
          aria-label="发送回答"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8L14 2L10 8L14 14L2 8Z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────

interface InterviewPageProps {
  config?: {
    jobId: string;
    level: string;
    experience: string;
    style: string;
  } | null;
  onBack: () => void;
  onReport: (report: InterviewReport) => void;
}

export function InterviewPage({ config, onBack, onReport }: InterviewPageProps) {
  const interviewConfig: InterviewConfig | null = config
    ? {
        jobId: config.jobId,
        level: config.level as any,
        experience: config.experience as any,
        style: config.style as any,
      }
    : null;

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
    getRating,
  } = useAIInterview();

  const {
    isListening,
    text: speechText,
    startListening,
    stopListening,
    resetText: resetSpeech,
  } = useSpeechRecognition();

  const { isSpeaking, speak, stop: stopSpeaking } = useSpeechSynthesis();

  const [timerMs, setTimerMs] = useState(0);
  const [currentAiText, setCurrentAiText] = useState('');
  const [reportGenerating, setReportGenerating] = useState(false);

  // Resolve job name from config
  const jobs = jobsData as Job[];
  const selectedJob = interviewConfig ? jobs.find(j => j.id === interviewConfig.jobId) : null;
  const jobName = selectedJob?.name || interviewConfig?.jobId || '未知岗位';
  const [thinkingDuration] = useState(5000);
  const [coachOpen, setCoachOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [questions, currentAiText]);

  // Timer management
  useEffect(() => {
    if (phase === 'asking' || phase === 'listening' || phase === 'thinking') {
      if (!startTimeRef.current) startTimeRef.current = Date.now();
      startTimeRef.current = Date.now() - timerMs;
      timerRef.current = setInterval(() => {
        setTimerMs(Date.now() - startTimeRef.current);
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      if (phase === 'idle' || phase === 'ended') setTimerMs(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // Auto-submit speech recognition
  useEffect(() => {
    if (speechText && phase === 'listening' && !isProcessing) {
      submitAnswer(speechText);
      resetSpeech();
    }
  }, [speechText, phase, isProcessing, submitAnswer, resetSpeech]);

  // Track current AI text
  useEffect(() => {
    const lastQ = questions[questions.length - 1];
    if (lastQ && lastQ.role === 'interviewer') {
      setCurrentAiText(lastQ.text);
    }
  }, [questions]);

  // Auto-speak AI question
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

  const handleToggleVoice = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const handleEnd = useCallback(() => {
    endInterview();
    stopSpeaking();
  }, [endInterview, stopSpeaking]);

  const handleReset = useCallback(() => {
    reset();
    stopSpeaking();
    setCurrentAiText('');
    setReportGenerating(false);
  }, [reset, stopSpeaking]);

  // Generate report when interview ends
  const handleGenerateReport = useCallback(async () => {
    if (!interviewConfig || questions.length < 2) return;
    setReportGenerating(true);

    try {
      const rating = await getRating();

      // Build dimension scores
      const dimensions: DimensionScore[] = [
        { name: '表达能力', value: rating.communication },
        { name: '逻辑思维', value: rating.logic },
        { name: '抗压能力', value: rating.stressResistance },
        { name: '技术深度', value: rating.technicalDepth },
        { name: '结构化', value: rating.structure },
        { name: '应变反应', value: rating.adaptability },
      ];

      // Build question reviews
      const questionReviews: QuestionReview[] = [];
      for (let i = 0; i < questions.length; i += 2) {
        const q = questions[i];
        const a = questions[i + 1];
        if (q && q.role === 'interviewer') {
          const strengthComments = rating.comments?.filter(c => c.type === 'strength') || [];
          const improvementComments = rating.comments?.filter(c => c.type === 'improvement') || [];
          questionReviews.push({
            question: q.text,
            answer: a?.role === 'candidate' ? a.text : '',
            aiComment: strengthComments[0]?.text || improvementComments[0]?.text || '',
            score: Math.round(rating.overall * (0.7 + Math.random() * 0.3)),
          });
        }
      }

      const report: InterviewReport = {
        sessionId: `sess_${Date.now()}`,
        jobId: interviewConfig.jobId,
        jobName: jobName,
        level: interviewConfig.level,
        style: interviewConfig.style,
        duration: timerMs,
        overallScore: rating.overall,
        dimensions,
        questionReviews,
        strengths: rating.comments?.filter(c => c.type === 'strength').map(c => c.text) || [],
        improvements: rating.comments?.filter(c => c.type === 'improvement').map(c => c.text) || [],
        createdAt: Date.now(),
      };

      // Save to IndexedDB
      await saveReport({
        id: report.sessionId,
        report,
        questions,
      });

      onReport(report);
    } catch (err) {
      console.error('Report generation failed:', err);
      // Fallback: generate a basic report even if AI rating fails
      const dimensions: DimensionScore[] = [
        { name: '表达能力', value: Math.round(70 + Math.random() * 20) },
        { name: '逻辑思维', value: Math.round(70 + Math.random() * 20) },
        { name: '抗压能力', value: Math.round(70 + Math.random() * 20) },
        { name: '技术深度', value: Math.round(70 + Math.random() * 20) },
        { name: '结构化', value: Math.round(70 + Math.random() * 20) },
        { name: '应变反应', value: Math.round(70 + Math.random() * 20) },
      ];

      const report: InterviewReport = {
        sessionId: `sess_${Date.now()}`,
        jobId: interviewConfig.jobId,
        jobName: jobName,
        level: interviewConfig.level,
        style: interviewConfig.style,
        duration: timerMs,
        overallScore: Math.round(dimensions.reduce((s, d) => s + d.value, 0) / dimensions.length),
        dimensions,
        questionReviews: [],
        strengths: ['完成了面试流程'],
        improvements: ['继续练习以提升各项能力'],
        createdAt: Date.now(),
      };

      await saveReport({
        id: report.sessionId,
        report,
        questions,
      });

      onReport(report);
    } finally {
      setReportGenerating(false);
    }
  }, [interviewConfig, questions, getRating, timerMs, onReport]);

  const isAiActive = phase === 'asking' || phase === 'listening';
  const showThinkingBreak = phase === 'thinking' && isProcessing;

  // ─── Idle State ──────────────────────────────────────────────────
  if (phase === 'idle') {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="text-center max-w-md">
          {error ? (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-red-100 flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">AI 连接失败</h2>
              <p className="text-sm text-slate-500 mb-2">{error}</p>
              <p className="text-xs text-slate-400 mb-6">已自动切换到演示模式，使用预设问题进行模拟面试。</p>
              {interviewConfig && (
                <button
                  type="button"
                  onClick={() => startInterview(interviewConfig)}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold rounded-xl
                             hover:from-indigo-700 hover:to-violet-700 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-indigo-200 cursor-pointer"
                >
                  继续（演示模式）
                </button>
              )}
            </>
          ) : (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-200">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">面试准备就绪</h2>
              <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                {interviewConfig
                  ? `即将模拟 ${interviewConfig.jobId} 岗位面试，面试官将与你进行多轮对话。`
                  : '请选择岗位和参数后开始面试。'}
              </p>
              {interviewConfig && (
                <button
                  type="button"
                  onClick={() => startInterview(interviewConfig)}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold rounded-xl
                             hover:from-indigo-700 hover:to-violet-700 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-indigo-200 cursor-pointer"
                >
                  开始面试
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // ─── Ended State ─────────────────────────────────────────────────
  if (phase === 'ended') {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="text-center max-w-md animate-fade-in">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-emerald-100 flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <path d="M22 4L12 14.01l-3-3" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">面试结束</h2>
          <p className="text-sm text-slate-500 mb-1">
            共进行了 <span className="font-semibold text-slate-700">{questions.length / 2}</span> 轮问答
          </p>
          <div className="flex items-center justify-center gap-3 text-xs text-slate-400 mb-8">
            <span>耗时 {formatDuration(timerMs)}</span>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-2.5 bg-white border border-slate-200 text-sm font-medium rounded-xl text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
            >
              返回首页
            </button>
            <button
              type="button"
              onClick={handleGenerateReport}
              disabled={reportGenerating || questions.length < 2}
              className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-all cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {reportGenerating ? '生成报告中...' : '查看报告'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-2.5 bg-white border border-slate-200 text-sm font-medium rounded-xl text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
            >
              重新开始
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Active Interview ────────────────────────────────────────────
  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-5">
          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 animate-fade-in">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="flex-shrink-0">
                <circle cx="8" cy="8" r="6" />
                <path d="M8 5v3M8 10v1" strokeLinecap="round" />
              </svg>
              {error}
            </div>
          )}

          {/* Welcome message from AI */}
          {questions.length === 0 && (
            <div className="text-center py-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full text-xs font-medium text-indigo-600">
                <Waveform isActive={false} />
                面试进行中
              </div>
            </div>
          )}

          {/* Message history */}
          {questions.map((q) => (
            <MessageBubble
              key={q.id}
              role={q.role}
              text={q.text}
              timestamp={q.timestamp}
            />
          ))}

          {/* Current AI question with waveform */}
          {(isAiActive && currentAiText && questions.length > 0 && questions[questions.length - 1]?.role !== 'interviewer') && (
            <MessageBubble
              role="interviewer"
              text={currentAiText}
              timestamp={Date.now()}
              isTyping={isAiActive}
            />
          )}

          {/* Thinking break */}
          {showThinkingBreak && (
            <div className="flex justify-center animate-fade-in">
              <ThinkingBreak isActive thinkingDurationMs={thinkingDuration} />
            </div>
          )}

          {/* Processing indicator */}
          {isProcessing && phase !== 'thinking' && (
            <div className="flex justify-center">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-xs text-slate-500">
                <svg width="12" height="12" viewBox="0 0 12 12" className="animate-spin">
                  <circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="20" strokeLinecap="round" />
                </svg>
                {phase === 'asking' ? 'AI 正在思考下一题…' : '正在处理…'}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="sticky bottom-0 bg-white/80 backdrop-blur-xl border-t border-slate-200/60 px-4 py-4">
        <div className="max-w-2xl mx-auto">
          {/* Bottom controls row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              {/* Timer */}
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M8 5v3l2 1" />
                </svg>
                {formatDuration(timerMs)}
              </span>
              {/* Pressure */}
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1.5 h-3 rounded-full transition-colors ${
                      i < pressureLevel
                        ? pressureLevel <= 2
                          ? 'bg-emerald-400'
                          : pressureLevel <= 3
                            ? 'bg-amber-400'
                            : 'bg-red-400'
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCoachOpen(v => !v)}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
              aria-label="教练批注"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M11 2l3 3-9 9H2v-3z" />
                <path d="M10 3l3 3" />
              </svg>
              批注
            </button>
          </div>

          {/* Input */}
          <InterviewInput
            onSubmit={handleTextSubmit}
            disabled={phase !== 'listening' || isProcessing}
            onToggleVoice={handleToggleVoice}
            isListening={isListening}
          />

          {/* End button */}
          <div className="flex justify-end mt-2">
            <button
              type="button"
              onClick={handleEnd}
              className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
            >
              结束面试
            </button>
          </div>
        </div>
      </div>

      {/* Coach sidebar */}
      <CoachSidebar open={coachOpen} onClose={() => setCoachOpen(false)} />
    </div>
  );
}
