import type { Message } from '@/types/ai';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AnthropicResponse {
  content: Array<{ type: string; text: string }>;
}

interface AnthropicError {
  error: {
    message: string;
    type: string;
    code?: string;
  };
}

/**
 * Send a chat completion request to Anthropic API.
 * @param messages - Array of chat messages with role/content
 * @param apiKey - User's Anthropic API key (stored in localStorage)
 * @param model - Model name, defaults to 'claude-sonnet-4-20250514'
 * @returns The assistant's reply text
 */
export async function askAnthropic(
  messages: Message[],
  apiKey: string,
  model?: string
): Promise<string> {
  // Map our generic role values to Anthropic's expected roles
  const anthropicMessages: AnthropicMessage[] = messages.map((m) => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: m.content,
  }));

  // Extract system message (first message with system role) if present
  const systemMessage = anthropicMessages.find((m) => m.role === 'user')?.content;
  const filteredMessages = anthropicMessages.filter(
    (_, i) => i !== anthropicMessages.findIndex((m) => m.role === 'user')
  );

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model ?? 'claude-sonnet-4-20250514',
      messages: filteredMessages.length > 0 ? filteredMessages : anthropicMessages,
      max_tokens: 1024,
      ...(systemMessage && { system: systemMessage }),
    }),
  });

  if (!response.ok) {
    const err = (await response.json().catch(() => ({}))) as AnthropicError;
    throw new Error(
      err.error?.message ?? `Anthropic API error: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as AnthropicResponse;
  const text = data.content?.find((c) => c.type === 'text')?.text;

  if (!text) {
    throw new Error('Anthropic returned an empty response');
  }

  return text.trim();
}
