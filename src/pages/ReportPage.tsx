import { ScoreRing } from '@/components/report/ScoreRing';
import { DimensionBars } from '@/components/report/DimensionBars';
import { QuestionReview } from '@/components/report/QuestionReview';
import { ShareButton } from '@/components/report/ShareButton';
import type { InterviewReport } from '@/types/report';

const MOCK_REPORT: InterviewReport = {
  sessionId: 'sess_20260701_mock01',
  jobId: 'full-stack-engineer',
  jobName: '全栈工程师',
  level: '中级',
  style: '温和',
  duration: 1800000,
  overallScore: 82,
  dimensions: [
    { name: '表达能力', value: 85 },
    { name: '逻辑思维', value: 78 },
    { name: '抗压能力', value: 90 },
    { name: '技术深度', value: 72 },
    { name: '结构化', value: 80 },
    { name: '应变反应', value: 88 },
  ],
  questionReviews: [
    {
      question: '请做个自我介绍',
      answer: '我毕业于XX大学计算机专业，有三年前端开发经验，擅长 React 生态和 Node.js，曾主导多个项目的架构设计。',
      aiComment: '结构清晰，但缺少量化成果和亮点数据。建议补充具体的业务影响和数据指标。',
      score: 75,
    },
    {
      question: 'React 的 useRef 和 useState 有什么区别？',
      answer: 'useState 会在值变化时触发组件重新渲染，而 useRef 的变化不会触发重渲染。useRef 返回一个可变的 ref 对象，其 .current 属性可以持久化保存任意值。',
      aiComment: '回答准确且深入，提到了关键的重渲染差异，并补充了实际使用场景。',
      score: 92,
    },
    {
      question: '如果线上接口响应时间突然飙升到 5 秒，你怎么排查？',
      answer: '首先查看监控告警定位是哪个接口异常，然后检查数据库慢查询日志、缓存命中率、以及最近是否有上线变更。如果是数据库问题，考虑加索引或优化 SQL。',
      aiComment: '排查思路清晰，按层次逐步缩小范围。可以进一步补充网络层面的排查方法。',
      score: 85,
    },
    {
      question: '介绍一下你经历过最有挑战性的项目',
      answer: '我们当时面临的最大问题是跨团队协同时的代码风格不统一，导致合并冲突频繁，迭代效率低。我主导引入了 ESLint + Prettier 的统一方案。',
      aiComment: 'STAR 法则运用得当（情境-任务-行动-结果），但结尾缺乏量化效果的说明。',
      score: 80,
    },
    {
      question: '如何设计一个线程安全的缓存淘汰机制？',
      answer: '我会用 Map 作为底层数据结构配合读写锁，LRU 的淘汰时机放在空闲线程上执行，这样不会阻塞主请求链路。同时设置最大内存上限，超过就触发后台清理。',
      aiComment: '技术方案可行，但对于 JavaScript（单线程）场景来说，用词不够精确。可以适当调整表述以更贴合面试岗位。',
      score: 68,
    },
  ],
  strengths: [
    '应变反应出色，能快速给出针对性解答',
    '表达清晰有条理，逻辑递进自然',
    '抗压能力优秀，面对追问保持冷静',
  ],
  improvements: [
    '技术深度部分可适当展开底层原理',
    '回答时加入更多量化指标和业务背景',
    '注意语言表述与面试岗位的匹配度',
  ],
  createdAt: Date.now(),
};

function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h}小时${m}分钟`;
  return `${m}分钟`;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

interface ReportPageProps {
  onClose: () => void;
  report?: InterviewReport;
}

export function ReportPage({ onClose, report = MOCK_REPORT }: ReportPageProps) {
  const scoreLabel = report.overallScore >= 90 ? '卓越'
    : report.overallScore >= 80 ? '优秀'
    : report.overallScore >= 70 ? '良好'
    : report.overallScore >= 60 ? '中等'
    : '待提升';

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-8 md:py-12">

        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-full text-xs font-medium text-indigo-600 mb-4">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M2 8l4 4 8-8" />
            </svg>
            面试完成
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">面试报告</h1>
          <div className="flex items-center justify-center gap-3 text-xs text-slate-500 mt-2">
            <span className="font-medium text-slate-700">{report.jobName}</span>
            <span>·</span>
            <span>{report.level}</span>
            <span>·</span>
            <span>{report.style}</span>
            <span>·</span>
            <span>{formatDuration(report.duration)}</span>
          </div>
          <div className="text-xs text-slate-400 mt-1">{formatDate(report.createdAt)}</div>
        </div>

        {/* Score Overview */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 mb-6 animate-slide-up">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Score Ring */}
            <div className="shrink-0">
              <ScoreRing score={report.overallScore} size={120} strokeWidth={10} />
            </div>

            {/* Dimensions */}
            <div className="flex-1 w-full">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">维度评分</h3>
              <DimensionBars dimensions={report.dimensions} />
            </div>
          </div>
        </section>

        {/* Strengths & Improvements */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 animate-slide-up animate-slide-up-delay">
          {/* Strengths */}
          <div className="bg-white rounded-2xl border border-emerald-200/60 shadow-sm p-5">
            <h3 className="text-sm font-bold text-emerald-700 flex items-center gap-2 mb-4">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M8 1l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z" />
              </svg>
              亮点
            </h3>
            <ul className="space-y-2.5">
              {report.strengths.map((s, idx) => (
                <li key={idx} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5 flex-shrink-0">●</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Improvements */}
          <div className="bg-white rounded-2xl border border-amber-200/60 shadow-sm p-5">
            <h3 className="text-sm font-bold text-amber-700 flex items-center gap-2 mb-4">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="8" cy="8" r="6" />
                <path d="M8 5v3.5M8 10.5v.5" />
              </svg>
              改进建议
            </h3>
            <ul className="space-y-2.5">
              {report.improvements.map((s, idx) => (
                <li key={idx} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5 flex-shrink-0">●</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Question Review */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 mb-6 animate-slide-up">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <rect x="2" y="1" width="12" height="14" rx="2" />
              <path d="M5 5h6M5 8h6M5 11h3" />
            </svg>
            逐题回顾
            <span className="text-xs font-normal text-slate-400">· {report.questionReviews.length} 题</span>
          </h3>
          <QuestionReview questions={report.questionReviews} />
        </section>

        {/* Summary card */}
        <section className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl border border-indigo-100 p-5 mb-6 animate-slide-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-lg">
              📊
            </div>
            <div>
              <div className="text-sm font-bold text-indigo-900">综合评级</div>
              <div className="text-xs text-indigo-600">{scoreLabel}</div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-2xl font-bold text-indigo-700">{report.overallScore}</div>
              <div className="text-[0.6rem] text-indigo-500 uppercase tracking-wider">/ 100</div>
            </div>
          </div>
        </section>

        {/* Action buttons */}
        <section className="flex flex-wrap items-center gap-3 pb-8 animate-fade-in">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 sm:flex-none px-6 py-3 bg-white border border-slate-200 text-sm font-medium rounded-xl text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-sm active:scale-[0.98]"
          >
            返回首页
          </button>
          <ShareButton report={report} />
        </section>
      </div>
    </div>
  );
}
