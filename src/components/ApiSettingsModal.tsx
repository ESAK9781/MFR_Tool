import React, { useState } from 'react';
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
} from 'lucide-react';
import { AIProviderConfig, AIProviderType } from '../types/mfr';
import { testProviderConnection } from '../services/ai';
import { getCookie } from '../utils/cookies';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AIProviderConfig;
  onSaveConfig: (newConfig: AIProviderConfig) => void;
}

const PROVIDER_INFO: Record<
  AIProviderType,
  {
    name: string;
    description: string;
    keyPlaceholder: string;
    keyHelpUrl: string;
    defaultModels: string[];
    defaultEndpoint: string;
  }
> = {
  openai: {
    name: 'OpenAI',
    description: 'GPT-4o, GPT-4.5, GPT-4o-mini, o3-mini models via official API.',
    keyPlaceholder: 'sk-proj-... or sk-...',
    keyHelpUrl: 'https://platform.openai.com/api-keys',
    defaultModels: ['gpt-4o', 'gpt-4o-mini', 'o3-mini', 'gpt-4-turbo', 'gpt-4.5-preview'],
    defaultEndpoint: 'https://api.openai.com/v1/chat/completions',
  },
  anthropic: {
    name: 'Anthropic Claude',
    description: 'Claude 3.7 Sonnet, Claude 3.5 Sonnet, Claude 3.5 Haiku.',
    keyPlaceholder: 'sk-ant-api03-...',
    keyHelpUrl: 'https://console.anthropic.com/settings/keys',
    defaultModels: ['claude-3-7-sonnet-20250219', 'claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022'],
    defaultEndpoint: 'https://api.anthropic.com/v1/messages',
  },
  gemini: {
    name: 'Google Gemini',
    description: 'Gemini 2.0 Flash, Gemini 2.0 Pro, Gemini 1.5 Pro via Google AI Studio.',
    keyPlaceholder: 'AIzaSy...',
    keyHelpUrl: 'https://aistudio.google.com/app/apikey',
    defaultModels: ['gemini-2.0-flash', 'gemini-2.0-pro-exp-02-05', 'gemini-1.5-pro', 'gemini-1.5-flash'],
    defaultEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
  },
  openrouter: {
    name: 'OpenRouter',
    description: 'Unified gateway accessing hundreds of models (DeepSeek R1, Llama 3.3, Claude, GPT-4o).',
    keyPlaceholder: 'sk-or-v1-...',
    keyHelpUrl: 'https://openrouter.ai/keys',
    defaultModels: ['openai/gpt-4o', 'anthropic/claude-3.5-sonnet', 'deepseek/deepseek-r1', 'meta-llama/llama-3.3-70b-instruct'],
    defaultEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
  },
  groq: {
    name: 'Groq',
    description: 'Ultra-fast LPU inference hosting Llama 3.3 70B, Mixtral, and Gemma.',
    keyPlaceholder: 'gsk_...',
    keyHelpUrl: 'https://console.groq.com/keys',
    defaultModels: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
    defaultEndpoint: 'https://api.groq.com/openai/v1/chat/completions',
  },
  custom: {
    name: 'Custom / Ollama / Local',
    description: 'Any OpenAI-compatible server (Ollama, LM Studio, vLLM, local LLM, or self-hosted proxy).',
    keyPlaceholder: 'Optional for local (or Bearer token)',
    keyHelpUrl: 'https://ollama.com',
    defaultModels: ['llama3.2', 'llama3.3', 'mistral', 'qwen2.5', 'custom-model'],
    defaultEndpoint: 'http://localhost:11434/v1/chat/completions',
  },
};

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
}) => {
  const [form, setForm] = useState<AIProviderConfig>({ ...config });
  const [showApiKey, setShowApiKey] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(null);

  if (!isOpen) return null;

  const currentProviderInfo = PROVIDER_INFO[form.provider];

  const handleProviderSelect = (provider: AIProviderType) => {
    const info = PROVIDER_INFO[provider];
    const cachedKey =
      getCookie(`mfr_ai_apikey_v3_${provider}`) ||
      (provider === config.provider ? config.apiKey : '') ||
      '';

    setForm((prev) => ({
      ...prev,
      provider,
      apiKey: cachedKey,
      model: info.defaultModels[0],
      customEndpoint: provider === 'custom' ? info.defaultEndpoint : '',
    }));
    setTestResult(null);
  };

  const handleSave = () => {
    onSaveConfig(form);
    onClose();
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setTestResult(null);
    try {
      const res = await testProviderConnection(form);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, message: err?.message || 'Connection test failed.' });
    } finally {
      setTestingConnection(false);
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
                Choose your AI provider, enter your key, or use local Ollama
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
                const isSelected = form.provider === p;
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
            <p className="mt-2 text-xs text-slate-400">{currentProviderInfo.description}</p>
          </div>

          {/* API Key Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {currentProviderInfo.name} API Key
              </label>
              <a
                href={currentProviderInfo.keyHelpUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-400 hover:underline flex items-center gap-1"
              >
                Get {currentProviderInfo.name} Key &rarr;
              </a>
            </div>

            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                placeholder={currentProviderInfo.keyPlaceholder}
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
              Your API key is cached in browser cookies &amp; local storage and is never sent to external servers.
            </p>
          </div>

          {/* Model Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Model
            </label>
            <div className="flex gap-2">
              <select
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500 flex-1 font-mono"
              >
                {currentProviderInfo.defaultModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Or custom model name..."
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 w-1/2 font-mono"
              />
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
                  onClick={() => setForm({ ...form, connectionMode: 'direct' })}
                  className={`px-3 py-1 rounded-md transition font-medium flex items-center gap-1 ${
                    form.connectionMode === 'direct'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  Direct Browser (Static)
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, connectionMode: 'serverless' })}
                  className={`px-3 py-1 rounded-md transition font-medium flex items-center gap-1 ${
                    form.connectionMode === 'serverless'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  Serverless Function
                </button>
              </div>
            </div>

            {(form.provider === 'custom' || form.customEndpoint) && (
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <label className="text-xs font-semibold text-slate-400">
                  Custom Endpoint / Base URL
                </label>
                <input
                  type="text"
                  value={form.customEndpoint || ''}
                  onChange={(e) => setForm({ ...form, customEndpoint: e.target.value })}
                  placeholder={currentProviderInfo.defaultEndpoint}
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
                checked={form.redactPII}
                onChange={(e) => setForm({ ...form, redactPII: e.target.checked })}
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
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testingConnection || (!form.apiKey && form.provider !== 'custom')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 disabled:opacity-50 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingConnection ? 'animate-spin' : ''}`} />
            <span>{testingConnection ? 'Testing Connection...' : 'Test Connection'}</span>
          </button>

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
