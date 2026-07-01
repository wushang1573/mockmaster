import { useState } from 'react';
import type { QuestionReview } from '@/types/report';

interface QuestionReviewProps {
  questions: QuestionReview[];
}

export function QuestionReview({ questions }: QuestionReviewProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  if (!questions.length) {
    return (
      <div className="py-6 text-center">
        <span className="text-sm font-mono text-[#1A1A2E]/30">暂无答题记录</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {questions.map((q, idx) => {
        const isOpen = expandedIndex === idx;
        return (
          <div
            key={idx}
            className="border border-[#1A1A2E]/10 bg-white/60 rounded-lg overflow-hidden transition-colors hover:bg-white/80"
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer transition-colors"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#2B4C7E] w-16 shrink-0 truncate">
                  第{idx + 1}题
                </span>
                <span className="text-sm text-[#1A1A2E] font-medium truncate">
                  {q.question}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <span
                  className="text-xs font-mono font-bold px-1.5 py-0.5 rounded"
                  style={{
                    color: q.score >= 70 ? '#2D6A4F' : '#B83B3B',
                    backgroundColor: q.score >= 70 ? 'rgba(45,106,79,0.1)' : 'rgba(184,59,59,0.1)',
                  }}
                >
                  {q.score}
                </span>
                <span className="text-xs text-[#1A1A2E]/30">{isOpen ? '▾' : '▸'}</span>
              </div>
            </button>

            {isOpen && (
              <div className="px-4 pb-4 pt-0 space-y-3 border-t border-[#1A1A2E]/5 bg-white/30">
                <div>
                  <span className="text-[0.6rem] font-mono tracking-wider text-[#2B4C7E]/60 uppercase">
                    你的回答
                  </span>
                  <p className="mt-1 text-sm text-[#1A1A2E]/80 leading-relaxed">
                    {q.answer}
                  </p>
                </div>
                <div>
                  <span className="text-[0.6rem] font-mono tracking-wider text-[#E8C547]/80 uppercase">
                    AI 评价
                  </span>
                  <p className="mt-1 text-sm text-[#1A1A2E]/70 leading-relaxed">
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
