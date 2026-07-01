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

interface ReportPageProps {
  onClose: () => void;
  report?: InterviewReport;
}

export function ReportPage({ onClose, report = MOCK_REPORT }: ReportPageProps) {
  return (
    <div className="min-h-screen bg-[#F7F4EE] flex flex-col">
      {/* Header */}
      <header className="h-[48px] md:h-[52px] bg-[#1A1A2E] text-[#F7F4EE] flex items-center justify-between px-4 md:px-8 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-serif font-bold text-[0.85rem] tracking-[0.04em] uppercase">
            MOCK<span className="text-[#E8C547]">MASTER</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 bg-white/[0.08] hover:bg-white/[0.14] rounded px-3 py-1.5 text-xs font-mono tracking-wide text-[#F7F4EE] transition-colors cursor-pointer"
        >
          关闭
        </button>
      </header>

      {/* Report content */}
      <main className="flex-1 overflow-y-auto p-4 pb-8">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Title */}
          <div className="text-center pt-4">
            <h1 className="font-serif text-xl text-[#1A1A2E]">
              面试报告
            </h1>
            <div className="mt-2 flex items-center justify-center gap-3 text-xs font-mono text-[#1A1A2E]/50">
              <span>{report.jobName}</span>
              <span>·</span>
              <span>{report.level}</span>
              <span>·</span>
              <span>{report.style}</span>
              <span>·</span>
              <span>{formatDuration(report.duration)}</span>
            </div>
          </div>

          {/* Score overview row */}
          <section className="flex flex-col sm:flex-row items-start sm:items-start gap-6 sm:gap-8">
            <div className="shrink-0">
              <ScoreRing score={report.overallScore} size={120} strokeWidth={10} />
            </div>
            <div className="flex-1 space-y-1">
              <DimensionBars dimensions={report.dimensions} />
            </div>
          </section>

          {/* Strengths & Improvements */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="border border-[#2D6A4F]/20 bg-white/50 rounded-lg p-4">
              <h3 className="text-sm font-mono text-[#2D6A4F] tracking-wider mb-3">
                {'✦'} 亮点
              </h3>
              <ul className="space-y-2">
                {report.strengths.map((s, idx) => (
                  <li key={idx} className="text-sm text-[#1A1A2E]/70 leading-relaxed">
                    <span className="text-[#2D6A4F] mr-1.5">{'•'}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            {/* Improvements */}
            <div className="border border-[#E08C3A]/20 bg-white/50 rounded-lg p-4">
              <h3 className="text-sm font-mono text-[#E08C3A] tracking-wider mb-3">
                {'✦'} 改进建议
              </h3>
              <ul className="space-y-2">
                {report.improvements.map((s, idx) => (
                  <li key={idx} className="text-sm text-[#1A1A2E]/70 leading-relaxed">
                    <span className="text-[#E08C3A] mr-1.5">{'•'}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Question review section */}
          <section>
            <h3 className="text-sm font-mono text-[#2B4C7E] tracking-wider mb-4">
              {'──'} 逐题回顾 {'──'}
            </h3>
            <QuestionReview questions={report.questionReviews} />
          </section>

          {/* Action buttons */}
          <section className="flex flex-wrap items-center gap-3 pt-4 pb-8">
            <button
              type="button"
              onClick={onClose}
              className="border border-[#2B4C7E] text-[#2B4C7E] px-6 py-3 text-sm font-mono tracking-wider hover:bg-[#2B4C7E]/5 transition-colors cursor-pointer rounded"
            >
              返回列表
            </button>
            <ShareButton report={report} />
          </section>
        </div>
      </main>
    </div>
  );
}
