import type { Job, JobCategory } from '@/types/job';
import { CATEGORY_ICONS } from '@/data/categories';

interface JobCardProps {
  job: Job;
  category: JobCategory;
  onSelect: (jobId: string) => void;
}

export function JobCard({ job, category, onSelect }: JobCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(job.id)}
      className="p-3 bg-white border border-[#D4D0C8] rounded-[2px] text-left hover:border-[#2B4C7E] hover:shadow-sm transition-all group"
      aria-label={job.name + ' 面试'}
    >
      <div className="text-base mb-1">{CATEGORY_ICONS[category]}</div>
      <h3 className="text-sm font-semibold text-[#1A1A2E] group-hover:text-[#2B4C7E]">{job.name}</h3>
      <p className="text-xs text-[#9B9B9B] mt-0.5 line-clamp-2">{job.description}</p>
      <div className="flex flex-wrap gap-1 mt-2">
        {job.requiredSkills.slice(0, 3).map(skill => (
          <span key={skill} className="text-[10px] px-1.5 py-0.5 bg-[#F7F4EE] text-[#636E72] rounded-[1px]">
            {skill}
          </span>
        ))}
        {job.requiredSkills.length > 3 && (
          <span className="text-[10px] text-[#9B9B9B]">+{job.requiredSkills.length - 3}</span>
        )}
      </div>
    </button>
  );
}
