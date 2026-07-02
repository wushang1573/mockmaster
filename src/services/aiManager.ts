import { askOpenAI } from './openaiAdapter';
import { askAnthropic } from './anthropicAdapter';
import { askOllama } from './ollamaAdapter';
import type { Message } from '@/types/ai';

// ─── Mock responses for development/demo ──────────────────────────

const MOCK_RESPONSES: Record<'intro' | 'followUp' | 'deep' | 'wrapUp', string> = {
  intro: JSON.stringify({
    question: '请先做一个简单的自我介绍，包括你的技术背景和项目经验。',
    pressure: 1,
    thinkingTime: 1000,
    signal: 'continue' as const,
  }),
  followUp: JSON.stringify({
    question: '你刚才提到了 React 项目，能具体说说你在项目中遇到的最大技术挑战是什么吗？你是怎么解决的？',
    pressure: 2,
    thinkingTime: 3000,
    signal: 'continue' as const,
  }),
  deep: JSON.stringify({
    question: '好的，那我们深入聊聊。假设你的应用现在有 10 万日活用户，页面加载时间超过 3 秒，你会从哪些方面去分析和优化？',
    pressure: 3,
    thinkingTime: 3000,
    signal: 'continue' as const,
  }),
  wrapUp: JSON.stringify({
    question: '最后一个问题，你未来 3 年的职业规划是什么？',
    pressure: 1,
    thinkingTime: 1000,
    signal: 'end_interview' as const,
  }),
};

let mockIndex = 0;

function getMockResponse(_messages: Message[]): string {
  mockIndex++;
  if (mockIndex <= 1) return MOCK_RESPONSES.intro;
  if (mockIndex === 2) return MOCK_RESPONSES.followUp;
  if (mockIndex === 3) return MOCK_RESPONSES.deep;
  return MOCK_RESPONSES.wrapUp;
}

/**
 * Unified AI manager that tries providers in order with automatic fallback.
 *
 * Priority: OpenAI -> Anthropic -> Ollama (local) -> Mock (demo mode)
 */
export class AIManager {
  private readonly openaiKey: string | undefined;
  private readonly anthropicKey: string | undefined;
  private readonly ollamaBaseUrl: string | undefined;

  constructor(options?: {
    openaiKey?: string;
    anthropicKey?: string;
    ollamaBaseUrl?: string;
  }) {
    this.openaiKey = options?.openaiKey;
    this.anthropicKey = options?.anthropicKey;
    this.ollamaBaseUrl = options?.ollamaBaseUrl;
  }

  async ask(messages: Message[]): Promise<string> {
    const errors: string[] = [];

    // Try OpenAI if key is configured
    if (this.openaiKey) {
      try {
        return await askOpenAI(messages, this.openaiKey);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`OpenAI: ${msg}`);
      }
    }

    // Try Anthropic if key is configured
    if (this.anthropicKey) {
      try {
        return await askAnthropic(messages, this.anthropicKey);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`Anthropic: ${msg}`);
      }
    }

    // Try Ollama (local, no key needed)
    try {
      return await askOllama(messages, this.ollamaBaseUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`Ollama: ${msg}`);
    }

    // Demo mode: return mock responses when all providers fail
    console.warn('[MockMaster] All AI providers unavailable, using demo mode.');
    return getMockResponse(messages);
  }

  async askWithStream(
    messages: Message[],
    onChunk: (chunk: string) => void
  ): Promise<string> {
    const reply = await this.ask(messages);
    onChunk(reply);
    return reply;
  }
}
