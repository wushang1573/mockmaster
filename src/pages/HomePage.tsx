import jobsData from '@/data/jobs.json';
import type { Job, InterviewerStyle } from '@/types/job';
import { ArchiveCabinet } from '@/components/selection/ArchiveCabinet';

interface HomePageProps {
  onStartInterview: (jobId: string, level: string, experience: string, style: InterviewerStyle) => void;
}

export function HomePage({ onStartInterview }: HomePageProps) {
  const jobs = jobsData as Job[];

  const handleSelectJob = (jobId: string, level: string, experience: string, style: InterviewerStyle) => {
    onStartInterview(jobId, level, experience, style);
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E]">
      <ArchiveCabinet jobs={jobs} onSelectJob={handleSelectJob} />
    </div>
  );
}
