export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export type AIProvider = 'openai' | 'anthropic' | 'ollama';

export interface AIAdapter {
  ask(messages: Message[], options?: Record<string, string>): Promise<string>;
}
