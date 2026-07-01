export type JobLevel = 'junior' | 'mid' | 'senior' | 'expert';
export type ExperienceLevel = 'fresh' | '1-3' | '3-5' | '5-10' | '10+';
export type InterviewerStyle = 'gentle' | 'technical' | 'stress';
export type JobCategory =
  | 'tech'
  | 'product'
  | 'design'
  | 'operations'
  | 'marketing'
  | 'sales'
  | 'function'
  | 'emerging'
  | 'finance'
  | 'education'
  | 'healthcare'
  | 'other';

export type SystemPromptFn = (name: string, level: string, exp: string) => string;

export interface InterviewerTemplate {
  styleName: string;
  systemPrompt: SystemPromptFn;
  followUpDepth: number;
  pace: number;
  feedbackStyle: string;
}

export interface Job {
  id: string;
  name: string;
  category: JobCategory;
  levels: JobLevel[];
  experienceLevels: ExperienceLevel[];
  description: string;
  requiredSkills: string[];
  interviewerStyles: Record<InterviewerStyle, InterviewerTemplate>;
}
