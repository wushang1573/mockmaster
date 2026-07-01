import { askOpenAI } from './openaiAdapter';
import { askAnthropic } from './anthropicAdapter';
import { askOllama } from './ollamaAdapter';
import type { Message } from '@/types/ai';

/**
 * Unified AI manager that tries providers in order with automatic fallback.
 *
 * Priority: OpenAI -> Anthropic -> Ollama (local)
 *
 * Usage:
 *   const manager = new AIManager({ openaiKey: 'sk-...' });
 *   const reply = await manager.ask([{ role: 'user', content: 'Hello' }]);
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

  /**
   * Ask the AI for a response, trying all configured providers with fallback.
   * @param messages - Chat messages
   * @returns The AI's reply text
   * @throws Error if all providers fail
   */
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

    throw new Error(
      `All AI providers failed:\n${errors.join('\n')}`
    );
  }

  /**
   * Ask with streaming support, delivering chunks via callback.
   * @param messages - Chat messages
   * @param onChunk - Callback for each streaming chunk
   * @returns The full assembled response text
   * @throws Error if all providers fail
   */
  async askWithStream(
    messages: Message[],
    onChunk: (chunk: string) => void
  ): Promise<string> {
    // Streaming is only available for providers that support it natively.
    // For now, fall back to non-streaming and deliver the full response.
    // This can be extended later with actual streaming implementations.
    const reply = await this.ask(messages);
    onChunk(reply);
    return reply;
  }
}
