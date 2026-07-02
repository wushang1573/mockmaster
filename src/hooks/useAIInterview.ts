import { useState, useCallback, useRef } from 'react';
import { AIManager } from '@/services/aiManager';
import { JOB_DATA, getSystemPrompt } from '@/data/jobs';
import type {
  InterviewPhase,
  InterviewQuestion,
  Rating,
  InterviewConfig,
} from '@/types/interview';
import type { InterviewerStyle } from '@/types/job';
import type { Message } from '@/types/ai';

/**
 * Response shape the AI returns after each exchange.
 * The system prompt instructs the AI to produce JSON-like output containing
 * the next question, a pressure level, and a control signal.
 */
interface AIResponse {
  question: string;
  pressure: number; // 1-5
  thinkingTime: number; // suggested break in ms
  signal: 'continue' | 'next_question' | 'end_interview';
}

const MAX_QUESTIONS = 10;
const MAX_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function extractAIResponse(raw: string): AIResponse {
  // Try to parse JSON block from AI response
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as AIResponse;
      if (parsed.question && typeof parsed.pressure === 'number') {
        return {
          question: parsed.question,
          pressure: Math.max(1, Math.min(5, parsed.pressure)),
          thinkingTime: parsed.thinkingTime ?? 1000,
          signal: parsed.signal ?? 'continue',
        };
      }
    } catch {
      // fall through
    }
  }
  // Fallback: treat entire response as question
  return {
    question: raw.trim(),
    pressure: 1,
    thinkingTime: 1000,
    signal: 'continue',
  };
}

export function useAIInterview() {
  const [phase, setPhase] = useState<InterviewPhase>('idle');
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [pressureLevel, setPressureLevel] = useState(1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const aiManagerRef = useRef<AIManager | null>(null);
  const configRef = useRef<InterviewConfig | null>(null);
  const startTimeRef = useRef<number>(0);
  const abortRef = useRef<boolean>(false);

  const getJob = useCallback((jobId: string) => {
    return JOB_DATA.find((j) => j.id === jobId);
  }, []);

  const buildMessages = useCallback(
    (
      systemPrompt: string,
      history: InterviewQuestion[],
      extraContext?: string,
    ): Message[] => {
      const messages: Message[] = [{ role: 'system', content: systemPrompt }];

      // Include last 3 exchanges for brevity
      const recentExchanges = history.slice(-6); // 3 pairs of q+a
      for (const q of recentExchanges) {
        messages.push({
          role: q.role === 'interviewer' ? 'user' : 'assistant',
          content: q.text,
        });
      }

      if (extraContext) {
        messages.push({ role: 'user', content: extraContext });
      }

      return messages;
    },
    [],
  );

  const askAI = useCallback(
    async (
      messages: Message[],
      onChunk?: (chunk: string) => void,
    ): Promise<string> => {
      if (!aiManagerRef.current) {
        throw new Error('AIManager not initialized. Call startInterview first.');
      }
      if (abortRef.current) {
        throw new Error('Interview aborted');
      }

      if (onChunk) {
        return aiManagerRef.current.askWithStream(messages, onChunk);
      }
      return aiManagerRef.current.ask(messages);
    },
    [],
  );

  const startInterview = useCallback(
    (config: InterviewConfig, onChunk?: (chunk: string) => void) => {
      const job = getJob(config.jobId);
      if (!job) {
        setError(`Job not found: ${config.jobId}`);
        return;
      }

      // Reset state
      setPhase('asking');
      setQuestions([]);
      setPressureLevel(1);
      setCurrentQuestionIndex(0);
      setIsProcessing(true);
      setError(null);
      abortRef.current = false;

      const style = config.style as InterviewerStyle;
      const systemPrompt = getSystemPrompt(
        job,
        style,
        config.level,
        config.experience,
      );

      aiManagerRef.current = new AIManager();
      configRef.current = config;
      startTimeRef.current = Date.now();

      const initialMessages: Message[] = [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content:
            '面试开始。请直接问第一个问题，不要有多余的寒暄。请按指定格式返回 JSON：{"question":"问题文本","pressure":1,"thinkingTime":1000,"signal":"continue"}',
        },
      ];

      askAI(initialMessages, onChunk)
        .then((raw) => {
          const response = extractAIResponse(raw);
          const question: InterviewQuestion = {
            id: generateId(),
            role: 'interviewer',
            text: response.question,
            timestamp: Date.now(),
          };
          setQuestions([question]);
          setPressureLevel(response.pressure);
          setPhase('listening');
          setIsProcessing(false);
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message : String(err);
          setError(`AI 请求失败: ${msg}`);
          setPhase('idle');
          setIsProcessing(false);
        });
    },
    [getJob, askAI],
  );

  const submitAnswer = useCallback(
    (text: string, onChunk?: (chunk: string) => void) => {
      if (!configRef.current || !aiManagerRef.current) {
        setError('Interview not started');
        return;
      }

      if (abortRef.current) {
        return;
      }

      // Append candidate answer
      const answer: InterviewQuestion = {
        id: generateId(),
        role: 'candidate',
        text,
        timestamp: Date.now(),
      };
      setQuestions((prev) => [...prev, answer]);
      setPhase('thinking');
      setIsProcessing(true);

      const config = configRef.current!;
      const job = getJob(config.jobId);
      if (!job) {
        setError(`Job not found: ${config.jobId}`);
        setPhase('ended');
        setIsProcessing(false);
        return;
      }

      const style = config.style as InterviewerStyle;
      const systemPrompt = getSystemPrompt(job, style, config.level, config.experience);

      // Check termination conditions
      const elapsed = Date.now() - startTimeRef.current;
      if (
        currentQuestionIndex >= MAX_QUESTIONS ||
        elapsed > MAX_DURATION_MS
      ) {
        // Ask AI to end the interview
        const messages = buildMessages(systemPrompt, [...questions, answer],
          '面试已达到最大问题数量或时间限制，请生成总结评价并结束面试。');
        askAI(messages, onChunk)
          .then(() => {
            setPhase('ended');
            setIsProcessing(false);
          })
          .catch((err) => {
            const msg = err instanceof Error ? err.message : String(err);
            setError(`AI 请求失败: ${msg}`);
            setPhase('ended');
            setIsProcessing(false);
          });
        return;
      }

      // Build messages with recent history
      const messages = buildMessages(systemPrompt, [...questions, answer]);

      askAI(messages, onChunk)
        .then((raw) => {
          const response = extractAIResponse(raw);

          // Update pressure level
          setPressureLevel(response.pressure);

          if (response.signal === 'end_interview') {
            setPhase('ended');
            setIsProcessing(false);
            return;
          }

          if (response.signal === 'next_question') {
            setCurrentQuestionIndex((prev) => prev + 1);
          }

          const question: InterviewQuestion = {
            id: generateId(),
            role: 'interviewer',
            text: response.question,
            timestamp: Date.now(),
          };
          setQuestions((prev) => [...prev, question]);
          setPhase('listening');
          setIsProcessing(false);
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message : String(err);
          setError(`AI 请求失败: ${msg}`);
          setPhase('listening');
          setIsProcessing(false);
        });
    },
    [buildMessages, currentQuestionIndex, getJob, askAI, questions],
  );

  const endInterview = useCallback(() => {
    abortRef.current = true;
    setPhase('ended');
    setIsProcessing(false);
  }, []);

  const getRating = useCallback(async (): Promise<Rating> => {
    if (!aiManagerRef.current || questions.length === 0) {
      throw new Error('No interview data to generate rating');
    }

    setIsProcessing(true);
    setError(null);

    const config = configRef.current!;
    const job = getJob(config.jobId);
    if (!job) {
      setError(`Job not found: ${config.jobId}`);
      setIsProcessing(false);
      throw new Error(`Job not found: ${config.jobId}`);
    }

    const style = config.style as InterviewerStyle;
    const systemPrompt = getSystemPrompt(job, style, config.level, config.experience);

    const historyText = questions
      .map((q) => `${q.role === 'interviewer' ? '面试官' : '候选人'}: ${q.text}`)
      .join('\n');

    const messages: Message[] = [
      {
        role: 'system',
        content: `${systemPrompt}\n\n你现在需要基于以上面试记录对候选人进行评分。请严格按以下 JSON 格式返回：\n{\n  "overall": 8,\n  "communication": 7,\n  "logic": 8,\n  "technicalDepth": 9,\n  "adaptability": 7,\n  "structure": 8,\n  "stressResistance": 6,\n  "comments": [\n    {"type": "strength", "text": "优点描述"},\n    {"type": "improvement", "text": "改进建议"}\n  ]\n}`,
      },
      { role: 'user', content: `请对以下面试记录进行评分：\n${historyText}` },
    ];

    try {
      const raw = await aiManagerRef.current.ask(messages);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const rating = JSON.parse(jsonMatch[0]) as Rating;
        // Validate and default missing fields
        const validated: Rating = {
          overall: rating.overall ?? 0,
          communication: rating.communication ?? 0,
          logic: rating.logic ?? 0,
          technicalDepth: rating.technicalDepth ?? 0,
          adaptability: rating.adaptability ?? 0,
          structure: rating.structure ?? 0,
          stressResistance: rating.stressResistance ?? 0,
          comments: rating.comments ?? [],
        };
        setIsProcessing(false);
        return validated;
      }
      // Fallback rating
      const fallback: Rating = {
        overall: 5,
        communication: 5,
        logic: 5,
        technicalDepth: 5,
        adaptability: 5,
        structure: 5,
        stressResistance: 5,
        comments: [{ type: 'strength', text: '完成了面试流程' }],
      };
      setIsProcessing(false);
      return fallback;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(`评分生成失败: ${msg}`);
      setIsProcessing(false);
      throw err;
    }
  }, [aiManagerRef, questions, getJob]);

  const reset = useCallback(() => {
    abortRef.current = true;
    setPhase('idle');
    setQuestions([]);
    setPressureLevel(1);
    setCurrentQuestionIndex(0);
    setIsProcessing(false);
    setError(null);
    aiManagerRef.current = null;
    configRef.current = null;
  }, []);

  return {
    phase,
    questions,
    pressureLevel,
    currentQuestionIndex,
    isProcessing,
    error,
    startInterview,
    submitAnswer,
    endInterview,
    getRating,
    reset,
  };
}
