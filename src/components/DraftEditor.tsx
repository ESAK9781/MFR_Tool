import React, { useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  AlertTriangle,
  FileText,
  Upload,
  Layers,
  Shield,
  HelpCircle,
} from 'lucide-react';
import { AIProviderConfig } from '../types/mfr';

interface DraftEditorProps {
  roughDraft: string;
  onChangeRoughDraft: (val: string) => void;
  customInstructions: string;
  onChangeCustomInstructions: (val: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  aiConfig: AIProviderConfig;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
}

export const DraftEditor: React.FC<DraftEditorProps> = ({
  roughDraft,
  onChangeRoughDraft,
  customInstructions,
  onChangeCustomInstructions,
  onGenerate,
  isGenerating,
  aiConfig,
  onOpenSettings,
  onOpenAbout,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasApiKey = Boolean(aiConfig.apiKey || aiConfig.provider === 'custom');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (text) {
        onChangeRoughDraft(text);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      {/* Main Rough Draft Input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-blue-400" />
            <span>Rough Notes / Draft Input</span>
            <button
              type="button"
              onClick={onOpenAbout}
              className="p-0.5 text-slate-400 hover:text-blue-300 rounded transition"
              title="View AFH 33-337 drafting guide"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-2.5">
            <label className="cursor-pointer text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 transition">
              <Upload className="w-3 h-3" />
              <span>Upload text</span>
              <input
                type="file"
                accept=".txt,.md,.text"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <span className="text-[11px] text-slate-500 font-mono">
              {roughDraft.length} chars
            </span>
          </div>
        </div>

        <textarea
          value={roughDraft}
          onChange={(e) => onChangeRoughDraft(e.target.value)}
          placeholder="Paste rough notes, policy bullets, timeline events, or unorganized draft here..."
          rows={14}
          className="w-full bg-slate-950 border border-slate-700/80 rounded-xl p-3.5 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition resize-y font-mono leading-relaxed"
        />
      </div>

      {/* Optional Directives Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition"
        >
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          <span>{showAdvanced ? 'Hide Custom Directives' : '+ Add Custom Instructions & Focus'}</span>
        </button>

        {showAdvanced && (
          <div className="mt-2 space-y-1.5 bg-slate-950/60 border border-slate-800 p-3 rounded-xl animate-fadeIn">
            <label className="text-[11px] font-semibold text-slate-400 block">
              Special AI Directives (Optional)
            </label>
            <input
              type="text"
              value={customInstructions}
              onChange={(e) => onChangeCustomInstructions(e.target.value)}
              placeholder="e.g. 'Emphasize safety protocols and underline 1100 deadline'"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {/* Action Button & Model Selector Bar */}
      <div className="pt-1">
        {!hasApiKey ? (
          <div className="p-3.5 bg-amber-950/20 border border-amber-500/30 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Configure an API key to enable AI structuring.</span>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shrink-0 transition"
            >
              Set API Key
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating || !roughDraft.trim()}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 transition active:scale-[0.99]"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Transforming with {aiConfig.provider.toUpperCase()}...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-blue-200" />
                <span>Transform Draft to Tongue &amp; Quill MFR</span>
              </>
            )}
          </button>
        )}

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
            <strong className="text-slate-300 uppercase">{aiConfig.provider}</strong> ({aiConfig.model})
            {aiConfig.redactPII && (
              <span className="text-emerald-400 flex items-center gap-0.5 ml-1">
                &middot; <Shield className="w-2.5 h-2.5 inline" /> PII Redact
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="text-blue-400 hover:underline"
          >
            Change Model →
          </button>
        </div>
      </div>
    </div>
  );
};
