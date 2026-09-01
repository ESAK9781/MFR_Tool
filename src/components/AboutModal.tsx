import React from 'react';
import {
  X,
  BookOpen,
  ShieldCheck,
  Cpu,
  FileCheck,
  Key,
  ExternalLink,
  Layers,
  Sparkles,
} from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-white">About USAF MFR Generator</h2>
              <p className="text-xs text-slate-400">
                AFH 33-337 The Tongue and Quill Standard &middot; AI Correspondence Tool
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

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-300 leading-relaxed">
          {/* Section 1: Overview */}
          <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <h3 className="font-bold text-sm text-blue-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-400" />
              Overview &amp; Purpose
            </h3>
            <p>
              This application transforms rough notes, bullets, and operational policies into official
              Department of the Air Force Memorandums For Record (MFRs) conforming strictly to
              <strong> AFH 33-337 (The Tongue and Quill)</strong> formatting and typography rules.
            </p>
          </div>

          {/* Section 2: AFH 33-337 Military Formatting Rules */}
          <div className="space-y-2.5 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <h3 className="font-bold text-sm text-blue-300 flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              AFH 33-337 Correspondence Standards
            </h3>
            <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
              <li>
                <strong>Margins &amp; Dimensions:</strong> Standard US Letter (8.5" &times; 11") with 1-inch left/right margins and 0.8-inch top/bottom margins.
              </li>
              <li>
                <strong>Typography:</strong> Helvetica-Bold for centered department letterhead headers in USAF blue (<code className="bg-slate-800 px-1 py-0.5 rounded text-blue-300 font-mono">#2b5490</code>); Times New Roman 11pt/12pt with 14.5pt leading for body paragraphs.
              </li>
              <li>
                <strong>Paragraph Numbering:</strong> Numbered sequentially (<code className="bg-slate-800 px-1 py-0.5 rounded font-mono">1.</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">2.</code>). Paragraph 1 is always <code className="bg-slate-800 px-1 py-0.5 rounded font-mono font-bold">PURPOSE:</code>. Subsequent paragraphs use uppercase bold topic lead-ins (e.g. <code className="bg-slate-800 px-1 py-0.5 rounded font-mono font-bold">PROCEDURES:</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono font-bold">RESPONSIBILITIES:</code>).
              </li>
              <li>
                <strong>Subparagraph Indentation:</strong> Indented 24pt (0.33 in) with lowercase letters (<code className="bg-slate-800 px-1 py-0.5 rounded font-mono">a.</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">b.</code>) and bold topic titles.
              </li>
              <li>
                <strong>DoD CAC &amp; Wet Signature Blocks:</strong> Standard digital CAC timestamp box with vertical left border or wet signature lines. Single/Senior signatures are placed 4.5 inches from the left edge (Right); Dual signatures place Junior Ranking / Originator officials at the left margin (Left).
              </li>
            </ul>
          </div>

          {/* Section 3: Acronym Guard & Sanitization */}
          <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <h3 className="font-bold text-sm text-blue-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Acronym Guard &amp; Privacy
            </h3>
            <p>
              <strong>Strict Acronym Preservation:</strong> The AI is explicitly instructed never to expand, guess, or invent acronym definitions. Acronyms like <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">C1C</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">C4C</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">AFCWI</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">UFAC</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">Sq/CC</code>, <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">MPF</code>, and <code className="bg-slate-800 px-1 py-0.5 rounded font-mono">NMF</code> remain unaltered.
            </p>
            <p className="mt-1">
              <strong>Local Privacy:</strong> API keys are kept in your browser's local storage and are never logged to external servers. Optional PII redaction strips emails, phone numbers, and SSNs before sending data to AI providers.
            </p>
          </div>

          {/* Section 4: Multi-Model AI & Direct Sheet Editing */}
          <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <h3 className="font-bold text-sm text-blue-300 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-amber-400" />
              Direct Sheet Editing &amp; AI Providers
            </h3>
            <p>
              You can click directly on any text in the live preview sheet to edit it in place. Changes synchronize immediately with the structured editor and export engines.
            </p>
            <p className="mt-1">
              Connect to <strong>OpenAI</strong>, <strong>Anthropic Claude</strong>, <strong>Google Gemini</strong>, <strong>OpenRouter</strong>, <strong>Groq</strong>, or <strong>Local Ollama</strong> directly from the Settings menu.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-mono">
            AFH 33-337 Compliance Engine v2.0
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
