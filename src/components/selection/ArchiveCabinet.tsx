import { useState, useMemo, useCallback } from 'react';
import type { Job, JobCategory, InterviewerStyle } from '@/types/job';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '@/data/categories';

interface ArchiveCabinetProps {
  jobs: Job[];
  onSelectJob: (jobId: string, level: string, experience: string, style: InterviewerStyle) => void;
}

export function ArchiveCabinet({ jobs, onSelectJob }: ArchiveCabinetProps) {
  const [step, setStep] = useState(1); // 1: category, 2: job, 3: config
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | null>(null);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState('mid');
  const [selectedExperience, setSelectedExperience] = useState('1-3');
  const [selectedStyle, setSelectedStyle] = useState<InterviewerStyle>('gentle');

  // Group jobs by category
  const categories = useMemo(() => {
    const map = new Map<JobCategory, Job[]>();
    jobs.forEach(job => {
      if (!map.has(job.category)) map.set(job.category, []);
      map.get(job.category)!.push(job);
    });
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [jobs]);

  // Get jobs for selected category, filtered by search
  const filteredJobs = useMemo(() => {
    if (!selectedCategory) return [];
    let catJobs = jobs.filter(j => j.category === selectedCategory);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      catJobs = catJobs.filter(j =>
        j.name.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.requiredSkills.some(s => s.toLowerCase().includes(q))
      );
    }
    return catJobs;
  }, [selectedCategory, jobs, search]);

  const handleSelectCategory = useCallback((cat: JobCategory) => {
    setSelectedCategory(cat);
    setSelectedJob(null);
    setSearch('');
    setStep(2);
  }, []);

  const handleSelectJob = useCallback((jobId: string) => {
    setSelectedJob(jobId);
    setStep(3);
  }, []);

  const handleStart = useCallback(() => {
    if (!selectedJob) return;
    onSelectJob(selectedJob, selectedLevel, selectedExperience, selectedStyle);
  }, [selectedJob, selectedLevel, selectedExperience, selectedStyle, onSelectJob]);

  const handleBack = useCallback(() => {
    if (step === 2) { setStep(1); setSelectedCategory(null); }
    else if (step === 3) { setStep(2); setSelectedJob(null); }
  }, [step]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-10">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              s === step ? 'bg-[#E8C547] text-[#1A1A2E]' : s < step ? 'bg-[#E8C547]/30 text-[#E8C547]' : 'bg-white/5 text-[#8A8A9A]'
            }`}>
              {s < step ? '✓' : s}
            </div>
            {s < 3 && <div className={`w-12 h-0.5 ${s < step ? 'bg-[#E8C547]' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Category Selection */}
      {step === 1 && (
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#F7F4EE] text-center mb-2">
            选择面试岗位
          </h1>
          <p className="text-sm text-[#8A8A9A] text-center mb-8">
            从 12 个职业大类中选择一个开始练习
          </p>

          {/* Search */}
          <div className="mb-8">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索岗位..."
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-[2px] text-sm text-[#F7F4EE] placeholder:text-[#8A8A9A] focus:outline-none focus:border-[#E8C547] transition-colors"
              aria-label="搜索岗位"
            />
          </div>

          {/* Category Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {categories.map(([cat, catJobs]) => {
              const filtered = catJobs.filter(j =>
                j.name.toLowerCase().includes(search.toLowerCase()) ||
                j.description.toLowerCase().includes(search.toLowerCase()) ||
                j.requiredSkills.some(s => s.toLowerCase().includes(search.toLowerCase()))
              );
              if (search && filtered.length === 0) return null;

              return (
                <button
                  key={cat}
                  onClick={() => handleSelectCategory(cat)}
                  className="p-4 bg-white/[0.02] border border-white/5 rounded-[2px] text-left hover:bg-white/[0.04] hover:border-[#E8C547]/30 transition-all group"
                >
                  <div className="text-2xl mb-2">{CATEGORY_ICONS[cat]}</div>
                  <div className="text-sm font-medium text-[#F7F4EE] group-hover:text-[#E8C547] transition-colors">
                    {CATEGORY_LABELS[cat]}
                  </div>
                  <div className="text-[0.6rem] font-mono text-[#8A8A9A] mt-1">
                    {filtered.length || catJobs.length} 个岗位
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Job Selection */}
      {step === 2 && selectedCategory && (
        <div>
          <button
            onClick={handleBack}
            className="flex items-center gap-1 text-sm text-[#8A8A9A] hover:text-[#E8C547] transition-colors mb-6"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            返回分类
          </button>

          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">{CATEGORY_ICONS[selectedCategory]}</span>
            <h2 className="text-xl font-serif font-bold text-[#F7F4EE]">
              {CATEGORY_LABELS[selectedCategory]}
            </h2>
            <span className="text-xs font-mono text-[#8A8A9A]">
              {jobs.filter(j => j.category === selectedCategory).length} 个岗位
            </span>
          </div>

          {/* Search within category */}
          <div className="mb-6">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索具体岗位..."
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-[2px] text-sm text-[#F7F4EE] placeholder:text-[#8A8A9A] focus:outline-none focus:border-[#E8C547] transition-colors"
              aria-label="搜索岗位"
            />
          </div>

          {/* Job List */}
          <div className="space-y-1">
            {filteredJobs.length === 0 ? (
              <div className="text-center py-12 text-[#8A8A9A] text-sm">
                没有找到匹配的岗位
              </div>
            ) : (
              filteredJobs.map(job => (
                <button
                  key={job.id}
                  onClick={() => handleSelectJob(job.id)}
                  className="w-full p-4 bg-white/[0.02] border border-white/5 rounded-[2px] text-left hover:bg-white/[0.04] hover:border-[#E8C547]/30 transition-all group"
                >
                  <div className="text-sm font-medium text-[#F7F4EE] group-hover:text-[#E8C547] transition-colors">
                    {job.name}
                  </div>
                  <div className="text-[0.65rem] text-[#8A8A9A] mt-1 line-clamp-2">
                    {job.description}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {job.requiredSkills.slice(0, 4).map(skill => (
                      <span key={skill} className="text-[0.55rem] px-1.5 py-0.5 bg-white/[0.03] text-[#636E72] rounded-[1px]">
                        {skill}
                      </span>
                    ))}
                    {job.requiredSkills.length > 4 && (
                      <span className="text-[0.55rem] text-[#8A8A9A]">+{job.requiredSkills.length - 4}</span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Step 3: Configuration */}
      {step === 3 && selectedJob && (
        <div>
          <button
            onClick={handleBack}
            className="flex items-center gap-1 text-sm text-[#8A8A9A] hover:text-[#E8C547] transition-colors mb-6"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            返回选择岗位
          </button>

          <h2 className="text-xl font-serif font-bold text-[#F7F4EE] mb-1">
            {jobs.find(j => j.id === selectedJob)?.name}
          </h2>
          <p className="text-xs text-[#8A8A9A] mb-8">
            配置你的面试参数
          </p>

          {/* Difficulty */}
          <div className="mb-6">
            <label className="text-xs font-mono text-[#8A8A9A] uppercase tracking-wider block mb-2">
              难度
            </label>
            <div className="flex gap-2">
              {([
                { key: 'junior', label: '初级' },
                { key: 'mid', label: '中级' },
                { key: 'senior', label: '高级' },
                { key: 'expert', label: '专家' },
              ] as const).map(l => (
                <button
                  key={l.key}
                  onClick={() => setSelectedLevel(l.key)}
                  className={`flex-1 py-2 text-xs rounded-[2px] border transition-all ${
                    selectedLevel === l.key
                      ? 'bg-[#E8C547] text-[#1A1A2E] border-[#E8C547] font-bold'
                      : 'border-white/10 text-[#8A8A9A] hover:border-white/30'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="mb-6">
            <label className="text-xs font-mono text-[#8A8A9A] uppercase tracking-wider block mb-2">
              经验要求
            </label>
            <div className="flex gap-2">
              {([
                { key: 'fresh', label: '应届' },
                { key: '1-3', label: '1-3年' },
                { key: '3-5', label: '3-5年' },
                { key: '5-10', label: '5-10年' },
                { key: '10+', label: '10年+' },
              ] as const).map(e => (
                <button
                  key={e.key}
                  onClick={() => setSelectedExperience(e.key)}
                  className={`flex-1 py-2 text-xs rounded-[2px] border transition-all ${
                    selectedExperience === e.key
                      ? 'bg-[#E8C547] text-[#1A1A2E] border-[#E8C547] font-bold'
                      : 'border-white/10 text-[#8A8A9A] hover:border-white/30'
                  }`}
                >
                  {e.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interviewer Style */}
          <div className="mb-8">
            <label className="text-xs font-mono text-[#8A8A9A] uppercase tracking-wider block mb-2">
              面试官风格
            </label>
            <div className="flex gap-2">
              {([
                { key: 'gentle', label: '温和引导', desc: '友好氛围，循序渐进' },
                { key: 'technical', label: '技术深挖', desc: '专注细节，层层递进' },
                { key: 'stress', label: '压力面试', desc: '连续追问，限时回答' },
              ] as const).map(s => (
                <button
                  key={s.key}
                  onClick={() => setSelectedStyle(s.key)}
                  className={`flex-1 py-2 px-3 rounded-[2px] border transition-all text-left ${
                    selectedStyle === s.key
                      ? 'bg-[#6C5CE7] text-white border-[#6C5CE7]'
                      : 'border-white/10 text-[#8A8A9A] hover:border-white/30'
                  }`}
                >
                  <div className="text-xs font-medium">{s.label}</div>
                  <div className="text-[0.55rem] opacity-70 mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStart}
            className="w-full py-3 bg-[#E8C547] text-[#1A1A2E] text-sm font-bold font-mono tracking-wider uppercase rounded-[2px] hover:bg-[#F0D060] transition-colors cursor-pointer"
          >
            开始面试
          </button>
        </div>
      )}
    </div>
  );
}
