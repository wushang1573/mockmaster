import { HomePage } from './pages/HomePage';
import { InterviewPage } from './pages/InterviewPage';
import { ReportPage } from './pages/ReportPage';
import { HistoryPage } from './pages/HistoryPage';
import { useState } from 'react';

type View = 'home' | 'interview' | 'report' | 'history';

function App() {
  const [view, setView] = useState<View>('home');

  const handleStartInterview = (_jobId: string, _level: string, _experience: string, _style: string) => {
    setView('interview');
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE]">
      {/* Top Bar */}
      <header className="h-[48px] md:h-[52px] bg-[#1A1A2E] text-[#F7F4EE] flex items-center justify-between px-4 md:px-8 flex-shrink-0 relative">
        <div className="flex items-center gap-3 md:gap-5">
          <span className="font-serif font-bold text-[0.7rem] md:text-[0.95rem] tracking-[0.04em] uppercase">
            MOCK<span className="text-[#E8C547]">MASTER</span>
          </span>
        </div>
        <nav className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setView('history')}
            className="h-8 px-2.5 border border-white/12 rounded-[2px] text-[0.65rem] font-mono tracking-[0.03em] text-white/50 flex items-center gap-1.5 hover:text-white/90 hover:bg-white/6 cursor-pointer transition-all"
            aria-label="查看历史记录"
          >
            <span className="w-[5px] h-[5px] rounded-full bg-[#E8C547]" />
            历史记录
          </button>
          <span
            className="hidden sm:flex h-8 px-2.5 border border-white/12 rounded-[2px] text-[0.65rem] font-mono tracking-[0.03em] text-white/50 flex items-center gap-1.5 cursor-default"
            aria-label="API 配置状态：已完成"
          >
            <span className="w-[5px] h-[5px] rounded-full bg-[#2B4C7E]" />
            配置完成
          </span>
        </nav>
      </header>

      <main>
        {view === 'home' && (
          <HomePage onStartInterview={handleStartInterview} />
        )}
        {view === 'interview' && (
          <InterviewPage onReport={() => setView('report')} />
        )}
        {view === 'report' && (
          <ReportPage onClose={() => setView('home')} />
        )}
        {view === 'history' && (
          <HistoryPage />
        )}
      </main>
    </div>
  );
}

export default App;
