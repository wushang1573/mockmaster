import { useState } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange, ...rest }: SearchBarProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'>) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="搜索岗位，如：前端工程师、产品经理..."
        className={`w-full px-4 py-2.5 bg-white border rounded-[2px] text-sm text-[#1A1A2E] placeholder:text-[#9B9B9B] focus:outline-none transition-colors ${
          focused
            ? 'border-[#2B4C7E] ring-1 ring-[#2B4C7E]'
            : 'border-[#D4D0C8]'
        }`}
        aria-label="搜索面试岗位"
        {...rest}
      />
    </div>
  );
}
