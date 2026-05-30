import * as SecureStore from 'expo-secure-store';

const API_KEY_STORE = 'ai_api_key';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

export type AIResult = { explanation: string; error?: string };

export async function getCodeExplanation(code: string, language: string): Promise<AIResult> {
  const apiKey = await SecureStore.getItemAsync(API_KEY_STORE);
  if (!apiKey) return { explanation: '', error: 'No API key configured. Go to Settings to add your AI API key.' };

  const prompt = `You are a helpful programming tutor. Explain the following ${language} code clearly and concisely. Include:
1. What the code does (brief summary)
2. Step-by-step explanation
3. Any potential improvements

Code:
\`\`\`${language}
${code}
\`\`\`

Provide the explanation in plain text, no markdown.`;

  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { explanation: '', error: `AI API error: ${(err as any).error?.message || res.status}` };
    }

    const data = await res.json();
    const text = (data as any).choices?.[0]?.message?.content;
    if (!text) return { explanation: '', error: 'No response from AI.' };
    return { explanation: text };
  } catch {
    return { explanation: '', error: 'Network error. Check your internet connection.' };
  }
}
