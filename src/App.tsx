import { HomePage } from './pages/HomePage';
import { InterviewPage } from './pages/InterviewPage';
import { ReportPage } from './pages/ReportPage';
import { useState } from 'react';

type View = 'home' | 'interview' | 'report';

function App() {
  const [view, setView] = useState<View>('home');

  const handleStartInterview = (_jobId: string, _level: string, _experience: string, _style: string) => {
    setView('interview');
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE]">
      {/* Top Bar */}
      <header className="h-[52px] bg-[#1A1A2E] text-[#F7F4EE] flex items-center justify-between px-8 flex-shrink-0 relative">
        <div className="flex items-center gap-5">
          <span className="font-serif font-bold text-[0.95rem] tracking-[0.04em] uppercase">
            MOCK<span className="text-[#E8C547]">MASTER</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-8 px-2.5 border border-white/12 rounded-[2px] text-[0.65rem] font-mono tracking-[0.03em] text-white/50 flex items-center gap-1.5 hover:text-white/90 hover:bg-white/6 cursor-pointer transition-all">
            <span className="w-[5px] h-[5px] rounded-full bg-[#2B4C7E]" />
            配置完成
          </span>
        </div>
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
      </main>
    </div>
  );
}

export default App;
