import type { StoredReport } from '@/types/store';

interface HistoryItemProps {
  item: StoredReport;
  onView: (report: StoredReport) => void;
  onDelete: (id: string) => void;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function HistoryList({ item, onView, onDelete }: HistoryItemProps) {
  const report = item.report;
  const dimSummary = report.dimensions
    .map(d => `${d.name}${d.value}`)
    .join(' · ');

  return (
    <div className="bg-white border border-[#1A1A2E]/12 rounded-lg p-4 hover:shadow-md transition-shadow group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-serif text-base text-[#1A1A2E] truncate">
              {report.jobName}
            </h3>
            <span className="text-xs font-mono text-[#1A1A2E]/40 flex-shrink-0">
              {formatDate(report.createdAt)}
            </span>
          </div>
          <div className="mt-1 text-xs font-mono text-[#1A1A2E]/50">
            {report.level} · {report.style}
          </div>
          <div className="mt-2 text-xs font-mono text-[#2B4C7E]">
            总分 {report.overallScore}
          </div>
          <div className="mt-1 text-[0.65rem] font-mono text-[#1A1A2E]/40 truncate">
            {dimSummary}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => onView(item)}
            className="px-3 py-1.5 text-xs font-mono tracking-wider text-[#2B4C7E] border border-[#2B4C7E]/40 rounded hover:bg-[#2B4C7E]/5 transition-colors cursor-pointer"
            aria-label={"查看" + report.jobName + "报告"}
          >
            查看
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="px-3 py-1.5 text-xs font-mono tracking-wider text-[#B83B3B]/60 border border-[#B83B3B]/20 rounded opacity-0 group-hover:opacity-100 hover:bg-[#B83B3B]/5 transition-all cursor-pointer"
            aria-label={"删除" + report.jobName + "报告"}
          >
            删除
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
      <div className="text-center py-16 text-[#1A1A2E]/40">
        <div className="font-serif text-lg mb-2">暂无面试记录，开始第一次面试吧！</div>
        <div className="text-xs font-mono">完成后报告将在此处展示</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reports.map(r => (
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
