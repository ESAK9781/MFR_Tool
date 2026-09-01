import React from 'react';
import {
  FileText,
  Settings,
  Download,
  PlusCircle,
  Key,
  BookOpen,
} from 'lucide-react';
import { AIProviderConfig } from '../types/mfr';

interface HeaderProps {
  aiConfig: AIProviderConfig;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onOpenAbout: (section?: string) => void;
  onNewDocument: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  aiConfig,
  onOpenSettings,
  onOpenExport,
  onOpenAbout,
  onNewDocument,
}) => {
  const hasApiKey = Boolean(aiConfig.apiKey || aiConfig.provider === 'custom');

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-[1700px] mx-auto px-4 py-2 flex items-center justify-between">
        {/* Brand & Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center shadow-inner border border-blue-500/30">
            <FileText className="w-4 h-4 text-blue-200" />
          </div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-base tracking-tight text-white flex items-center gap-2">
              USAF MFR Generator
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                AFH 33-337
              </span>
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* New Document Button */}
          <button
            onClick={onNewDocument}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md border border-slate-700 transition"
            title="Start blank document"
          >
            <PlusCircle className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">New Memo</span>
          </button>

          {/* Export Button */}
          <button
            onClick={onOpenExport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-md transition shadow-sm"
            title="Export PDF, Print, or Copy"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          {/* API / Provider Settings */}
          <button
            onClick={onOpenSettings}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition ${
              hasApiKey
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
            }`}
            title="AI Model & Key Settings"
          >
            <Key className={`w-3.5 h-3.5 ${hasApiKey ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span className="hidden md:inline capitalize">{aiConfig.provider}</span>
            <Settings className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* About & Guide Button */}
          <button
            onClick={() => onOpenAbout('overview')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-md border border-slate-700 transition"
            title="About & AFH 33-337 Guidelines"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden md:inline">About &amp; Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
};
