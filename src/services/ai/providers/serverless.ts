import { AIProviderConfig, GenerationRequest, GenerationResponse } from '../../../types/mfr';
import { extractJsonFromResponse, normalizeGenerationResponse } from '../parser';

export async function callServerlessFunction(
  req: GenerationRequest,
  config: AIProviderConfig
): Promise<GenerationResponse> {
  const endpoint = '/api/generate';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      request: req,
      config: config,
    }),
  });

  if (!response.ok) {
    let errorDetail = '';
    try {
      const errJson = await response.json();
      errorDetail = errJson.error || errJson.message || JSON.stringify(errJson);
    } catch {
      errorDetail = await response.text();
    }
    throw new Error(`Serverless Function Error (${response.status}): ${errorDetail}`);
  }

  const data = await response.json();
  if (data.data) {
    return normalizeGenerationResponse(data.data);
  }
  if (data.rawText) {
    const parsed = extractJsonFromResponse(data.rawText);
    return normalizeGenerationResponse(parsed);
  }

  return normalizeGenerationResponse(data);
}
