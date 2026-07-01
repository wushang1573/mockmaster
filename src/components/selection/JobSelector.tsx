import { useState, useMemo } from 'react';
import type { Job, JobCategory } from '@/types/job';
import { SearchBar } from './SearchBar';
import { CategoryTabs } from './CategoryTabs';
import { JobCard } from './JobCard';

interface JobSelectorProps {
  jobs: Job[];
  onSelectJob: (jobId: string) => void;
}

export function JobSelector({ jobs, onSelectJob }: JobSelectorProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<JobCategory | 'all'>('all');

  const filteredJobs = useMemo(() => {
    let result = jobs;
    if (category !== 'all') {
      result = result.filter(j => j.category === category);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(j =>
        j.name.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.requiredSkills.some(s => s.toLowerCase().includes(q))
      );
    }
    return result;
  }, [jobs, category, search]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">选择面试岗位</h1>
        <p className="text-sm text-[#636E72]">共 {jobs.length} 个岗位可供选择</p>
      </div>

      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} />
      </div>

      <div className="mb-6">
        <CategoryTabs active={category} onChange={setCategory} />
      </div>

      {filteredJobs.length === 0 ? (
        <div className="text-center py-12 text-[#9B9B9B] text-sm">
          没有找到匹配的岗位，试试其他关键词？
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              category={job.category}
              onSelect={onSelectJob}
            />
          ))}
        </div>
      )}
    </div>
  );
}
