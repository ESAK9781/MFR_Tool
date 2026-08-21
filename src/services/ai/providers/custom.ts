import { AIProviderConfig, GenerationRequest, GenerationResponse } from '../../../types/mfr';
import { TONGUE_AND_QUILL_SYSTEM_PROMPT, buildUserPrompt } from '../prompt';
import { extractJsonFromResponse, normalizeGenerationResponse } from '../parser';
import { sanitizeUserInput } from '../sanitizer';

export async function callCustomEndpoint(
  req: GenerationRequest,
  config: AIProviderConfig
): Promise<GenerationResponse> {
  const endpoint = config.customEndpoint?.trim();
  if (!endpoint) {
    throw new Error('Custom Endpoint URL is missing. Please specify a URL (e.g., http://localhost:11434/v1/chat/completions).');
  }

  const model = config.model || 'llama3.2';
  const cleanInput = sanitizeUserInput(req.roughDraft, config.redactPII);
  const userContent = buildUserPrompt(cleanInput, req.customInstructions);

  const systemMessage = config.systemPromptAdditions
    ? `${TONGUE_AND_QUILL_SYSTEM_PROMPT}\n\nUSER PREFERENCES:\n${config.systemPromptAdditions}`
    : TONGUE_AND_QUILL_SYSTEM_PROMPT;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (config.apiKey && config.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${config.apiKey.trim()}`;
  }

  const payload: any = {
    model: model,
    messages: [
      { role: 'system', content: systemMessage },
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
    temperature: config.temperature ?? 0.2,
    max_tokens: config.maxTokens || 4500,
    options: {
      num_predict: config.maxTokens || 4500,
      temperature: config.temperature ?? 0.2,
    },
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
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
    throw new Error(`Custom API Error (${response.status}): ${errorDetail}`);
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content || data.message?.content || data.response;
  if (!rawText) {
    throw new Error('No content returned from custom endpoint.');
  }

  const parsed = extractJsonFromResponse(rawText);
  return normalizeGenerationResponse(parsed);
}
