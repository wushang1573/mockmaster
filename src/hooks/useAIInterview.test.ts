import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAIInterview } from './useAIInterview';
import * as aiManagerModule from '@/services/aiManager';
import type { InterviewConfig } from '@/types/interview';

// Mock AIManager
class MockAIManager {
  responses: string[] = [];
  index = 0;

  constructor(responses: string[]) {
    this.responses = responses;
  }

  async ask(_messages: unknown[]): Promise<string> {
    const resp = this.responses[this.index++] ?? this.responses[this.responses.length - 1];
    return resp ?? '';
  }

  async askWithStream(
    _messages: unknown[],
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    const resp = await this.ask(_messages);
    onChunk(resp);
    return resp;
  }
}

vi.mock('@/services/aiManager', () => ({
  AIManager: vi.fn(function (this: MockAIManager, ...args: unknown[]) {
    return new MockAIManager(...(args as [string[]]));
  }),
}));

// Mock JOB_DATA and getSystemPrompt
vi.mock('@/data/jobs', () => ({
  JOB_DATA: [
    {
      id: 'test-job',
      name: '测试工程师',
      category: 'tech',
      levels: ['junior', 'mid', 'senior'],
      experienceLevels: ['fresh', '1-3', '3-5'],
      description: '测试描述',
      requiredSkills: ['测试', '自动化'],
      interviewerStyles: {
        gentle: {
          styleName: '温和',
          systemPrompt: () => 'gentle system prompt',
          followUpDepth: 2,
          pace: 3,
          feedbackStyle: 'positive',
        },
        technical: {
          styleName: '技术',
          systemPrompt: () => 'technical system prompt',
          followUpDepth: 4,
          pace: 2,
          feedbackStyle: 'neutral',
        },
        stress: {
          styleName: '压力',
          systemPrompt: () => 'stress system prompt',
          followUpDepth: 5,
          pace: 1,
          feedbackStyle: 'critical',
        },
      },
    },
  ],
  getSystemPrompt: vi.fn((_job, _style, _level, _exp) => 'system prompt'),
}));

const CONFIG: InterviewConfig = {
  jobId: 'test-job',
  level: 'mid',
  experience: '1-3',
  style: 'gentle',
};

describe('useAIInterview', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with idle state', () => {
    const { result } = renderHook(() => useAIInterview());

    expect(result.current.phase).toBe('idle');
    expect(result.current.questions).toEqual([]);
    expect(result.current.pressureLevel).toBe(1);
    expect(result.current.currentQuestionIndex).toBe(0);
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('startInterview initializes state correctly and asks AI', async () => {
    const mockManager = new MockAIManager([
      JSON.stringify({
        question: '自我介绍一下',
        pressure: 2,
        thinkingTime: 1000,
        signal: 'continue',
      }),
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    await act(async () => {
      result.current.startInterview(CONFIG);
    });

    // After startInterview, the hook enters 'asking' then transitions to 'listening'
    // Since the AI call is async, we need to wait for it to settle
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.phase).toBe('listening');
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.questions).toHaveLength(1);
    expect(result.current.questions[0]!.role).toBe('interviewer');
    expect(result.current.questions[0]!.text).toBe('自我介绍一下');
    expect(result.current.pressureLevel).toBe(2);
    expect(result.current.error).toBeNull();
  });

  it('submitAnswer appends question to history and generates follow-up', async () => {
    const mockManager = new MockAIManager([
      // First call: initial question
      JSON.stringify({
        question: '自我介绍一下',
        pressure: 2,
        thinkingTime: 1000,
        signal: 'continue',
      }),
      // Second call: follow-up after answer
      JSON.stringify({
        question: '你提到了 React，说说 hooks 的原理',
        pressure: 3,
        thinkingTime: 2000,
        signal: 'continue',
      }),
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    // Start interview
    await act(async () => {
      result.current.startInterview(CONFIG);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.phase).toBe('listening');
    expect(result.current.questions).toHaveLength(1);

    // Submit answer
    await act(async () => {
      result.current.submitAnswer('好的，我熟悉 React hooks...');
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.phase).toBe('listening');
    expect(result.current.questions).toHaveLength(3);
    expect(result.current.questions[0]!.role).toBe('interviewer');
    expect(result.current.questions[0]!.text).toBe('自我介绍一下');
    expect(result.current.questions[1]!.role).toBe('candidate');
    expect(result.current.questions[1]!.text).toBe('好的，我熟悉 React hooks...');
    expect(result.current.questions[2]!.role).toBe('interviewer');
    expect(result.current.questions[2]!.text).toBe('你提到了 React，说说 hooks 的原理');
    expect(result.current.pressureLevel).toBe(3);
  });

  it('endInterview sets phase to ended', async () => {
    const mockManager = new MockAIManager([
      JSON.stringify({
        question: '你好',
        pressure: 1,
        thinkingTime: 500,
        signal: 'continue',
      }),
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    await act(async () => {
      result.current.startInterview(CONFIG);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.phase).toBe('listening');

    await act(() => {
      result.current.endInterview();
    });

    expect(result.current.phase).toBe('ended');
    expect(result.current.isProcessing).toBe(false);
  });

  it('pressure level updates correctly based on AI response', async () => {
    const mockManager = new MockAIManager([
      JSON.stringify({
        question: '第一题',
        pressure: 1,
        thinkingTime: 500,
        signal: 'continue',
      }),
      JSON.stringify({
        question: '第二题（加压）',
        pressure: 4,
        thinkingTime: 1000,
        signal: 'continue',
      }),
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    await act(async () => {
      result.current.startInterview(CONFIG);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.pressureLevel).toBe(1);

    await act(async () => {
      result.current.submitAnswer('回答一');
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.pressureLevel).toBe(4);
  });

  it('handles AI returning end_interview signal', async () => {
    const mockManager = new MockAIManager([
      JSON.stringify({
        question: '你好',
        pressure: 1,
        thinkingTime: 500,
        signal: 'continue',
      }),
      JSON.stringify({
        question: '面试结束，感谢参与',
        pressure: 1,
        thinkingTime: 500,
        signal: 'end_interview',
      }),
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    await act(async () => {
      result.current.startInterview(CONFIG);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    await act(async () => {
      result.current.submitAnswer('回答一');
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.phase).toBe('ended');
  });

  it('handles non-JSON AI response gracefully', async () => {
    const mockManager = new MockAIManager([
      '请介绍一下你的项目经验',
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    await act(async () => {
      result.current.startInterview(CONFIG);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    // Should fall back to treating text as question with default pressure
    expect(result.current.phase).toBe('listening');
    expect(result.current.questions).toHaveLength(1);
    expect(result.current.questions[0]!.text).toBe('请介绍一下你的项目经验');
    expect(result.current.pressureLevel).toBe(1);
  });

  it('onChunk callback receives streamed text', async () => {
    const chunks: string[] = [];
    const mockManager = new MockAIManager([
      JSON.stringify({
        question: '你好',
        pressure: 1,
        thinkingTime: 500,
        signal: 'continue',
      }),
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    await act(async () => {
      result.current.startInterview(CONFIG, (chunk) => {
        chunks.push(chunk);
      });
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toContain('question');
  });

  it('reset clears all state', async () => {
    const mockManager = new MockAIManager([
      JSON.stringify({
        question: '你好',
        pressure: 2,
        thinkingTime: 500,
        signal: 'continue',
      }),
    ]);

    (aiManagerModule.AIManager as Mock).mockImplementation(
      () => mockManager,
    );

    const { result } = renderHook(() => useAIInterview());

    await act(async () => {
      result.current.startInterview(CONFIG);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.phase).toBe('listening');
    expect(result.current.questions).toHaveLength(1);

    await act(() => {
      result.current.reset();
    });

    expect(result.current.phase).toBe('idle');
    expect(result.current.questions).toEqual([]);
    expect(result.current.pressureLevel).toBe(1);
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error when job ID is not found', () => {
    const { result } = renderHook(() => useAIInterview());

    act(() => {
      result.current.startInterview({
        jobId: 'nonexistent',
        level: 'mid',
        experience: '1-3',
        style: 'gentle',
      });
    });

    expect(result.current.error).toContain('nonexistent');
    expect(result.current.phase).toBe('idle');
  });
});
