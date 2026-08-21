import { AIProviderConfig, GenerationRequest, GenerationResponse } from '../../../types/mfr';
import { TONGUE_AND_QUILL_SYSTEM_PROMPT, buildUserPrompt } from '../prompt';
import { extractJsonFromResponse, normalizeGenerationResponse } from '../parser';
import { sanitizeUserInput } from '../sanitizer';

export async function callOpenAI(
  req: GenerationRequest,
  config: AIProviderConfig
): Promise<GenerationResponse> {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error('OpenAI API key is missing. Please enter your API key in Settings.');
  }

  const model = config.model || 'gpt-4o';
  const cleanInput = sanitizeUserInput(req.roughDraft, config.redactPII);
  const userContent = buildUserPrompt(cleanInput, req.customInstructions);

  const endpoint = config.customEndpoint?.trim() || 'https://api.openai.com/v1/chat/completions';

  const systemMessage = config.systemPromptAdditions
    ? `${TONGUE_AND_QUILL_SYSTEM_PROMPT}\n\nUSER PREFERENCES:\n${config.systemPromptAdditions}`
    : TONGUE_AND_QUILL_SYSTEM_PROMPT;

  const payload: any = {
    model: model,
    messages: [
      { role: 'system', content: systemMessage },
      { role: 'user', content: userContent },
    ],
    response_format: { type: 'json_object' },
  };

  const tokenLimit = config.maxTokens || 4500;
  // Only pass temperature for models that support it (o1/o3 do not always support custom temperature)
  if (!model.startsWith('o1') && !model.startsWith('o3')) {
    payload.temperature = config.temperature ?? 0.2;
    payload.max_tokens = tokenLimit;
  } else {
    payload.max_completion_tokens = tokenLimit;
  }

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
    throw new Error(`OpenAI API Error (${response.status}): ${errorDetail}`);
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error('No content returned from OpenAI.');
  }

  const parsed = extractJsonFromResponse(rawText);
  return normalizeGenerationResponse(parsed);
}
