import type { InterviewReport } from './report';
import type { InterviewQuestion } from './interview';

export interface StoredApiKey {
  provider: 'openai' | 'anthropic' | 'ollama';
  key: string;
  baseUrl?: string;
}

export interface StoredReport {
  id: string;
  report: InterviewReport;
  questions: InterviewQuestion[];
}
