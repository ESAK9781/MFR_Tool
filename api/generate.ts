// Serverless function handler compatible with Vercel, Netlify Functions, and Node.js
import { TONGUE_AND_QUILL_SYSTEM_PROMPT, buildUserPrompt } from '../src/services/ai/prompt';
import { sanitizeUserInput } from '../src/services/ai/sanitizer';
import { extractJsonFromResponse, normalizeGenerationResponse } from '../src/services/ai/parser';

export default async function handler(req: any, res: any) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  try {
    const { request, config } = req.body || {};
    if (!request || !request.roughDraft) {
      return res.status(400).json({ error: 'Missing roughDraft in request body.' });
    }
    if (!config || !config.provider) {
      return res.status(400).json({ error: 'Missing provider configuration in request body.' });
    }

    const { provider, apiKey, model, customEndpoint, temperature, maxTokens, systemPromptAdditions, redactPII } = config;
    const cleanDraft = sanitizeUserInput(request.roughDraft, redactPII);
    const userPrompt = buildUserPrompt(cleanDraft, request.customInstructions);
    const systemPrompt = systemPromptAdditions
      ? `${TONGUE_AND_QUILL_SYSTEM_PROMPT}\n\nUSER PREFERENCES:\n${systemPromptAdditions}`
      : TONGUE_AND_QUILL_SYSTEM_PROMPT;

    let parsedResult: any = null;

    if (provider === 'openai') {
      const ep = customEndpoint || 'https://api.openai.com/v1/chat/completions';
      const m = model || 'gpt-4o';
      const tokenLimit = maxTokens || 4500;
      const payload: any = {
        model: m,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
      };
      if (!m.startsWith('o1') && !m.startsWith('o3')) {
        payload.temperature = temperature ?? 0.2;
        payload.max_tokens = tokenLimit;
      } else {
        payload.max_completion_tokens = tokenLimit;
      }

      const response = await fetch(ep, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({ error: `OpenAI Error: ${errText}` });
      }

      const data = await response.json();
      const rawText = data.choices?.[0]?.message?.content;
      parsedResult = normalizeGenerationResponse(extractJsonFromResponse(rawText));
    } else if (provider === 'anthropic') {
      const ep = customEndpoint || 'https://api.anthropic.com/v1/messages';
      const m = model || 'claude-3-7-sonnet-20250219';
      const payload = {
        model: m,
        max_tokens: maxTokens || 4500,
        temperature: temperature ?? 0.2,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt },
          { role: 'assistant', content: '{\n  "subject":' },
        ],
      };

      const response = await fetch(ep, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({ error: `Anthropic Error: ${errText}` });
      }

      const data = await response.json();
      const text = data.content?.map((c: any) => c.text || '').join('');
      const trimmed = (text || '').trim();
      const fullJsonText = trimmed.startsWith('{') ? trimmed : `{\n  "subject":${text}`;
      parsedResult = normalizeGenerationResponse(extractJsonFromResponse(fullJsonText));
    } else if (provider === 'gemini') {
      const m = model || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: temperature ?? 0.2,
          maxOutputTokens: maxTokens || 4500,
        },
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({ error: `Gemini Error: ${errText}` });
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      parsedResult = normalizeGenerationResponse(extractJsonFromResponse(rawText));
    } else if (provider === 'openrouter' || provider === 'groq' || provider === 'custom') {
      let ep = customEndpoint;
      let defaultModel = 'gpt-4o';
      let defaultMaxTokens = 4500;
      if (provider === 'openrouter') {
        ep = ep || 'https://openrouter.ai/api/v1/chat/completions';
        defaultModel = 'openai/gpt-4o';
      } else if (provider === 'groq') {
        ep = ep || 'https://api.groq.com/openai/v1/chat/completions';
        defaultModel = 'llama-3.3-70b-versatile';
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const payload = {
        model: model || defaultModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
        temperature: temperature ?? 0.2,
        max_tokens: maxTokens || defaultMaxTokens,
      };

      const response = await fetch(ep!, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({ error: `${provider.toUpperCase()} Error: ${errText}` });
      }

      const data = await response.json();
      const rawText = data.choices?.[0]?.message?.content || data.message?.content || data.response;
      parsedResult = normalizeGenerationResponse(extractJsonFromResponse(rawText));
    } else {
      return res.status(400).json({ error: `Unsupported provider: ${provider}` });
    }

    return res.status(200).json({ success: true, data: parsedResult });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal Server Error' });
  }
}
