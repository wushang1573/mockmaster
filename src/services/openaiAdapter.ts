import type { Message } from '@/types/ai';

interface OpenAIChatCompletion {
  choices: Array<{
    message: { content: string };
  }>;
}

interface OpenAIError {
  error: {
    message: string;
    type: string;
    code?: string;
  };
}

/**
 * Send a chat completion request to OpenAI API.
 * @param messages - Array of chat messages with role/content
 * @param apiKey - User's OpenAI API key (stored in localStorage)
 * @param model - Model name, defaults to 'gpt-4o-mini'
 * @returns The assistant's reply text
 */
export async function askOpenAI(
  messages: Message[],
  apiKey: string,
  model?: string
): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model ?? 'gpt-4o-mini',
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = (await response.json().catch(() => ({}))) as OpenAIError;
    throw new Error(
      err.error?.message ?? `OpenAI API error: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as OpenAIChatCompletion;
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('OpenAI returned an empty response');
  }

  return content.trim();
}
