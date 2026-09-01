import React, { useState } from 'react';
import {
  Sparkles,
  Building2,
  ListOrdered,
  PenTool,
} from 'lucide-react';
import { MFRDocument, AIProviderConfig } from '../types/mfr';
import { DraftEditor } from './DraftEditor';
import { LetterheadEditor } from './LetterheadEditor';
import { ParagraphsEditor } from './ParagraphsEditor';
import { SignersEditor } from './SignersEditor';

export type EditorTab = 'draft' | 'letterhead' | 'paragraphs' | 'signers';

interface EditorPanelProps {
  document: MFRDocument;
  onChangeDocument: (doc: MFRDocument) => void;
  roughDraft: string;
  onChangeRoughDraft: (val: string) => void;
  customInstructions: string;
  onChangeCustomInstructions: (val: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  aiConfig: AIProviderConfig;
  onOpenSettings: () => void;
  onOpenAbout: (sectionId?: string) => void;
  activeTab: EditorTab;
  setActiveTab: (tab: EditorTab) => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
  document,
  onChangeDocument,
  roughDraft,
  onChangeRoughDraft,
  customInstructions,
  onChangeCustomInstructions,
  onGenerate,
  isGenerating,
  aiConfig,
  onOpenSettings,
  onOpenAbout,
  activeTab,
  setActiveTab,
}) => {
  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800">
      {/* Navigation Tabs */}
      <div className="flex items-center border-b border-slate-800 bg-slate-950/70 px-2 py-1.5 gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('draft')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
            activeTab === 'draft'
              ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>AI Draft &amp; Notes</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('letterhead')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
            activeTab === 'letterhead'
              ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-slate-400" />
          <span>Letterhead &amp; Seals</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('paragraphs')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
            activeTab === 'paragraphs'
              ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <ListOrdered className="w-3.5 h-3.5 text-slate-400" />
          <span>Paragraphs ({document.paragraphs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('signers')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
            activeTab === 'signers'
              ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <PenTool className="w-3.5 h-3.5 text-slate-400" />
          <span>Signers ({document.signers.length})</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-4 md:p-5">
        {activeTab === 'draft' && (
          <DraftEditor
            roughDraft={roughDraft}
            onChangeRoughDraft={onChangeRoughDraft}
            customInstructions={customInstructions}
            onChangeCustomInstructions={onChangeCustomInstructions}
            onGenerate={onGenerate}
            isGenerating={isGenerating}
            aiConfig={aiConfig}
            onOpenSettings={onOpenSettings}
            onOpenAbout={() => onOpenAbout('ai-drafting')}
          />
        )}

        {activeTab === 'letterhead' && (
          <LetterheadEditor
            document={document}
            onChange={onChangeDocument}
            onOpenAbout={onOpenAbout}
          />
        )}

        {activeTab === 'paragraphs' && (
          <ParagraphsEditor
            paragraphs={document.paragraphs}
            onChangeParagraphs={(paragraphs) =>
              onChangeDocument({ ...document, paragraphs })
            }
            onOpenAbout={() => onOpenAbout('paragraphs')}
          />
        )}

        {activeTab === 'signers' && (
          <SignersEditor
            signers={document.signers}
            onChangeSigners={(signers) =>
              onChangeDocument({ ...document, signers })
            }
            onOpenAbout={() => onOpenAbout('signatures')}
          />
        )}
      </div>
    </div>
  );
};
