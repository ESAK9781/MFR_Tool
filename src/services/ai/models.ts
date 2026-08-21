import { AIProviderType } from '../../types/mfr';

export interface ModelOption {
  id: string;
  name?: string;
  description?: string;
}

export interface ModelFetchResult {
  models: ModelOption[];
  source: 'live' | 'fallback';
  error?: string;
}

export const FALLBACK_MODELS: Record<AIProviderType, ModelOption[]> = {
  groq: [
    { id: 'llama-3.3-70b-versatile', name: 'Meta Llama 3.3 70B Versatile (128k context)' },
    { id: 'llama-3.1-8b-instant', name: 'Meta Llama 3.1 8B Instant (128k context)' },
    { id: 'deepseek-r1-distill-llama-70b', name: 'DeepSeek R1 Distill Llama 70B (128k context)' },
    { id: 'qwen-2.5-32b', name: 'Qwen 2.5 32B (128k context)' },
    { id: 'qwen-2.5-coder-32b', name: 'Qwen 2.5 Coder 32B (128k context)' },
    { id: 'gemma2-9b-it', name: 'Google Gemma 2 9B IT (8k context)' },
    { id: 'mistral-saba-24b', name: 'Mistral Saba 24B (32k context)' },
  ],
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o (Flagship Omni Model)' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini (Fast & Lightweight)' },
    { id: 'o3-mini', name: 'o3-mini (High-speed Reasoning)' },
    { id: 'o1', name: 'o1 (Deep Reasoning)' },
    { id: 'gpt-4.5-preview', name: 'GPT-4.5 Preview' },
    { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
  ],
  anthropic: [
    { id: 'claude-3-7-sonnet-20250219', name: 'Claude 3.7 Sonnet (Hybrid Reasoning)' },
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet v2' },
    { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku' },
    { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
  ],
  gemini: [
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Fast & Capable)' },
    { id: 'gemini-2.0-pro-exp-02-05', name: 'Gemini 2.0 Pro Experimental' },
    { id: 'gemini-2.0-flash-lite-preview-02-05', name: 'Gemini 2.0 Flash-Lite Preview' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Large 2M Context)' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Lightweight)' },
  ],
  openrouter: [
    { id: 'openai/gpt-4o', name: 'OpenAI: GPT-4o' },
    { id: 'anthropic/claude-3.7-sonnet', name: 'Anthropic: Claude 3.7 Sonnet' },
    { id: 'deepseek/deepseek-r1', name: 'DeepSeek: DeepSeek R1' },
    { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Meta: Llama 3.3 70B Instruct' },
    { id: 'google/gemini-2.0-flash-001', name: 'Google: Gemini 2.0 Flash' },
    { id: 'qwen/qwen-2.5-72b-instruct', name: 'Qwen: Qwen 2.5 72B Instruct' },
  ],
  custom: [
    { id: 'llama3.3', name: 'Llama 3.3 (Local)' },
    { id: 'llama3.2', name: 'Llama 3.2 (Local)' },
    { id: 'qwen2.5:32b', name: 'Qwen 2.5 32B (Local)' },
    { id: 'deepseek-r1:14b', name: 'DeepSeek R1 14B (Local)' },
    { id: 'mistral', name: 'Mistral 7B (Local)' },
    { id: 'phi4', name: 'Microsoft Phi-4 (Local)' },
  ],
};

/**
 * Dynamically fetches live models for a provider using their official models endpoint.
 * Gracefully falls back to curated models if no key is supplied, offline, or request fails.
 */
export async function fetchProviderModels(
  provider: AIProviderType,
  apiKey?: string,
  customEndpoint?: string
): Promise<ModelFetchResult> {
  const fallback = FALLBACK_MODELS[provider] || [];
  const cleanKey = (apiKey || '').trim();

  // If no API key is provided and provider requires key, return fallbacks
  if (!cleanKey && provider !== 'custom' && provider !== 'openrouter') {
    return { models: fallback, source: 'fallback' };
  }

  try {
    let liveModels: ModelOption[] = [];

    switch (provider) {
      case 'groq': {
        const url = customEndpoint
          ? customEndpoint.replace(/\/chat\/completions\/?$/, '/models')
          : 'https://api.groq.com/openai/v1/models';

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${cleanKey}`,
          },
        });
        if (!res.ok) {
          throw new Error(`Groq API returned ${res.status}: ${await res.text()}`);
        }
        const json = await res.json();
        const rawList = Array.isArray(json.data) ? json.data : [];

        liveModels = rawList
          .filter((m: any) => {
            const id = (m.id || '').toLowerCase();
            if (m.active === false) return false;
            // Filter out non-text/chat models
            if (
              id.includes('whisper') ||
              id.includes('tts') ||
              id.includes('embedding') ||
              id.includes('guard') ||
              id.includes('safeguard')
            ) {
              return false;
            }
            return true;
          })
          .map((m: any) => ({
            id: m.id,
            name: m.id,
            description: m.context_window
              ? `Context: ${Math.round(m.context_window / 1024)}k tokens`
              : undefined,
          }))
          .sort((a: any, b: any) => {
            const priority = [
              'llama-3.3-70b-versatile',
              'deepseek-r1-distill-llama-70b',
              'llama-3.1-8b-instant',
              'qwen-2.5-32b',
              'qwen-2.5-coder-32b',
              'gemma2-9b-it',
              'mistral-saba-24b',
            ];
            const aIdx = priority.indexOf(a.id);
            const bIdx = priority.indexOf(b.id);
            if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
            if (aIdx !== -1) return -1;
            if (bIdx !== -1) return 1;
            return a.id.localeCompare(b.id);
          });
        break;
      }

      case 'openai': {
        const url = customEndpoint
          ? customEndpoint.replace(/\/chat\/completions\/?$/, '/models')
          : 'https://api.openai.com/v1/models';

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${cleanKey}`,
          },
        });
        if (!res.ok) {
          throw new Error(`OpenAI API returned ${res.status}: ${await res.text()}`);
        }
        const json = await res.json();
        const rawList = Array.isArray(json.data) ? json.data : [];

        liveModels = rawList
          .filter((m: any) => {
            const id = (m.id || '').toLowerCase();
            if (
              id.includes('embedding') ||
              id.includes('tts') ||
              id.includes('whisper') ||
              id.includes('dall-e') ||
              id.includes('realtime') ||
              id.includes('audio') ||
              id.includes('babbage') ||
              id.includes('davinci') ||
              id.includes('moderation')
            ) {
              return false;
            }
            return (
              id.startsWith('gpt-') ||
              id.startsWith('o1') ||
              id.startsWith('o3') ||
              id.startsWith('chatgpt-')
            );
          })
          .map((m: any) => ({
            id: m.id,
            name: m.id,
          }))
          .sort((a: any, b: any) => {
            const priority = [
              'gpt-4o',
              'gpt-4o-mini',
              'o3-mini',
              'o1',
              'gpt-4.5-preview',
              'gpt-4-turbo',
            ];
            const aIdx = priority.indexOf(a.id);
            const bIdx = priority.indexOf(b.id);
            if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
            if (aIdx !== -1) return -1;
            if (bIdx !== -1) return 1;
            return a.id.localeCompare(b.id);
          });
        break;
      }

      case 'gemini': {
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`;
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Gemini API returned ${res.status}: ${await res.text()}`);
        }
        const json = await res.json();
        const rawList = Array.isArray(json.models) ? json.models : [];

        liveModels = rawList
          .filter((m: any) => {
            const methods = m.supportedGenerationMethods || [];
            const id = (m.name || '').toLowerCase();
            if (!methods.includes('generateContent')) return false;
            if (id.includes('embedding') || id.includes('aqa') || id.includes('imagen')) {
              return false;
            }
            return true;
          })
          .map((m: any) => {
            const cleanId = m.name.replace(/^models\//, '');
            return {
              id: cleanId,
              name: m.displayName ? `${m.displayName} (${cleanId})` : cleanId,
              description: m.description,
            };
          })
          .sort((a: any, b: any) => {
            const priority = [
              'gemini-2.0-flash',
              'gemini-2.0-pro-exp-02-05',
              'gemini-2.0-flash-lite-preview-02-05',
              'gemini-1.5-pro',
              'gemini-1.5-flash',
            ];
            const aIdx = priority.indexOf(a.id);
            const bIdx = priority.indexOf(b.id);
            if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
            if (aIdx !== -1) return -1;
            if (bIdx !== -1) return 1;
            return a.id.localeCompare(b.id);
          });
        break;
      }

      case 'anthropic': {
        const url = customEndpoint
          ? customEndpoint.replace(/\/messages\/?$/, '/models')
          : 'https://api.anthropic.com/v1/models';

        const res = await fetch(url, {
          headers: {
            'x-api-key': cleanKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
        });
        if (!res.ok) {
          throw new Error(`Anthropic API returned ${res.status}: ${await res.text()}`);
        }
        const json = await res.json();
        const rawList = Array.isArray(json.data) ? json.data : [];
        liveModels = rawList.map((m: any) => ({
          id: m.id,
          name: m.display_name ? `${m.display_name} (${m.id})` : m.id,
        }));
        break;
      }

      case 'openrouter': {
        const url = customEndpoint
          ? customEndpoint.replace(/\/chat\/completions\/?$/, '/models')
          : 'https://openrouter.ai/api/v1/models';

        const headers: Record<string, string> = {};
        if (cleanKey) headers['Authorization'] = `Bearer ${cleanKey}`;

        const res = await fetch(url, { headers });
        if (!res.ok) {
          throw new Error(`OpenRouter API returned ${res.status}: ${await res.text()}`);
        }
        const json = await res.json();
        const rawList = Array.isArray(json.data) ? json.data : [];

        liveModels = rawList
          .map((m: any) => ({
            id: m.id,
            name: m.name ? `${m.name} (${m.id})` : m.id,
            description: m.context_length
              ? `Context: ${Math.round(m.context_length / 1024)}k tokens`
              : undefined,
          }))
          .sort((a: any, b: any) => {
            const popular = [
              'openai/gpt-4o',
              'anthropic/claude-3.7-sonnet',
              'deepseek/deepseek-r1',
              'meta-llama/llama-3.3-70b-instruct',
              'google/gemini-2.0-flash-001',
              'qwen/qwen-2.5-72b-instruct',
            ];
            const aIdx = popular.indexOf(a.id);
            const bIdx = popular.indexOf(b.id);
            if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
            if (aIdx !== -1) return -1;
            if (bIdx !== -1) return 1;
            return a.id.localeCompare(b.id);
          });
        break;
      }

      case 'custom': {
        if (!customEndpoint) {
          return { models: fallback, source: 'fallback' };
        }

        const headers: Record<string, string> = {};
        if (cleanKey) headers['Authorization'] = `Bearer ${cleanKey}`;

        // 1. Try /v1/models
        let v1Url = customEndpoint.replace(/\/chat\/completions\/?$/, '/models');
        if (!v1Url.includes('/v1/models') && !v1Url.endsWith('/models')) {
          v1Url = v1Url.replace(/\/+$/, '') + '/models';
        }

        try {
          const res = await fetch(v1Url, { headers });
          if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json.data) && json.data.length > 0) {
              liveModels = json.data.map((m: any) => ({ id: m.id, name: m.id }));
            }
          }
        } catch {}

        // 2. Try Ollama native /api/tags
        if (liveModels.length === 0) {
          try {
            const baseUrl = customEndpoint
              .split('/v1')[0]
              .split('/api')[0]
              .replace(/\/+$/, '');
            const tagsUrl = `${baseUrl}/api/tags`;
            const res = await fetch(tagsUrl);
            if (res.ok) {
              const json = await res.json();
              if (Array.isArray(json.models) && json.models.length > 0) {
                liveModels = json.models.map((m: any) => ({
                  id: m.name || m.model,
                  name: m.name || m.model,
                }));
              }
            }
          } catch {}
        }
        break;
      }
    }

    if (liveModels.length > 0) {
      return { models: liveModels, source: 'live' };
    }
    return { models: fallback, source: 'fallback' };
  } catch (err: any) {
    return {
      models: fallback,
      source: 'fallback',
      error: err?.message || 'Failed to dynamically fetch models.',
    };
  }
}
