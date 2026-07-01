import { useState, useCallback, useRef } from 'react';

interface InputZoneProps {
  onSubmit: (text: string) => void;
  disabled: boolean;
}

export function InputZone({ onSubmit, disabled }: InputZoneProps) {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setText('');
    textareaRef.current?.focus();
  }, [text, disabled, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  const toggleListening = useCallback(() => {
    if (!isListening) {
      // Simple mock: in real app this would use useSpeechRecognition
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
      }, 3000);
    } else {
      setIsListening(false);
    }
  }, [isListening]);

  const canSubmit = text.trim().length > 0 && !disabled;

  return (
    <div className="border border-[#1A1A2E]/15 bg-white/60 p-3">
      <div className="flex gap-2 items-end">
        {/* Voice button */}
        <button
          type="button"
          onClick={toggleListening}
          disabled={disabled}
          className={`flex-shrink-0 w-10 h-10 flex items-center justify-center border border-[#1A1A2E]/20 transition-colors ${
            isListening
              ? 'bg-[#B83B3B] text-white border-[#B83B3B]'
              : 'hover:bg-[#1A1A2E]/5 text-[#1A1A2E]/60'
          } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
          aria-label={isListening ? '停止录音' : '开始录音'}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="5" y="1" width="6" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 7C2 7 2 7 2 7C2 9.761 4.238 12 7 12H9C11.761 12 14 9.761 14 7V7C14 9.761 11.761 12 9 12H7C4.238 12 2 9.761 2 7Z" stroke="currentColor" strokeWidth="1.5" />
            <line x1="8" y1="12" x2="8" y2="15" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>

        {/* Text input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的回答..."
          disabled={disabled}
          rows={2}
          className="flex-1 resize-none border border-[#1A1A2E]/20 bg-transparent font-serif text-[0.9rem] leading-relaxed px-3 py-2 focus:outline-none focus:border-[#2B4C7E] disabled:opacity-50 placeholder:text-[#1A1A2E]/30"
        />

        {/* Submit button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`flex-shrink-0 w-10 h-10 flex items-center justify-center border transition-colors ${
            canSubmit
              ? 'bg-[#2B4C7E] text-white border-[#2B4C7E] cursor-pointer hover:bg-[#1A1A2E]'
              : 'bg-transparent text-[#1A1A2E]/25 border-[#1A1A2E]/15 cursor-not-allowed'
          }`}
          aria-label="提交回答"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8L14 2L10 8L14 14L2 8Z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  );
}
