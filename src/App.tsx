import { HomePage } from './pages/HomePage';
import { InterviewPage } from './pages/InterviewPage';
import { ReportPage } from './pages/ReportPage';
import { HistoryPage } from './pages/HistoryPage';
import { useState } from 'react';
import type { InterviewerStyle } from '@/types/job';
import type { InterviewReport } from '@/types/report';

type View = 'home' | 'interview' | 'report' | 'history';

function App() {
  const [view, setView] = useState<View>('home');
  const [selectedJobConfig, setSelectedJobConfig] = useState<{
    jobId: string;
    level: string;
    experience: string;
    style: InterviewerStyle;
  } | null>(null);
  const [lastReport, setLastReport] = useState<InterviewReport | null>(null);

  const handleStartInterview = (
    jobId: string,
    level: string,
    experience: string,
    style: InterviewerStyle,
  ) => {
    setSelectedJobConfig({ jobId, level, experience, style });
    setView('interview');
  };

  const handleBackToHome = () => {
    setView('home');
    setSelectedJobConfig(null);
    setLastReport(null);
  };

  const handleReportGenerated = (report: InterviewReport) => {
    setLastReport(report);
    setView('report');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 h-[60px] bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
        {/* Logo */}
        <button
          type="button"
          onClick={handleBackToHome}
          className="flex items-center gap-2.5 group cursor-pointer"
          aria-label="返回首页"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-200 group-hover:shadow-md transition-shadow">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 4h10a1 1 0 011 1v6a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1z" stroke="white" strokeWidth="1.5" />
              <path d="M6 8l2 2 3-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-bold text-base tracking-tight text-slate-900 hidden sm:block">
            Mock<span className="text-indigo-600">Master</span>
          </span>
        </button>

        {/* Nav Actions */}
        <nav className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView('history')}
            className="h-9 px-3.5 rounded-xl text-xs font-medium text-slate-600 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            aria-label="查看历史记录"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="8" cy="8" r="6" />
              <path d="M8 5v3l2 1" />
            </svg>
            <span className="hidden sm:inline">历史记录</span>
          </button>

          {view !== 'home' && (
            <button
              type="button"
              onClick={handleBackToHome}
              className="h-9 px-3.5 rounded-xl text-xs font-medium text-slate-600 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3L5 8l5 5" />
              </svg>
              <span className="hidden sm:inline">返回</span>
            </button>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <HomePage onStartInterview={handleStartInterview} />
        )}
        {view === 'interview' && (
          <InterviewPage
            config={selectedJobConfig}
            onBack={handleBackToHome}
            onReport={handleReportGenerated}
          />
        )}
        {view === 'report' && lastReport && (
          <ReportPage
            onClose={handleBackToHome}
            report={lastReport}
          />
        )}
        {view === 'history' && (
          <HistoryPage />
        )}
      </main>
    </div>
  );
}

export default App;
