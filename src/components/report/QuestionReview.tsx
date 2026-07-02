import type { QuestionReview as QuestionReviewType } from '@/types/report';
import { useState } from 'react';

interface QuestionReviewProps {
  questions: QuestionReviewType[];
}

export function QuestionReview({ questions }: QuestionReviewProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  if (!questions.length) {
    return (
      <div className="py-6 text-center">
        <span className="text-sm text-slate-400">暂无答题记录</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {questions.map((q, idx) => {
        const isOpen = expandedIndex === idx;
        const scoreColor = q.score >= 80 ? 'text-emerald-600 bg-emerald-50'
          : q.score >= 65 ? 'text-indigo-600 bg-indigo-50'
          : 'text-amber-600 bg-amber-50';

        return (
          <div
            key={idx}
            className="border border-slate-200/60 bg-white rounded-xl overflow-hidden transition-all hover:shadow-sm"
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer transition-colors"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="text-xs font-medium text-slate-400 w-10 shrink-0">
                  Q{idx + 1}
                </span>
                <span className="text-sm text-slate-800 truncate">{q.question}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${scoreColor}`}>
                  {q.score}
                </span>
                <span className={`text-xs text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </div>
            </button>

            {isOpen && (
              <div className="px-4 pb-4 pt-0 space-y-4 border-t border-slate-100">
                <div>
                  <span className="text-[0.6rem] font-semibold tracking-wider text-slate-400 uppercase">
                    你的回答
                  </span>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3">
                    {q.answer}
                  </p>
                </div>
                <div>
                  <span className="text-[0.6rem] font-semibold tracking-wider text-indigo-500 uppercase">
                    AI 评价
                  </span>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed bg-indigo-50/50 rounded-lg p-3">
                    {q.aiComment}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
