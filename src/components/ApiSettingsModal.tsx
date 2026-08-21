import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Key,
  Shield,
  Server,
  Globe,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AIProviderConfig, AIProviderType } from '../types/mfr';
import { testProviderConnection } from '../services/ai';
import { fetchProviderModels, ModelOption, FALLBACK_MODELS } from '../services/ai/models';
import {
  DEFAULT_MAX_TOKENS,
  DEFAULT_PROVIDER_SETTINGS,
  AllProvidersMap,
  loadAllProviderSettings,
  saveAllProviderSettings,
  clearAllAICredentials,
  clearAllPersistentData,
} from '../utils/storage';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AIProviderConfig;
  onSaveConfig: (newConfig: AIProviderConfig) => void;
  onClearAllData?: () => void;
}

const PROVIDER_INFO: Record<
  AIProviderType,
  {
    name: string;
    description: string;
    keyPlaceholder: string;
    keyHelpUrl: string;
    defaultEndpoint: string;
  }
> = {
  openai: {
    name: 'OpenAI',
    description: 'GPT-4o, GPT-4.5, GPT-4o-mini, o1, o3-mini models via official API.',
    keyPlaceholder: 'sk-proj-... or sk-...',
    keyHelpUrl: 'https://platform.openai.com/api-keys',
    defaultEndpoint: 'https://api.openai.com/v1/chat/completions',
  },
  anthropic: {
    name: 'Anthropic Claude',
    description: 'Claude 3.7 Sonnet, Claude 3.5 Sonnet, Claude 3.5 Haiku.',
    keyPlaceholder: 'sk-ant-api03-...',
    keyHelpUrl: 'https://console.anthropic.com/settings/keys',
    defaultEndpoint: 'https://api.anthropic.com/v1/messages',
  },
  gemini: {
    name: 'Google Gemini',
    description: 'Gemini 2.0 Flash, Gemini 2.0 Pro, Gemini 1.5 Pro via Google AI Studio.',
    keyPlaceholder: 'AIzaSy...',
    keyHelpUrl: 'https://aistudio.google.com/app/apikey',
    defaultEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
  },
  openrouter: {
    name: 'OpenRouter',
    description: 'Unified gateway accessing hundreds of models (DeepSeek R1, Llama 3.3, Claude, GPT-4o).',
    keyPlaceholder: 'sk-or-v1-...',
    keyHelpUrl: 'https://openrouter.ai/keys',
    defaultEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
  },
  groq: {
    name: 'Groq',
    description: 'Ultra-fast LPU inference hosting Llama 3.3 70B, DeepSeek R1 Distill, and Qwen 2.5.',
    keyPlaceholder: 'gsk_...',
    keyHelpUrl: 'https://console.groq.com/keys',
    defaultEndpoint: 'https://api.groq.com/openai/v1/chat/completions',
  },
  custom: {
    name: 'Custom / Ollama / Local',
    description: 'Any OpenAI-compatible server (Ollama, LM Studio, vLLM, local LLM, or self-hosted proxy).',
    keyPlaceholder: 'Optional for local (or Bearer token)',
    keyHelpUrl: 'https://ollama.com',
    defaultEndpoint: 'http://localhost:11434/v1/chat/completions',
  },
};

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onClearAllData,
}) => {
  // Completely isolated provider state map
  const [providers, setProviders] = useState<AllProvidersMap>(() => {
    const loaded = loadAllProviderSettings();
    // Ensure current config values are merged
    if (config.apiKey) {
      loaded[config.provider] = {
        ...loaded[config.provider],
        apiKey: config.apiKey,
        model: config.model || loaded[config.provider].model,
        customEndpoint: config.customEndpoint || loaded[config.provider].customEndpoint,
        maxTokens: config.maxTokens || loaded[config.provider].maxTokens,
        temperature: config.temperature ?? loaded[config.provider].temperature,
      };
    }
    return loaded;
  });

  const [activeProvider, setActiveProvider] = useState<AIProviderType>(config.provider);
  const [globalSettings, setGlobalSettings] = useState({
    connectionMode: config.connectionMode || 'direct',
    redactPII: Boolean(config.redactPII),
    systemPromptAdditions: config.systemPromptAdditions || '',
  });

  const [showApiKey, setShowApiKey] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(null);

  // Dynamic models state
  const [models, setModels] = useState<ModelOption[]>(() => FALLBACK_MODELS[config.provider] || []);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelSource, setModelSource] = useState<'live' | 'fallback'>('fallback');
  const [modelFetchError, setModelFetchError] = useState<string | null>(null);

  const activeProviderInfo = PROVIDER_INFO[activeProvider];
  const activeSettings = providers[activeProvider] || DEFAULT_PROVIDER_SETTINGS[activeProvider];

  const updateActiveProviderSetting = (field: keyof typeof activeSettings, value: any) => {
    setProviders((prev) => ({
      ...prev,
      [activeProvider]: {
        ...prev[activeProvider],
        [field]: value,
      },
    }));
  };

  const loadModels = useCallback(
    async (provider: AIProviderType, apiKey?: string, endpoint?: string) => {
      setLoadingModels(true);
      setModelFetchError(null);
      try {
        const res = await fetchProviderModels(provider, apiKey, endpoint);
        setModels(res.models);
        setModelSource(res.source);
        if (res.error) {
          setModelFetchError(res.error);
        }

        // If current model is empty or missing, set to first available
        setProviders((prev) => {
          const current = prev[provider];
          if (!current.model || !res.models.some((m) => m.id === current.model)) {
            return {
              ...prev,
              [provider]: {
                ...current,
                model: current.model || (res.models[0] ? res.models[0].id : ''),
              },
            };
          }
          return prev;
        });
      } catch (err: any) {
        setModels(FALLBACK_MODELS[provider] || []);
        setModelSource('fallback');
        setModelFetchError(err?.message || 'Failed to fetch models.');
      } finally {
        setLoadingModels(false);
      }
    },
    []
  );

  // Load/re-sync settings and models on modal open or provider switch
  useEffect(() => {
    if (isOpen) {
      const freshProviders = loadAllProviderSettings();
      setProviders(freshProviders);
      setActiveProvider(config.provider);
      setGlobalSettings({
        connectionMode: config.connectionMode || 'direct',
        redactPII: Boolean(config.redactPII),
        systemPromptAdditions: config.systemPromptAdditions || '',
      });
      setTestResult(null);

      const target = freshProviders[config.provider] || DEFAULT_PROVIDER_SETTINGS[config.provider];
      loadModels(config.provider, target.apiKey, target.customEndpoint);
    }
  }, [isOpen, loadModels]);

  if (!isOpen) return null;

  const handleProviderSelect = (provider: AIProviderType) => {
    setActiveProvider(provider);
    setTestResult(null);

    const target = providers[provider] || DEFAULT_PROVIDER_SETTINGS[provider];
    loadModels(provider, target.apiKey, target.customEndpoint);
  };

  const handleSave = () => {
    saveAllProviderSettings(providers, activeProvider, globalSettings);

    const active = providers[activeProvider] || DEFAULT_PROVIDER_SETTINGS[activeProvider];
    onSaveConfig({
      provider: activeProvider,
      apiKey: active.apiKey || '',
      model: active.model || DEFAULT_PROVIDER_SETTINGS[activeProvider].model,
      customEndpoint: active.customEndpoint,
      maxTokens: active.maxTokens ?? DEFAULT_MAX_TOKENS[activeProvider] ?? 4500,
      temperature: active.temperature ?? 0.2,
      connectionMode: globalSettings.connectionMode,
      redactPII: globalSettings.redactPII,
      systemPromptAdditions: globalSettings.systemPromptAdditions,
    });
    onClose();
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setTestResult(null);
    try {
      const active = providers[activeProvider] || DEFAULT_PROVIDER_SETTINGS[activeProvider];
      const testConfig: AIProviderConfig = {
        provider: activeProvider,
        apiKey: active.apiKey || '',
        model: active.model || DEFAULT_PROVIDER_SETTINGS[activeProvider].model,
        customEndpoint: active.customEndpoint,
        maxTokens: active.maxTokens ?? DEFAULT_MAX_TOKENS[activeProvider] ?? 8192,
        temperature: active.temperature ?? 0.2,
        connectionMode: globalSettings.connectionMode,
        redactPII: globalSettings.redactPII,
        systemPromptAdditions: globalSettings.systemPromptAdditions,
      };

      const res = await testProviderConnection(testConfig);
      setTestResult(res);
      if (res.success) {
        loadModels(activeProvider, active.apiKey, active.customEndpoint);
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err?.message || 'Connection test failed.' });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleClearAllCookies = () => {
    if (
      window.confirm(
        'Clear all stored data (API keys, draft notes, custom instructions, letterhead cache, and cookies)?\n\nThis will completely reset the application to fresh defaults.'
      )
    ) {
      if (onClearAllData) {
        onClearAllData();
      } else {
        clearAllPersistentData();
      }

      const freshBlank: AllProvidersMap = {
        openai: { ...DEFAULT_PROVIDER_SETTINGS.openai },
        anthropic: { ...DEFAULT_PROVIDER_SETTINGS.anthropic },
        gemini: { ...DEFAULT_PROVIDER_SETTINGS.gemini },
        openrouter: { ...DEFAULT_PROVIDER_SETTINGS.openrouter },
        groq: { ...DEFAULT_PROVIDER_SETTINGS.groq },
        custom: { ...DEFAULT_PROVIDER_SETTINGS.custom },
      };
      setProviders(freshBlank);

      const blankConfig: AIProviderConfig = {
        provider: 'openai',
        apiKey: '',
        model: DEFAULT_PROVIDER_SETTINGS.openai.model,
        customEndpoint: DEFAULT_PROVIDER_SETTINGS.openai.customEndpoint,
        maxTokens: DEFAULT_MAX_TOKENS.openai,
        temperature: 0.2,
        connectionMode: 'direct',
        redactPII: false,
        systemPromptAdditions: '',
      };
      setActiveProvider('openai');
      onSaveConfig(blankConfig);

      setTestResult({
        success: true,
        message: 'All persistent cookies, storage, drafts, and API keys have been completely wiped.',
      });
      loadModels('openai', '', '');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-white">AI Provider &amp; API Configuration</h2>
              <p className="text-xs text-slate-400">
                Live model acquisition for Groq, OpenAI, Gemini, Claude, OpenRouter, and Ollama
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Provider Selector Tabs */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Select AI Provider
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(PROVIDER_INFO) as AIProviderType[]).map((p) => {
                const isSelected = activeProvider === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleProviderSelect(p)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left transition ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-sm ring-1 ring-blue-500/50'
                        : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        isSelected ? 'bg-blue-400 ring-2 ring-blue-400/30' : 'bg-slate-600'
                      }`}
                    />
                    <span className="font-medium text-xs truncate">{PROVIDER_INFO[p].name}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-400">{activeProviderInfo.description}</p>
          </div>

          {/* API Key Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {activeProviderInfo.name} API Key
              </label>
              <a
                href={activeProviderInfo.keyHelpUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-400 hover:underline flex items-center gap-1"
              >
                Get {activeProviderInfo.name} Key &rarr;
              </a>
            </div>

            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                name={`ai_key_input_${activeProvider}`}
                id={`ai_key_input_${activeProvider}`}
                autoComplete="new-password"
                data-form-type="other"
                data-lpignore="true"
                data-1p-ignore="true"
                value={activeSettings.apiKey || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  updateActiveProviderSetting('apiKey', val);
                }}
                onBlur={() => {
                  if (activeSettings.apiKey) {
                    loadModels(activeProvider, activeSettings.apiKey, activeSettings.customEndpoint);
                  }
                }}
                placeholder={activeProviderInfo.keyPlaceholder}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 pr-10 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-400 inline" />
              API keys are cached independently per provider in isolated browser storage and cookies.
            </p>
          </div>

          {/* Model Selection with Dynamic Live Models */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <span>Model</span>
                {loadingModels ? (
                  <span className="text-[11px] text-blue-400 font-normal flex items-center gap-1 lowercase">
                    <RefreshCw className="w-3 h-3 animate-spin" /> fetching live models...
                  </span>
                ) : modelSource === 'live' ? (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded font-mono font-medium flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    Live API ({models.length} available)
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-mono">
                    (Standard Models)
                  </span>
                )}
              </label>

              <button
                type="button"
                onClick={() =>
                  loadModels(
                    activeProvider,
                    activeSettings.apiKey,
                    activeSettings.customEndpoint
                  )
                }
                disabled={loadingModels}
                className="text-xs text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1"
                title="Fetch live model list from provider API"
              >
                <RefreshCw className={`w-3 h-3 ${loadingModels ? 'animate-spin' : ''}`} />
                <span>Fetch Live Models</span>
              </button>
            </div>

            <div className="flex gap-2">
              <select
                value={activeSettings.model}
                onChange={(e) => updateActiveProviderSetting('model', e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500 flex-1 font-mono"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name || m.id}
                  </option>
                ))}
                {activeSettings.model &&
                  !models.some((m) => m.id === activeSettings.model) && (
                    <option value={activeSettings.model}>Custom: {activeSettings.model}</option>
                  )}
              </select>

              <input
                type="text"
                placeholder="Or custom model ID..."
                value={activeSettings.model}
                onChange={(e) => updateActiveProviderSetting('model', e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 w-1/3 sm:w-1/2 font-mono"
              />
            </div>
            {modelFetchError && (
              <p className="text-[11px] text-amber-400/90">
                Note: Using standard models ({modelFetchError})
              </p>
            )}
          </div>

          {/* Max Output Tokens & Temperature Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-950/60 border border-slate-800 rounded-lg">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Max Output Tokens
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateActiveProviderSetting(
                      'maxTokens',
                      DEFAULT_MAX_TOKENS[activeProvider] || 8192
                    )
                  }
                  className="text-[11px] text-blue-400 hover:text-blue-300 hover:underline"
                  title="Reset to recommended default for this provider"
                >
                  Reset ({DEFAULT_MAX_TOKENS[activeProvider] || 8192})
                </button>
              </div>
              <input
                type="number"
                min={512}
                max={128000}
                step={512}
                value={
                  activeSettings.maxTokens ?? DEFAULT_MAX_TOKENS[activeProvider] ?? 8192
                }
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  updateActiveProviderSetting('maxTokens', isNaN(val) ? undefined : val);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-400">
                Token ceiling for generated MFR text (supports extensive multi-page memos).
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Temperature
                </label>
                <span className="text-xs font-mono text-slate-300 font-bold">
                  {activeSettings.temperature ?? 0.2}
                </span>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={activeSettings.temperature ?? 0.2}
                  onChange={(e) =>
                    updateActiveProviderSetting('temperature', parseFloat(e.target.value))
                  }
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Low temperature (0.0–0.2) ensures strict formatting precision.
              </p>
            </div>
          </div>

          {/* Connection Mode & Custom Endpoint */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-xs text-slate-200 block">Connection Routing Mode</span>
                <span className="text-xs text-slate-400">Choose how requests reach the AI provider</span>
              </div>
              <div className="flex bg-slate-900 border border-slate-700 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setGlobalSettings((prev) => ({ ...prev, connectionMode: 'direct' }))
                  }
                  className={`px-3 py-1 rounded-md transition font-medium flex items-center gap-1 ${
                    globalSettings.connectionMode === 'direct'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  Direct Browser (Static)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGlobalSettings((prev) => ({ ...prev, connectionMode: 'serverless' }))
                  }
                  className={`px-3 py-1 rounded-md transition font-medium flex items-center gap-1 ${
                    globalSettings.connectionMode === 'serverless'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  Serverless Function
                </button>
              </div>
            </div>

            {(activeProvider === 'custom' || activeSettings.customEndpoint) && (
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <label className="text-xs font-semibold text-slate-400">
                  Custom Endpoint / Base URL
                </label>
                <input
                  type="text"
                  value={activeSettings.customEndpoint || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateActiveProviderSetting('customEndpoint', val);
                  }}
                  onBlur={() => {
                    if (activeSettings.customEndpoint) {
                      loadModels(
                        activeProvider,
                        activeSettings.apiKey,
                        activeSettings.customEndpoint
                      );
                    }
                  }}
                  placeholder={activeProviderInfo.defaultEndpoint}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-blue-500"
                />
                <p className="text-[11px] text-slate-500">
                  e.g., http://localhost:11434/v1/chat/completions for Ollama
                </p>
              </div>
            )}
          </div>

          {/* Privacy & Redaction Option */}
          <div className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="font-semibold text-xs text-slate-200">Redact PII Before Sending</div>
                <div className="text-[11px] text-slate-400">
                  Automatically masks email addresses, phone numbers, and SSNs before sending to AI
                </div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalSettings.redactPII}
                onChange={(e) =>
                  setGlobalSettings((prev) => ({ ...prev, redactPII: e.target.checked }))
                }
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Connection Test Result */}
          {testResult && (
            <div
              className={`p-3 rounded-lg border flex items-start gap-2.5 text-xs ${
                testResult.success
                  ? 'bg-emerald-950/30 border-emerald-800 text-emerald-300'
                  : 'bg-rose-950/30 border-rose-800 text-rose-300'
              }`}
            >
              {testResult.success ? (
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              )}
              <div className="break-all">{testResult.message}</div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testingConnection || (!activeSettings.apiKey && activeProvider !== 'custom')}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 disabled:opacity-50 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingConnection ? 'animate-spin' : ''}`} />
              <span>{testingConnection ? 'Testing Connection...' : 'Test Connection'}</span>
            </button>

            <button
              type="button"
              onClick={handleClearAllCookies}
              title="Clear all stored API keys, provider configurations, and cookies"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 rounded-lg border border-rose-800/60 transition"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Clear All Cookies &amp; Keys</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition shadow-md"
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
