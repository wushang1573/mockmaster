import jobsData from '@/data/jobs.json';
import type { Job, InterviewerStyle } from '@/types/job';
import { ArchiveCabinet } from '@/components/selection/ArchiveCabinet';

interface HomePageProps {
  onStartInterview: (jobId: string, level: string, experience: string, style: InterviewerStyle) => void;
}

export function HomePage({ onStartInterview }: HomePageProps) {
  const jobs = jobsData as Job[];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 py-16 md:py-24 px-4">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-xs font-medium text-indigo-300 mb-6">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="4" fill="#818CF8" />
            </svg>
            AI 驱动的模拟面试
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">
            准备好下一次面试了吗
          </h1>
          <p className="text-base text-slate-400 max-w-md mx-auto leading-relaxed mb-8">
            选择你的目标岗位，AI 面试官将根据真实面试场景进行多轮对话模拟，助你从容应对每一次挑战。
          </p>

          {/* Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#818CF8" strokeWidth="1.5" strokeLinecap="round">
                <path d="M2 8l4 4 8-8" />
              </svg>
              100+ 岗位覆盖
            </div>
            <div className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#818CF8" strokeWidth="1.5" strokeLinecap="round">
                <path d="M2 8l4 4 8-8" />
              </svg>
              3 种面试官风格
            </div>
            <div className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#818CF8" strokeWidth="1.5" strokeLinecap="round">
                <path d="M2 8l4 4 8-8" />
              </svg>
              实时评分反馈
            </div>
          </div>
        </div>
      </section>

      {/* Cabinet Section */}
      <section className="px-4 pb-12 -mt-6 relative z-10">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/60 p-6 md:p-8">
            <ArchiveCabinet jobs={jobs} onSelectJob={onStartInterview} />
          </div>
        </div>
      </section>
    </div>
  );
}
