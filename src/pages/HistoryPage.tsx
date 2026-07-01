import { useState, useEffect } from 'react';
import { HistoryListContainer } from '@/components/history/HistoryList';
import { TrendChart } from '@/components/history/TrendChart';
import { ScoreRing } from '@/components/report/ScoreRing';
import { DimensionBars } from '@/components/report/DimensionBars';
import { QuestionReview } from '@/components/report/QuestionReview';
import { ShareButton } from '@/components/report/ShareButton';
import { getReports, deleteReport } from '@/utils/store';
import type { StoredReport } from '@/types/store';

export function HistoryPage() {
  const [reports, setReports] = useState<StoredReport[]>([]);
  const [selected, setSelected] = useState<StoredReport | null>(null);

  useEffect(() => {
    getReports().then(setReports);
  }, []);

  const handleDelete = async (id: string) => {
    await deleteReport(id);
    setReports(prev => prev.filter(r => r.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] flex flex-col">
      {/* Header */}
      <header className="h-[48px] md:h-[52px] bg-[#1A1A2E] text-[#F7F4EE] flex items-center justify-between px-4 md:px-8 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-serif font-bold text-[0.7rem] md:text-[0.85rem] tracking-[0.04em] uppercase">
            MOCK<span className="text-[#E8C547]">MASTER</span>
          </span>
        </div>
        <h1 className="hidden sm:block font-serif text-base text-[#F7F4EE]">历史记录</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Detail view or list/chart */}
          {selected ? (
            <div className="space-y-8">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-mono text-[#2B4C7E] hover:underline cursor-pointer"
                aria-label="返回历史列表"
              >
                {'< 返回历史列表'}
              </button>
              <div className="text-center">
                <h2 className="font-serif text-xl text-[#1A1A2E]">
                  面试报告
                </h2>
                <div className="mt-1 text-xs font-mono text-[#1A1A2E]/50">
                  {selected.report.jobName} · {selected.report.level}{' · '}
                  {selected.report.style}
                </div>
              </div>
              <section className="flex flex-col sm:flex-row items-start sm:items-start gap-6 sm:gap-8">
                <div className="shrink-0">
                    <ScoreRing
                    score={selected.report.overallScore}
                    size={120}
                    strokeWidth={10}
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <DimensionBars dimensions={selected.report.dimensions} />
                </div>
              </section>
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selected.report.strengths.length > 0 && (
                  <div className="border border-[#2D6A4F]/20 bg-white/50 rounded-lg p-4">
                    <h3 className="text-sm font-mono text-[#2D6A4F] tracking-wider mb-3">
                      亮点
                    </h3>
                    <ul className="space-y-2">
                      {selected.report.strengths.map((s, idx) => (
                        <li key={idx} className="text-sm text-[#1A1A2E]/70 leading-relaxed">
                          <span className="text-[#2D6A4F] mr-1.5">{'•'}</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {selected.report.improvements.length > 0 && (
                  <div className="border border-[#E08C3A]/20 bg-white/50 rounded-lg p-4">
                    <h3 className="text-sm font-mono text-[#E08C3A] tracking-wider mb-3">
                      改进建议
                    </h3>
                    <ul className="space-y-2">
                      {selected.report.improvements.map((s, idx) => (
                        <li key={idx} className="text-sm text-[#1A1A2E]/70 leading-relaxed">
                          <span className="text-[#E08C3A] mr-1.5">{'•'}</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
              {selected.report.questionReviews.length > 0 && (
                <section>
                  <h3 className="text-sm font-mono text-[#2B4C7E] tracking-wider mb-4">
                    {'——'} 逐题回顾 {'——'}
                  </h3>
                  <QuestionReview questions={selected.report.questionReviews} />
                </section>
              )}
              <section className="flex flex-wrap items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="border border-[#2B4C7E] text-[#2B4C7E] px-6 py-3 text-sm font-mono tracking-wider hover:bg-[#2B4C7E]/5 transition-colors cursor-pointer rounded"
                >
                  返回列表
                </button>
                <ShareButton report={selected.report} />
              </section>
            </div>
          ) : (
            <>
              <TrendChart reports={reports} />
              <HistoryListContainer
                reports={reports}
                onView={setSelected}
                onDelete={handleDelete}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
