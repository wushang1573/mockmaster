import { get, set, del } from 'idb-keyval';
import type { StoredApiKey, StoredReport } from '@/types/store';
import type { InterviewSession } from '@/types/interview';

const API_KEYS_KEY = 'mm_api_keys';
const REPORTS_KEY = 'mm_reports';
const SESSIONS_KEY = 'mm_sessions';

export async function getApiKeys(): Promise<StoredApiKey[]> {
  return (await get(API_KEYS_KEY)) as StoredApiKey[] || [];
}

export async function saveApiKey(item: StoredApiKey): Promise<void> {
  const existing = (await getApiKeys()) as StoredApiKey[];
  const filtered = existing.filter(k => k.provider !== item.provider);
  await set(API_KEYS_KEY, [...filtered, item]);
}

export async function deleteApiKey(provider: string): Promise<void> {
  const existing = (await getApiKeys()) as StoredApiKey[];
  await set(API_KEYS_KEY, existing.filter(k => k.provider !== provider));
}

export async function getReports(): Promise<StoredReport[]> {
  return (await get(REPORTS_KEY)) as StoredReport[] || [];
}

export async function saveReport(item: StoredReport): Promise<void> {
  const existing = (await getReports()) as StoredReport[];
  await set(REPORTS_KEY, [item, ...existing]);
}

export async function deleteReport(id: string): Promise<void> {
  const existing = (await getReports()) as StoredReport[];
  await set(REPORTS_KEY, existing.filter(r => r.id !== id));
}

export async function saveSession(session: InterviewSession): Promise<void> {
  await set(SESSIONS_KEY, session);
}

export async function getSession(): Promise<InterviewSession | undefined> {
  return await get(SESSIONS_KEY);
}

export async function clearAll(): Promise<void> {
  await Promise.all([
    set(API_KEYS_KEY, []),
    set(REPORTS_KEY, []),
    del(SESSIONS_KEY),
  ]);
}
