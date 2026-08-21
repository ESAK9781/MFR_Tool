import { AIProviderConfig, GenerationRequest, GenerationResponse } from '../../../types/mfr';
import { TONGUE_AND_QUILL_SYSTEM_PROMPT, buildUserPrompt } from '../prompt';
import { extractJsonFromResponse, normalizeGenerationResponse } from '../parser';
import { sanitizeUserInput } from '../sanitizer';

export async function callGemini(
  req: GenerationRequest,
  config: AIProviderConfig
): Promise<GenerationResponse> {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error('Google Gemini API key is missing. Please enter your API key in Settings.');
  }

  const model = config.model || 'gemini-2.0-flash';
  const cleanInput = sanitizeUserInput(req.roughDraft, config.redactPII);
  const userContent = buildUserPrompt(cleanInput, req.customInstructions);

  const systemMessage = config.systemPromptAdditions
    ? `${TONGUE_AND_QUILL_SYSTEM_PROMPT}\n\nUSER PREFERENCES:\n${config.systemPromptAdditions}`
    : TONGUE_AND_QUILL_SYSTEM_PROMPT;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: userContent }],
      },
    ],
    systemInstruction: {
      parts: [{ text: systemMessage }],
    },
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: config.temperature ?? 0.2,
      maxOutputTokens: config.maxTokens || 4500,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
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
    throw new Error(`Gemini API Error (${response.status}): ${errorDetail}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('No content returned from Gemini API.');
  }

  const parsed = extractJsonFromResponse(rawText);
  return normalizeGenerationResponse(parsed);
}
