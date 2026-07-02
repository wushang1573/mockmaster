import { describe, it, expect, vi } from 'vitest';
import { AIManager } from './aiManager';
import * as openaiAdapter from './openaiAdapter';
import * as anthropicAdapter from './anthropicAdapter';
import * as ollamaAdapter from './ollamaAdapter';

vi.mock('./openaiAdapter', () => ({
  askOpenAI: vi.fn(),
}));

vi.mock('./anthropicAdapter', () => ({
  askAnthropic: vi.fn(),
}));

vi.mock('./ollamaAdapter', () => ({
  askOllama: vi.fn(),
}));

describe('AIManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses OpenAI when key is configured and it succeeds', async () => {
    vi.mocked(openaiAdapter.askOpenAI).mockResolvedValue('Hello from OpenAI');

    const manager = new AIManager({ openaiKey: 'sk-test' });
    const result = await manager.ask([{ role: 'user', content: 'Hi' }]);

    expect(result).toBe('Hello from OpenAI');
    expect(openaiAdapter.askOpenAI).toHaveBeenCalledTimes(1);
  });

  it('falls back to Anthropic when OpenAI fails', async () => {
    vi.mocked(openaiAdapter.askOpenAI).mockRejectedValue(new Error('Auth failed'));
    vi.mocked(anthropicAdapter.askAnthropic).mockResolvedValue('Hello from Anthropic');

    const manager = new AIManager({
      openaiKey: 'sk-bad',
      anthropicKey: 'sk-ant-test',
    });
    const result = await manager.ask([{ role: 'user', content: 'Hi' }]);

    expect(result).toBe('Hello from Anthropic');
    expect(openaiAdapter.askOpenAI).toHaveBeenCalledTimes(1);
    expect(anthropicAdapter.askAnthropic).toHaveBeenCalledTimes(1);
  });

  it('falls back to Ollama when both cloud providers fail', async () => {
    vi.mocked(openaiAdapter.askOpenAI).mockRejectedValue(new Error('Network error'));
    vi.mocked(anthropicAdapter.askAnthropic).mockRejectedValue(new Error('Rate limited'));
    vi.mocked(ollamaAdapter.askOllama).mockResolvedValue('Hello from local');

    const manager = new AIManager({
      openaiKey: 'sk-test',
      anthropicKey: 'sk-ant-test',
    });
    const result = await manager.ask([{ role: 'user', content: 'Hi' }]);

    expect(result).toBe('Hello from local');
    expect(openaiAdapter.askOpenAI).toHaveBeenCalledTimes(1);
    expect(anthropicAdapter.askAnthropic).toHaveBeenCalledTimes(1);
    expect(ollamaAdapter.askOllama).toHaveBeenCalledTimes(1);
  });

  it('falls back to mock responses when all providers fail', async () => {
    vi.mocked(openaiAdapter.askOpenAI).mockRejectedValue(new Error('Timeout'));
    vi.mocked(anthropicAdapter.askAnthropic).mockRejectedValue(new Error('Timeout'));
    vi.mocked(ollamaAdapter.askOllama).mockRejectedValue(new Error('Connection refused'));

    const manager = new AIManager({
      openaiKey: 'sk-test',
      anthropicKey: 'sk-ant-test',
    });

    const result = await manager.ask([{ role: 'user', content: 'Hi' }]);
    expect(result).toContain('自我介绍');
    expect(result).toContain('continue');
  });

  it('skips OpenAI when no key provided', async () => {
    vi.mocked(anthropicAdapter.askAnthropic).mockResolvedValue('Direct to Anthropic');

    const manager = new AIManager({ anthropicKey: 'sk-ant-test' });
    const result = await manager.ask([{ role: 'user', content: 'Hi' }]);

    expect(result).toBe('Direct to Anthropic');
    expect(openaiAdapter.askOpenAI).not.toHaveBeenCalled();
  });

  it('delivers full response via askWithStream callback', async () => {
    const onChunk = vi.fn();
    vi.mocked(openaiAdapter.askOpenAI).mockResolvedValue('Streaming reply');

    const manager = new AIManager({ openaiKey: 'sk-test' });
    const result = await manager.askWithStream(
      [{ role: 'user', content: 'Hi' }],
      onChunk
    );

    expect(result).toBe('Streaming reply');
    expect(onChunk).toHaveBeenCalledWith('Streaming reply');
  });
});
