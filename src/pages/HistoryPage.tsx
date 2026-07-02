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
    <div className="flex-1 overflow-y-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">

        {selected ? (
          <div className="space-y-6 animate-fade-in">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3L5 8l5 5" />
              </svg>
              返回列表
            </button>

            <div className="text-center">
              <h2 className="text-xl font-bold text-slate-900">面试报告</h2>
              <div className="mt-1 text-xs text-slate-500">
                {selected.report.jobName} · {selected.report.level} · {selected.report.style}
              </div>
            </div>

            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="shrink-0">
                  <ScoreRing score={selected.report.overallScore} size={100} strokeWidth={8} />
                </div>
                <div className="flex-1 w-full">
                  <DimensionBars dimensions={selected.report.dimensions} />
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selected.report.strengths.length > 0 && (
                <div className="bg-white rounded-2xl border border-emerald-200/60 shadow-sm p-5">
                  <h3 className="text-sm font-bold text-emerald-700 mb-3">✦ 亮点</h3>
                  <ul className="space-y-2">
                    {selected.report.strengths.map((s, idx) => (
                      <li key={idx} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5 flex-shrink-0">●</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {selected.report.improvements.length > 0 && (
                <div className="bg-white rounded-2xl border border-amber-200/60 shadow-sm p-5">
                  <h3 className="text-sm font-bold text-amber-700 mb-3">✦ 改进建议</h3>
                  <ul className="space-y-2">
                    {selected.report.improvements.map((s, idx) => (
                      <li key={idx} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2">
                        <span className="text-amber-500 mt-0.5 flex-shrink-0">●</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {selected.report.questionReviews.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                <h3 className="text-sm font-bold text-slate-900 mb-4">逐题回顾</h3>
                <QuestionReview questions={selected.report.questionReviews} />
              </section>
            )}

            <section className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-6 py-2.5 bg-white border border-slate-200 text-sm font-medium rounded-xl text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
              >
                返回列表
              </button>
              <ShareButton report={selected.report} />
            </section>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">历史记录</h2>
              <p className="text-sm text-slate-500 mt-1">查看过往面试记录和成长趋势</p>
            </div>
            <TrendChart reports={reports} />
            <HistoryListContainer
              reports={reports}
              onView={setSelected}
              onDelete={handleDelete}
            />
          </div>
        )}
      </div>
    </div>
  );
}
