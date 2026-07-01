import { useMemo } from 'react';

interface ExchangeHistoryProps {
  questions: Array<{
    role: 'interviewer' | 'candidate';
    text: string;
    timestamp: number;
  }>;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function ExchangeHistory({ questions }: ExchangeHistoryProps) {
  const grouped = useMemo(() => {
    const result: Array<{
      question: string;
      answer: string;
      time: string;
    }> = [];

    for (let i = 0; i < questions.length; i += 2) {
      const q = questions[i];
      const a = questions[i + 1];
      if (q && q.role === 'interviewer') {
        result.push({
          question: q.text,
          answer: a?.role === 'candidate' ? a.text : '',
          time: formatTime(q.timestamp),
        });
      }
    }

    return result;
  }, [questions]);

  if (!grouped.length) return null;

  return (
    <div className="space-y-3">
      {grouped.map((item, idx) => (
        <div
          key={idx}
          className="border-l-2 border-[#2B4C7E]/30 pl-3 py-1"
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[0.6rem] font-mono text-[#2B4C7E] uppercase tracking-wider">
              面试官
            </span>
            <span className="text-[0.6rem] font-mono text-[#1A1A2E]/30">
              {item.time}
            </span>
          </div>
          <p className="font-serif text-[0.9rem] leading-relaxed text-[#1A1A2E] mb-2">
            {item.question}
          </p>
          {item.answer && (
            <>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[0.6rem] font-mono text-[#2D6A4F] uppercase tracking-wider">
                  候选人
                </span>
              </div>
              <p className="font-serif text-[0.9rem] leading-relaxed text-[#1A1A2E]/80">
                {item.answer}
              </p>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
