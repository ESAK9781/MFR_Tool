import { AIProviderConfig, GenerationRequest, GenerationResponse } from '../../../types/mfr';
import { TONGUE_AND_QUILL_SYSTEM_PROMPT, buildUserPrompt } from '../prompt';
import { extractJsonFromResponse, normalizeGenerationResponse } from '../parser';
import { sanitizeUserInput } from '../sanitizer';

export async function callAnthropic(
  req: GenerationRequest,
  config: AIProviderConfig
): Promise<GenerationResponse> {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error('Anthropic API key is missing. Please enter your API key in Settings.');
  }

  const model = config.model || 'claude-3-7-sonnet-20250219';
  const cleanInput = sanitizeUserInput(req.roughDraft, config.redactPII);
  const userContent = buildUserPrompt(cleanInput, req.customInstructions);

  const endpoint = config.customEndpoint?.trim() || 'https://api.anthropic.com/v1/messages';

  const systemMessage = config.systemPromptAdditions
    ? `${TONGUE_AND_QUILL_SYSTEM_PROMPT}\n\nUSER PREFERENCES:\n${config.systemPromptAdditions}`
    : TONGUE_AND_QUILL_SYSTEM_PROMPT;

  const tokenLimit = config.maxTokens || 4500;

  const payload = {
    model: model,
    max_tokens: tokenLimit,
    temperature: config.temperature ?? 0.2,
    system: systemMessage,
    messages: [
      { role: 'user', content: userContent },
      // Assistant pre-fill to ensure pure JSON response
      { role: 'assistant', content: '{\n  "subject":' },
    ],
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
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
    throw new Error(`Anthropic API Error (${response.status}): ${errorDetail}`);
  }

  const data = await response.json();
  let text = '';
  if (data.content && Array.isArray(data.content)) {
    text = data.content.map((c: any) => c.text || '').join('');
  }

  // Prepend the prefilled prompt if needed
  const trimmed = text.trim();
  const fullJsonText = trimmed.startsWith('{') ? trimmed : `{\n  "subject":${text}`;
  const parsed = extractJsonFromResponse(fullJsonText);
  return normalizeGenerationResponse(parsed);
}
