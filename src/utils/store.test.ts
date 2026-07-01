import { describe, it, expect, beforeEach } from 'vitest';
import {
  getApiKeys,
  saveApiKey,
  deleteApiKey,
  getReports,
  saveReport,
  deleteReport,
  saveSession,
  getSession,
  clearAll,
} from './store';
import type { StoredApiKey, StoredReport } from '@/types/store';
import type { InterviewReport } from '@/types/report';
import type { InterviewSession } from '@/types/interview';
import type { JobLevel, ExperienceLevel, InterviewerStyle } from '@/types/job';

function makeReport(overrides: Partial<InterviewReport> = {}): InterviewReport {
  return {
    sessionId: 's1',
    jobId: 'frontend',
    jobName: '前端工程师',
    level: 'mid',
    style: 'gentle',
    duration: 600,
    overallScore: 82,
    dimensions: [{ name: '表达能力', value: 85 }, { name: '逻辑思维', value: 78 }],
    questionReviews: [],
    strengths: ['表达清晰'],
    improvements: ['技术深度不足'],
    createdAt: Date.now(),
    ...overrides,
  };
}

function makeSession(overrides: Partial<InterviewSession> = {}): InterviewSession {
  return {
    id: 'sess-1',
    jobId: 'frontend',
    jobName: '前端工程师',
    level: 'mid' as JobLevel,
    experience: '1-3' as ExperienceLevel,
    style: 'gentle' as InterviewerStyle,
    questions: [],
    phase: 'idle',
    startTime: Date.now(),
    pressureLevel: 50,
    ...overrides,
  };
}

function makeStoredReport(overrides: Partial<StoredReport> = {}): StoredReport {
  return {
    id: 'r1',
    report: makeReport(),
    questions: [],
    ...overrides,
  };
}

function makeStoredApiKey(provider: 'openai' | 'anthropic' | 'ollama' = 'openai', key: string = 'sk-test'): StoredApiKey {
  return { provider, key };
}

describe('store', () => {
  beforeEach(() => clearAll());

  it('should save and retrieve API keys', async () => {
    const key: StoredApiKey = { provider: 'openai', key: 'sk-test123' };
    await saveApiKey(key);
    const keys = await getApiKeys();
    expect(keys).toHaveLength(1);
    expect(keys[0]!.provider).toBe('openai');
    expect(keys[0]!.key).toBe('sk-test123');
  });

  it('should return empty array when no API keys saved', async () => {
    const keys = await getApiKeys();
    expect(keys).toHaveLength(0);
  });

  it('should update existing API key provider', async () => {
    await saveApiKey({ provider: 'openai', key: 'sk-old' });
    await saveApiKey({ provider: 'openai', key: 'sk-new' });
    const keys = await getApiKeys();
    expect(keys).toHaveLength(1);
    expect(keys[0]!.key).toBe('sk-new');
  });

  it('should store multiple providers independently', async () => {
    await saveApiKey({ provider: 'openai', key: 'sk-openai' });
    await saveApiKey({ provider: 'anthropic', key: 'sk-anthropic' });
    const keys = await getApiKeys();
    expect(keys).toHaveLength(2);
  });

  it('should delete an API key by provider', async () => {
    await saveApiKey({ provider: 'openai', key: 'sk-test' });
    await saveApiKey({ provider: 'anthropic', key: 'sk-other' });
    await deleteApiKey('openai');
    const keys = await getApiKeys();
    expect(keys).toHaveLength(1);
    expect(keys[0]!.provider).toBe('anthropic');
  });

  it('should save and retrieve reports', async () => {
    const report = makeStoredReport({ id: 'r1' });
    await saveReport(report);
    const reports = await getReports();
    expect(reports).toHaveLength(1);
    expect(reports[0]!.report.overallScore).toBe(82);
  });

  it('should return empty array when no reports saved', async () => {
    const reports = await getReports();
    expect(reports).toHaveLength(0);
  });

  it('should prepend new reports', async () => {
    await saveReport(makeStoredReport({ id: 'r1', report: makeReport({ overallScore: 50 }) }));
    await saveReport(makeStoredReport({ id: 'r2', report: makeReport({ overallScore: 90 }) }));
    const reports = await getReports();
    expect(reports).toHaveLength(2);
    expect(reports[0]!.id).toBe('r2');
    expect(reports[1]!.id).toBe('r1');
  });

  it('should delete a report by id', async () => {
    await saveReport(makeStoredReport({ id: 'r1' }));
    await deleteReport('r1');
    const reports = await getReports();
    expect(reports).toHaveLength(0);
  });

  it('should save and retrieve session', async () => {
    const session = makeSession({ id: 'sess-1' });
    await saveSession(session);
    const retrieved = await getSession();
    expect(retrieved).toBeDefined();
    expect(retrieved!.id).toBe('sess-1');
  });

  it('should return undefined for missing session', async () => {
    const session = await getSession();
    expect(session).toBeUndefined();
  });

  it('should clear all data', async () => {
    await saveApiKey(makeStoredApiKey('openai', 'sk-test'));
    await saveReport(makeStoredReport({ id: 'r1' }));
    await saveSession(makeSession({ id: 'sess-1' }));

    await clearAll();

    expect(await getApiKeys()).toHaveLength(0);
    expect(await getReports()).toHaveLength(0);
    expect(await getSession()).toBeUndefined();
  });
});
