import type { StoredReport } from '@/types/store';

interface HistoryItemProps {
  item: StoredReport;
  onView: (report: StoredReport) => void;
  onDelete: (id: string) => void;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
}

function scoreColor(score: number): string {
  if (score >= 85) return 'text-emerald-600 bg-emerald-50';
  if (score >= 70) return 'text-indigo-600 bg-indigo-50';
  if (score >= 60) return 'text-amber-600 bg-amber-50';
  return 'text-red-600 bg-red-50';
}

export function HistoryList({ item, onView, onDelete }: HistoryItemProps) {
  const report = item.report;

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-4 hover:shadow-md hover:border-indigo-200 transition-all duration-200 group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-semibold text-slate-900 truncate">
              {report.jobName}
            </h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${scoreColor(report.overallScore)}`}>
              {report.overallScore}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{report.level}</span>
            <span>·</span>
            <span>{report.style}</span>
            <span>·</span>
            <span>{formatDate(report.createdAt)}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {report.dimensions.slice(0, 4).map(d => (
              <span key={d.name} className="text-[0.6rem] font-medium px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md">
                {d.name}: {d.value}
              </span>
            ))}
            {report.dimensions.length > 4 && (
              <span className="text-[0.6rem] text-slate-400">+{report.dimensions.length - 4}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => onView(item)}
            className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            查看
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
            aria-label="删除记录"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M2 4h12M5.33 4V2.67a1.33 1.33 0 011.34-1.34h2.66a1.33 1.33 0 011.34 1.34V4M12.67 4v9.33a1.33 1.33 0 01-1.34 1.34H4.67a1.33 1.33 0 01-1.34-1.34V4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

interface HistoryListContainerProps {
  reports: StoredReport[];
  onView: (report: StoredReport) => void;
  onDelete: (id: string) => void;
}

export function HistoryListContainer({ reports, onView, onDelete }: HistoryListContainerProps) {
  if (reports.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-3xl mb-3">📋</div>
        <div className="font-semibold text-slate-700 mb-1">暂无面试记录</div>
        <div className="text-xs text-slate-400">完成一次面试后，报告将在此处展示</div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {reports
        .sort((a, b) => b.report.createdAt - a.report.createdAt)
        .map(r => (
          <HistoryList
            key={r.id}
            item={r}
            onView={onView}
            onDelete={onDelete}
          />
        ))}
    </div>
  );
}
