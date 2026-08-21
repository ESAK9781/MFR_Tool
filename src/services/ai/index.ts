import { AIProviderConfig, GenerationRequest, GenerationResponse } from '../../types/mfr';
import { callOpenAI } from './providers/openai';
import { callAnthropic } from './providers/anthropic';
import { callGemini } from './providers/gemini';
import { callOpenRouter } from './providers/openrouter';
import { callGroq } from './providers/groq';
import { callCustomEndpoint } from './providers/custom';
import { callServerlessFunction } from './providers/serverless';

export async function generateMFRFromDraft(
  req: GenerationRequest,
  config: AIProviderConfig
): Promise<GenerationResponse> {
  if (!req.roughDraft || !req.roughDraft.trim()) {
    throw new Error('Please enter rough notes, bullets, or a draft before generating.');
  }

  // If user selected serverless mode, route through serverless API
  if (config.connectionMode === 'serverless') {
    return await callServerlessFunction(req, config);
  }

  // Direct client-side calls
  switch (config.provider) {
    case 'openai':
      return await callOpenAI(req, config);
    case 'anthropic':
      return await callAnthropic(req, config);
    case 'gemini':
      return await callGemini(req, config);
    case 'openrouter':
      return await callOpenRouter(req, config);
    case 'groq':
      return await callGroq(req, config);
    case 'custom':
      return await callCustomEndpoint(req, config);
    default:
      throw new Error(`Unsupported AI provider: ${config.provider}`);
  }
}

export async function testProviderConnection(config: AIProviderConfig): Promise<{ success: boolean; message: string }> {
  try {
    const testReq: GenerationRequest = {
      roughDraft: 'Test ping for USAF MFR connection check.',
      customInstructions: 'Respond briefly with standard sample JSON',
    };
    await generateMFRFromDraft(testReq, config);
    return { success: true, message: `Successfully connected to ${config.provider.toUpperCase()} (${config.model})!` };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Connection test failed.' };
  }
}

export { fetchProviderModels, FALLBACK_MODELS } from './models';
export type { ModelOption, ModelFetchResult } from './models';
