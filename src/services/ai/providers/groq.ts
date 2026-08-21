import { AIProviderConfig, GenerationRequest, GenerationResponse } from '../../../types/mfr';
import { TONGUE_AND_QUILL_SYSTEM_PROMPT, buildUserPrompt } from '../prompt';
import { extractJsonFromResponse, normalizeGenerationResponse } from '../parser';
import { sanitizeUserInput } from '../sanitizer';

export async function callGroq(
  req: GenerationRequest,
  config: AIProviderConfig
): Promise<GenerationResponse> {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error('Groq API key is missing. Please enter your API key in Settings.');
  }

  const model = config.model || 'llama-3.3-70b-versatile';
  const cleanInput = sanitizeUserInput(req.roughDraft, config.redactPII);
  const userContent = buildUserPrompt(cleanInput, req.customInstructions);

  const endpoint = config.customEndpoint?.trim() || 'https://api.groq.com/openai/v1/chat/completions';

  const systemMessage = config.systemPromptAdditions
    ? `${TONGUE_AND_QUILL_SYSTEM_PROMPT}\n\nUSER PREFERENCES:\n${config.systemPromptAdditions}`
    : TONGUE_AND_QUILL_SYSTEM_PROMPT;

  const payload = {
    model: model,
    messages: [
      { role: 'system', content: systemMessage },
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
    temperature: config.temperature ?? 0.2,
    max_tokens: config.maxTokens || 4500,
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorDetail = '';
    try {
      const errJson = await response.json();
      errorDetail = errJson.error?.message || JSON.stringify(errJson);
    } catch {
      errorDetail = await response.text();
    }
    throw new Error(`Groq API Error (${response.status}): ${errorDetail}`);
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error('No content returned from Groq.');
  }

  const parsed = extractJsonFromResponse(rawText);
  return normalizeGenerationResponse(parsed);
}
