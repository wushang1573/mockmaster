const TAG_CONFIG = {
  suggestion: {
    label: '建议',
    className: 'bg-emerald-600/[0.12] text-emerald-700',
    dotClassName: 'bg-emerald-500',
  },
  warning: {
    label: '警告',
    className: 'bg-red-600/[0.12] text-red-700',
    dotClassName: 'bg-red-500',
  },
  insight: {
    label: '洞察',
    className: 'bg-[#2B4C7E]/[0.12] text-[#2B4C7E]',
    dotClassName: 'bg-[#2B4C7E]',
  },
} as const;

type TagKey = keyof typeof TAG_CONFIG;

import { useEffect, useRef } from 'react';

interface AnnotationNote {
  id: string;
  tag: TagKey;
  text: string;
}

interface CoachSidebarProps {
  open: boolean;
  onClose: () => void;
  notes?: AnnotationNote[];
}

const SAMPLE_NOTES: AnnotationNote[] = [
  {
    id: '1',
    tag: 'suggestion',
    text: '回答时可以多结合具体项目经验，这样会更有说服力。',
  },
  {
    id: '2',
    tag: 'warning',
    text: '注意控制语速，当前回答节奏偏快，考官可能跟不上思路。',
  },
  {
    id: '3',
    tag: 'insight',
    text: '提到分布式锁的方案不错，可以顺势展开讲讲并发场景下的边界情况。',
  },
];

export function CoachSidebar({
  open,
  onClose,
  notes = SAMPLE_NOTES,
}: CoachSidebarProps) {
  const asideRef = useRef<HTMLElement>(null);

  // Escape key closes the sidebar
  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  // Focus trap within sidebar when open
  useEffect(() => {
    if (!open) return;
    const el = asideRef.current;
    if (!el) return;
    const focusable = el.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0] as HTMLElement;
    const last = focusable[focusable.length - 1] as HTMLElement;
    if (first) first.focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    el.addEventListener('keydown', handleTab);
    return () => el.removeEventListener('keydown', handleTab);
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/[0.25] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        ref={asideRef}
        className={`fixed top-0 right-0 z-50 h-full w-[300px] md:w-[320px] lg:w-[380px] bg-white shadow-xl transition-all duration-300 ease-in-out flex flex-col ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="教练批注面板"
        role="dialog"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-[48px] border-b border-[#1A1A2E]/10 flex-shrink-0">
          <span className="text-sm font-mono tracking-wider text-[#1A1A2E]">
            ✎ 教练批注
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-[#1A1A2E]/40 hover:text-[#1A1A2E] hover:bg-[#1A1A2E]/[0.06] transition-colors cursor-pointer text-sm"
            aria-label="关闭批注面板"
          >
            ✕
          </button>
        </div>

        {/* Notes list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notes.map((note) => {
            const cfg = TAG_CONFIG[note.tag];
            return (
              <div
                key={note.id}
                className="animate-slide-in-right"
              >
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F7F4EE]/60 border border-[#1A1A2E]/[0.06]">
                  <span
                    className={`mt-0.5 flex-shrink-0 inline-block w-2 h-2 rounded-full ${cfg.dotClassName}`}
                  />
                  <div className="flex-1 min-w-0">
                    <span
                      className={`inline-block px-2 py-px rounded text-[0.6rem] font-mono tracking-wide mb-1.5 ${cfg.className}`}
                    >
                      {cfg.label}
                    </span>
                    <p className="text-xs text-[#1A1A2E]/75 leading-relaxed">
                      {note.text}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#1A1A2E]/10 text-center">
          <span className="text-[0.6rem] font-mono text-[#1A1A2E]/30 tracking-wide">
            共 {notes.length} 条批注
          </span>
        </div>
      </aside>
    </>
  );
}
