import { useState } from 'react';
import type { StoredApiKey } from '@/types/store';

interface ApiKeyInputProps {
  onSave: (key: StoredApiKey) => void;
}

export function ApiKeyInput({ onSave }: ApiKeyInputProps) {
  const [provider, setProvider] = useState<'openai' | 'anthropic'>('openai');
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;
    onSave({ provider, key: key.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white border border-[#D4D0C8] rounded-[2px]">
      <h3 className="text-sm font-semibold mb-2">配置 AI API Key</h3>
      <p className="text-xs text-[#636E72] mb-3">
        你的 Key 仅存储在本地浏览器中，不会上传到任何服务器。
      </p>
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => setProvider('openai')}
          className={`px-3 py-1 text-xs rounded-[2px] border ${
            provider === 'openai'
              ? 'bg-[#1A1A2E] text-[#F7F4EE] border-[#1A1A2E]'
              : 'border-[#D4D0C8] text-[#636E72]'
          }`}
          aria-label="选择 OpenAI"
          aria-pressed={provider === 'openai'}
        >
          OpenAI
        </button>
        <button
          type="button"
          onClick={() => setProvider('anthropic')}
          className={`px-3 py-1 text-xs rounded-[2px] border ${
            provider === 'anthropic'
              ? 'bg-[#1A1A2E] text-[#F7F4EE] border-[#1A1A2E]'
              : 'border-[#D4D0C8] text-[#636E72]'
          }`}
          aria-label="选择 Anthropic"
          aria-pressed={provider === 'anthropic'}
        >
          Anthropic
        </button>
      </div>
      <input
        type="password"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder={`sk-${provider === 'openai' ? '...' : '...'}`}
        className="w-full px-3 py-2 text-xs bg-[#F7F4EE] border border-[#D4D0C8] rounded-[2px] text-[#1A1A2E] placeholder:text-[#B2BEC3] focus:outline-none focus:border-[#2B4C7E]"
        aria-label="API Key 输入框"
      />
      <button
        type="submit"
        disabled={!key.trim()}
        className="mt-2 w-full py-2 text-xs font-medium bg-[#1A1A2E] text-[#F7F4EE] rounded-[2px] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#2B4C7E] transition-colors"
      >
        保存
      </button>
    </form>
  );
}
