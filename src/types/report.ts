export interface DimensionScore {
  name: string;
  value: number;
}

export interface QuestionReview {
  question: string;
  answer: string;
  aiComment: string;
  score: number;
}

export interface InterviewReport {
  sessionId: string;
  jobId: string;
  jobName: string;
  level: string;
  style: string;
  duration: number;
  overallScore: number;
  dimensions: DimensionScore[];
  questionReviews: QuestionReview[];
  strengths: string[];
  improvements: string[];
  createdAt: number;
}
