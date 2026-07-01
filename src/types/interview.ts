import type { JobLevel, ExperienceLevel, InterviewerStyle } from './job';

export type InterviewPhase =
  | 'idle'
  | 'asking'
  | 'listening'
  | 'thinking'
  | 'paused'
  | 'ended';

export type QuestionRole = 'interviewer' | 'candidate';

export interface InterviewQuestion {
  id: string;
  role: QuestionRole;
  text: string;
  timestamp: number;
  isSpoken?: boolean;
}

export interface Rating {
  overall: number;
  communication: number;
  logic: number;
  technicalDepth: number;
  adaptability: number;
  structure: number;
  stressResistance: number;
  comments: CommentEntry[];
}

export interface CommentEntry {
  type: 'strength' | 'improvement';
  text: string;
}

export interface InterviewSession {
  id: string;
  jobId: string;
  jobName: string;
  level: JobLevel;
  experience: ExperienceLevel;
  style: InterviewerStyle;
  questions: InterviewQuestion[];
  phase: InterviewPhase;
  startTime: number;
  endTime?: number;
  pressureLevel: number;
  totalDuration?: number;
  rating?: Rating;
}

export interface InterviewConfig {
  jobId: string;
  level: JobLevel;
  experience: ExperienceLevel;
  style: InterviewerStyle;
}
