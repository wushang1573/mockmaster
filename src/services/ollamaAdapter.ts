import type { Message } from '@/types/ai';

interface OllamaChatResponse {
  model: string;
  message: { role: string; content: string };
  done: boolean;
}

interface OllamaErrorResponse {
  error: string;
}

/**
 * Send a chat completion request to a local Ollama instance.
 * @param messages - Array of chat messages with role/content
 * @param baseUrl - Ollama server URL, defaults to 'http://localhost:11434'
 * @returns The assistant's reply text
 */
export async function askOllama(
  messages: Message[],
  baseUrl?: string
): Promise<string> {
  const serverUrl = (baseUrl ?? 'http://localhost:11434').replace(/\/+$/, '');

  const response = await fetch(`${serverUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama3',
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      stream: false,
    }),
  });

  if (!response.ok) {
    const err = (await response.json().catch(() => ({}))) as OllamaErrorResponse;
    throw new Error(
      err.error ?? `Ollama API error: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as OllamaChatResponse;
  const content = data.message?.content;

  if (!content) {
    throw new Error('Ollama returned an empty response');
  }

  return content.trim();
}
