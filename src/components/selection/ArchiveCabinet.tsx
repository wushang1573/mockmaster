import { useState, useMemo, useCallback } from 'react';
import type { Job, JobCategory, InterviewerStyle } from '@/types/job';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '@/data/categories';

interface ArchiveCabinetProps {
  jobs: Job[];
  onSelectJob: (jobId: string, level: string, experience: string, style: InterviewerStyle) => void;
}

export function ArchiveCabinet({ jobs, onSelectJob }: ArchiveCabinetProps) {
  const [search, setSearch] = useState('');
  const [openCategories, setOpenCategories] = useState<Set<JobCategory>>(new Set());
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState('mid');
  const [selectedExperience, setSelectedExperience] = useState('1-3');
  const [selectedStyle, setSelectedStyle] = useState<InterviewerStyle>('gentle');
  const [showLevelSelector, setShowLevelSelector] = useState(false);

  // Group jobs by category
  const categories = useMemo(() => {
    const map = new Map<JobCategory, Job[]>();
    jobs.forEach(job => {
      if (!map.has(job.category)) map.set(job.category, []);
      map.get(job.category)!.push(job);
    });
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [jobs]);

  // Filter categories by search
  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categories;
    const q = search.trim().toLowerCase();
    return categories.filter(([cat, catJobs]) =>
      catJobs.some(j =>
        j.name.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.requiredSkills.some(s => s.toLowerCase().includes(q))
      ) || CATEGORY_LABELS[cat].toLowerCase().includes(q)
    );
  }, [categories, search]);

  const toggleCategory = useCallback((cat: JobCategory) => {
    setOpenCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const handleSelectJob = useCallback((jobId: string) => {
    setSelectedJob(jobId);
    setShowLevelSelector(true);
  }, []);

  const handleStart = useCallback(() => {
    if (!selectedJob) return;
    const job = jobs.find(j => j.id === selectedJob);
    if (job) {
      onSelectJob(selectedJob, selectedLevel, selectedExperience, selectedStyle);
    }
  }, [selectedJob, selectedLevel, selectedExperience, selectedStyle, jobs, onSelectJob]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Search */}
      <div className="relative mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索岗位、技能、描述..."
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-[2px] text-sm text-[#F7F4EE] placeholder:text-[#8A8A9A] focus:outline-none focus:border-[#E8C547] focus:bg-[#E8C547]/5 transition-colors"
          aria-label="搜索岗位"
        />
      </div>

      {/* Level selector (shown when job selected) */}
      {showLevelSelector && (
        <div className="mb-6 p-4 bg-white/5 border border-[#E8C547]/30 rounded-[2px]">
          <p className="text-xs font-mono text-[#E8C547] mb-3 tracking-wider uppercase">
            面试配置 — {jobs.find(j => j.id === selectedJob)?.name}
          </p>
          <div className="flex flex-wrap gap-4">
            <div>
              <span className="text-[0.6rem] font-mono text-[#8A8A9A] uppercase tracking-wider block mb-1">难度</span>
              <div className="flex gap-1">
                {['junior', 'mid', 'senior', 'expert'].map(l => (
                  <button
                    key={l}
                    onClick={() => setSelectedLevel(l)}
                    className={`px-3 py-1 text-xs rounded-[2px] border transition-colors ${
                      selectedLevel === l
                        ? 'bg-[#E8C547] text-[#1A1A2E] border-[#E8C547]'
                        : 'border-white/10 text-[#8A8A9A] hover:border-white/30'
                    }`}
                  >
                    {l === 'junior' ? '初级' : l === 'mid' ? '中级' : l === 'senior' ? '高级' : '专家'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-[0.6rem] font-mono text-[#8A8A9A] uppercase tracking-wider block mb-1">经验</span>
              <div className="flex gap-1">
                {['fresh', '1-3', '3-5', '5-10', '10+'].map(e => (
                  <button
                    key={e}
                    onClick={() => setSelectedExperience(e)}
                    className={`px-3 py-1 text-xs rounded-[2px] border transition-colors ${
                      selectedExperience === e
                        ? 'bg-[#E8C547] text-[#1A1A2E] border-[#E8C547]'
                        : 'border-white/10 text-[#8A8A9A] hover:border-white/30'
                    }`}
                  >
                    {e === 'fresh' ? '应届' : e}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-[0.6rem] font-mono text-[#8A8A9A] uppercase tracking-wider block mb-1">风格</span>
              <div className="flex gap-1">
                {([
                  { key: 'gentle', label: '温和引导' },
                  { key: 'technical', label: '技术深挖' },
                  { key: 'stress', label: '压力面试' },
                ] as const).map(s => (
                  <button
                    key={s.key}
                    onClick={() => setSelectedStyle(s.key)}
                    className={`px-3 py-1 text-xs rounded-[2px] border transition-colors ${
                      selectedStyle === s.key
                        ? 'bg-[#6C5CE7] text-white border-[#6C5CE7]'
                        : 'border-white/10 text-[#8A8A9A] hover:border-white/30'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawers */}
      <div className="space-y-1">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-16 text-[#8A8A9A] text-sm">
            没有找到匹配的岗位，试试其他关键词？
          </div>
        ) : (
          filteredCategories.map(([cat, catJobs]) => {
            const isOpen = openCategories.has(cat);
            const repJobs = catJobs.slice(0, 5);
            const extraCount = catJobs.length - 5;

            return (
              <div
                key={cat}
                className={`border border-white/5 rounded-[2px] overflow-hidden transition-colors ${
                  isOpen ? 'border-[#E8C547]/20' : 'hover:border-white/10'
                }`}
              >
                {/* Drawer Header */}
                <button
                  onClick={() => toggleCategory(cat)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-3">
                    <svg
                      className={`w-4 h-4 text-[#8A8A9A] transition-transform duration-200 ${isOpen ? 'rotate-90 text-[#E8C547]' : ''}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                    <span className="text-base">{CATEGORY_ICONS[cat]}</span>
                    <span className="text-sm font-medium text-[#F7F4EE]">{CATEGORY_LABELS[cat]}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[0.6rem] font-mono text-[#8A8A9A] bg-white/[0.03] px-2 py-0.5 rounded-[1px]">
                      {catJobs.length} 个岗位
                    </span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: Math.min(3, catJobs.length) }).map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#8A8A9A] opacity-30" />
                      ))}
                    </div>
                  </div>
                </button>

                {/* Drawer Body */}
                {isOpen && (
                  <div className="px-4 pb-4">
                    {/* Representative jobs */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {repJobs.map(job => (
                        <button
                          key={job.id}
                          onClick={() => handleSelectJob(job.id)}
                          className={`px-3 py-1.5 text-xs rounded-[2px] border transition-all ${
                            selectedJob === job.id
                              ? 'bg-[#E8C547]/10 border-[#E8C547] text-[#E8C547]'
                              : 'bg-white/[0.02] border-white/5 text-[#C8C0B0] hover:bg-white/[0.04] hover:border-white/15'
                          }`}
                        >
                          {job.name}
                        </button>
                      ))}
                      {extraCount > 0 && (
                        <span className="px-2 py-1.5 text-[0.6rem] font-mono text-[#8A8A9A]">
                          +{extraCount} more
                        </span>
                      )}
                    </div>

                    {/* Full job list */}
                    <div className="flex flex-wrap gap-1 pt-2 border-t border-white/5">
                      {catJobs.map(job => (
                        <button
                          key={job.id}
                          onClick={() => handleSelectJob(job.id)}
                          className={`px-2 py-1 text-[0.6rem] rounded-[1px] transition-colors ${
                            selectedJob === job.id
                              ? 'bg-[#E8C547]/10 text-[#E8C547]'
                              : 'text-[#636E72] hover:text-[#C8C0B0]'
                          }`}
                        >
                          {job.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Start button */}
      {selectedJob && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#12121F]/95 backdrop-blur-sm border-t border-white/5 flex items-center justify-between">
          <div>
            <p className="text-sm text-[#F7F4EE] font-medium">
              {jobs.find(j => j.id === selectedJob)?.name}
            </p>
            <p className="text-[0.6rem] font-mono text-[#8A8A9A]">
              {selectedLevel} · {selectedExperience}年经验
            </p>
          </div>
          <button
            onClick={handleStart}
            className="px-8 py-2.5 bg-[#E8C547] text-[#1A1A2E] text-xs font-bold font-mono tracking-wider uppercase rounded-[2px] hover:bg-[#F0D060] transition-colors cursor-pointer"
          >
            开始面试
          </button>
        </div>
      )}
    </div>
  );
}
