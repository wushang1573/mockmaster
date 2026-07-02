import { useState, useMemo, useCallback } from 'react';
import type { Job, JobCategory, InterviewerStyle } from '@/types/job';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '@/data/categories';

interface ArchiveCabinetProps {
  jobs: Job[];
  onSelectJob: (jobId: string, level: string, experience: string, style: InterviewerStyle) => void;
}

// ─── Step Indicator ────────────────────────────────────────────────

function StepIndicator({ currentStep }: { currentStep: number }) {
  const steps = [
    { num: 1, label: '选岗位' },
    { num: 2, label: '定参数' },
    { num: 3, label: '开始' },
  ];

  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((s, idx) => (
        <div key={s.num} className="flex items-center">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                s.num === currentStep
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                  : s.num < currentStep
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                    : 'bg-slate-200 text-slate-500'
              }`}
            >
              {s.num < currentStep ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8l3 3 5-6" />
                </svg>
              ) : (
                s.num
              )}
            </div>
            <span
              className={`text-[0.65rem] font-medium transition-colors ${
                s.num === currentStep ? 'text-indigo-600' : 'text-slate-400'
              }`}
            >
              {s.label}
            </span>
          </div>
          {idx < steps.length - 1 && (
            <div className="mx-3 w-10 md:w-16 h-0.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: s.num < currentStep ? '100%' : '0%',
                  backgroundColor: s.num < currentStep ? '#10B981' : '#E2E8F0',
                }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Category Grid (Step 1) ───────────────────────────────────────

function CategoryGrid({
  categories,
  onSelect,
  search,
  setSearch,
}: {
  categories: Array<[JobCategory, Job[]]>;
  onSelect: (cat: JobCategory) => void;
  search: string;
  setSearch: (v: string) => void;
}) {
  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-900 mb-1">选择目标岗位</h2>
        <p className="text-sm text-slate-500">从 {categories.reduce((s, [, jobs]) => s + jobs.length, 0)}+ 个岗位中选择你想模拟面试的方向</p>
      </div>

      {/* Search */}
      <div className="mb-5">
        <div className="relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="7" cy="7" r="5" />
            <path d="M11 11l3 3" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索岗位或技能，如：前端、产品经理…"
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            aria-label="搜索岗位"
          />
        </div>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {categories.map(([cat, catJobs]) => {
          const count = search.trim()
            ? catJobs.filter(j =>
                j.name.toLowerCase().includes(search.toLowerCase()) ||
                j.description.toLowerCase().includes(search.toLowerCase()) ||
                j.requiredSkills.some((s: string) => s.toLowerCase().includes(search.toLowerCase()))
              ).length
            : catJobs.length;

          if (search.trim() && count === 0) return null;

          return (
            <button
              key={cat}
              onClick={() => onSelect(cat)}
              className="group p-4 bg-white border border-slate-200/80 rounded-xl text-left hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-50 transition-all duration-200 active:scale-[0.98]"
            >
              <div className="text-2xl mb-2.5 group-hover:scale-110 transition-transform duration-200">{CATEGORY_ICONS[cat]}</div>
              <div className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors">
                {CATEGORY_LABELS[cat]}
              </div>
              <div className="text-[0.65rem] font-medium text-slate-400 mt-1">
                {count} 个岗位
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Job List (Step 2) ────────────────────────────────────────────

function JobList({
  category,
  jobs,
  search,
  setSearch,
  onSelect,
  onBack,
}: {
  category: JobCategory;
  jobs: Job[];
  search: string;
  setSearch: (v: string) => void;
  onSelect: (jobId: string) => void;
  onBack: () => void;
}) {
  const filtered = jobs.filter(j => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      j.name.toLowerCase().includes(q) ||
      j.description.toLowerCase().includes(q) ||
      j.requiredSkills.some((s: string) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors mb-4 cursor-pointer"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 3L5 8l5 5" />
        </svg>
        返回分类
      </button>

      <div className="flex items-center gap-3 mb-1">
        <span className="text-2xl">{CATEGORY_ICONS[category]}</span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">{CATEGORY_LABELS[category]}</h2>
          <p className="text-xs text-slate-400">{jobs.length} 个岗位</p>
        </div>
      </div>

      {/* Search within category */}
      <div className="mb-4 mt-4">
        <div className="relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="7" cy="7" r="5" />
            <path d="M11 11l3 3" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索具体岗位…"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            aria-label="搜索岗位"
          />
        </div>
      </div>

      {/* Job Cards */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1 -mr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">没有找到匹配的岗位，换个关键词试试</div>
        ) : (
          filtered.map(job => (
            <button
              key={job.id}
              onClick={() => onSelect(job.id)}
              className="w-full p-4 bg-white border border-slate-200/80 rounded-xl text-left hover:border-indigo-300 hover:shadow-md transition-all duration-200 group active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors truncate">
                    {job.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {job.description}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {job.requiredSkills.slice(0, 5).map((skill: string) => (
                      <span
                        key={skill}
                        className="text-[0.6rem] font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.requiredSkills.length > 5 && (
                      <span className="text-[0.6rem] font-medium text-slate-400">
                        +{job.requiredSkills.length - 5}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-slate-200 group-hover:border-indigo-400 flex items-center justify-center transition-colors">
                  <div className="w-2.5 h-2.5 rounded-full bg-transparent group-hover:bg-indigo-500 transition-colors" />
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Config Panel (Step 3) ────────────────────────────────────────

function ConfigPanel({
  job,
  level,
  setLevel,
  experience,
  setExperience,
  style,
  setStyle,
  onStart,
  onBack,
}: {
  job: Job;
  level: string;
  setLevel: (v: string) => void;
  experience: string;
  setExperience: (v: string) => void;
  style: InterviewerStyle;
  setStyle: (v: InterviewerStyle) => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const styleInfo: Record<InterviewerStyle, { desc: string; icon: string }> = {
    gentle: { desc: '友好氛围，循序渐进', icon: '🌿' },
    technical: { desc: '专注细节，层层递进', icon: '🔬' },
    stress: { desc: '连续追问，限时回答', icon: '🔥' },
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors mb-4 cursor-pointer"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 3L5 8l5 5" />
        </svg>
        更换岗位
      </button>

      {/* Selected Job Card */}
      <div className="p-4 bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 rounded-xl mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{CATEGORY_ICONS[job.category as JobCategory]}</span>
          <div>
            <h3 className="text-base font-bold text-slate-900">{job.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{CATEGORY_LABELS[job.category as JobCategory]}</p>
          </div>
        </div>
      </div>

      {/* Difficulty */}
      <div className="mb-5">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2.5">
          面试难度
        </label>
        <div className="grid grid-cols-4 gap-2">
          {([
            { key: 'junior', label: '初级' },
            { key: 'mid', label: '中级' },
            { key: 'senior', label: '高级' },
            { key: 'expert', label: '专家' },
          ] as const).map(l => (
            <button
              key={l.key}
              onClick={() => setLevel(l.key)}
              className={`py-2.5 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                level === l.key
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div className="mb-6">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2.5">
          工作经验
        </label>
        <div className="flex flex-wrap gap-2">
          {([
            { key: 'fresh', label: '应届' },
            { key: '1-3', label: '1-3年' },
            { key: '3-5', label: '3-5年' },
            { key: '5-10', label: '5-10年' },
            { key: '10+', label: '10年+' },
          ] as const).map(e => (
            <button
              key={e.key}
              onClick={() => setExperience(e.key)}
              className={`px-4 py-2 text-xs font-medium rounded-xl border transition-all duration-200 ${
                experience === e.key
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interviewer Style */}
      <div className="mb-8">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2.5">
          面试官风格
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(['gentle', 'technical', 'stress'] as InterviewerStyle[]).map(s => {
            const info = styleInfo[s];
            return (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={`p-3.5 rounded-xl border text-left transition-all duration-200 ${
                  style === s
                    ? 'bg-violet-50 border-violet-300 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-indigo-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base">{info.icon}</span>
                  <span className={`text-xs font-bold ${
                    style === s ? 'text-violet-700' : 'text-slate-700'
                  }`}>
                    {{ gentle: '温和引导', technical: '技术深挖', stress: '压力面试' }[s]}
                  </span>
                </div>
                <div className="text-[0.6rem] text-slate-400">{info.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Start Button */}
      <button
        onClick={onStart}
        className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold rounded-xl
                   hover:from-indigo-700 hover:to-violet-700 active:scale-[0.98] transition-all duration-200
                   shadow-lg shadow-indigo-200 cursor-pointer"
      >
        开始模拟面试
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────

export function ArchiveCabinet({ jobs, onSelectJob }: ArchiveCabinetProps) {
  const [step, setStep] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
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

  const selectedJob = useMemo(
    () => jobs.find(j => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId],
  );

  const handleSelectCategory = useCallback((cat: JobCategory) => {
    setSelectedCategory(cat);
    setSearch('');
    setStep(2);
  }, []);

  const handleSelectJob = useCallback((jobId: string) => {
    setSelectedJobId(jobId);
    setStep(3);
  }, []);

  const handleStart = useCallback(() => {
    if (!selectedJobId) return;
    onSelectJob(selectedJobId, selectedLevel, selectedExperience, selectedStyle);
  }, [selectedJobId, selectedLevel, selectedExperience, selectedStyle, onSelectJob]);

  const handleBack = useCallback(() => {
    setStep((prev: number) => {
      if (prev === 2) { setSelectedCategory(null); return 1; }
      if (prev === 3) { setSelectedJobId(null); return 2; }
      return prev;
    });
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 md:py-12">
      <StepIndicator currentStep={step} />

      <div className="animate-fade-in">
        {/* Step 1: Category Selection */}
        {step === 1 && (
          <CategoryGrid
            categories={categories}
            onSelect={handleSelectCategory}
            search={search}
            setSearch={setSearch}
          />
        )}

        {/* Step 2: Job Selection */}
        {step === 2 && selectedCategory && (
          <JobList
            category={selectedCategory}
            jobs={jobs.filter(j => j.category === selectedCategory)}
            search={search}
            setSearch={setSearch}
            onSelect={handleSelectJob}
            onBack={handleBack}
          />
        )}

        {/* Step 3: Configuration */}
        {step === 3 && selectedJob && (
          <ConfigPanel
            job={selectedJob}
            level={selectedLevel}
            setLevel={setSelectedLevel}
            experience={selectedExperience}
            setExperience={setSelectedExperience}
            style={selectedStyle}
            setStyle={setSelectedStyle}
            onStart={handleStart}
            onBack={handleBack}
          />
        )}
      </div>
    </div>
  );
}
