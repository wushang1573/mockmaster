import { useState, useEffect } from 'react';
import jobsData from '@/data/jobs.json';
import type { Job, InterviewerStyle } from '@/types/job';
import type { StoredApiKey } from '@/types/store';
import { ArchiveCabinet } from '@/components/selection/ArchiveCabinet';
import { ApiKeyInput } from '@/components/selection/ApiKeyInput';
import { getApiKeys, saveApiKey } from '@/utils/store';

interface HomePageProps {
  onStartInterview: (jobId: string, level: string, experience: string, style: InterviewerStyle) => void;
}

export function HomePage({ onStartInterview }: HomePageProps) {
  const jobs = jobsData as Job[];
  const [hasKeys, setHasKeys] = useState(false);

  useEffect(() => {
    getApiKeys().then(keys => {
      setHasKeys(keys.length > 0);
    });
  }, []);

  const handleSaveKey = async (storedKey: StoredApiKey) => {
    await saveApiKey(storedKey);
    setHasKeys(true);
  };

  const handleSelectJob = (jobId: string, level: string, experience: string, style: InterviewerStyle) => {
    onStartInterview(jobId, level, experience, style);
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E]">
      {!hasKeys && (
        <div className="max-w-4xl mx-auto px-4 md:pt-6 pt-3">
          <ApiKeyInput onSave={handleSaveKey} />
        </div>
      )}
      <ArchiveCabinet jobs={jobs} onSelectJob={handleSelectJob} />
    </div>
  );
}
