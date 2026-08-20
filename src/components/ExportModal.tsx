import React, { useState } from 'react';
import {
  X,
  FileText,
  Download,
  Printer,
  Copy,
  Code,
  FileCheck,
  CheckCircle,
  AlertCircle,
  FileCode,
} from 'lucide-react';
import { MFRDocument } from '../types/mfr';
import { exportToDocx } from '../services/export/docxExport';
import { downloadPdfFromElement, printDocument } from '../services/export/pdfExport';
import { exportProjectToJson } from '../services/export/jsonExport';
import { copyDocumentToClipboard } from '../services/export/clipboardExport';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: MFRDocument;
  roughDraft: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  document: doc,
  roughDraft,
}) => {
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handlePdfExport = async () => {
    setIsExportingPdf(true);
    setErrorMsg('');
    try {
      const filename = (doc.subject || 'USAF_MFR_Document').replace(/[^a-zA-Z0-9_-]/g, '_');
      await downloadPdfFromElement('mfr-document-sheet', `${filename}.pdf`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to export PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDocxExport = async () => {
    setIsExportingDocx(true);
    setErrorMsg('');
    try {
      await exportToDocx(doc);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to export Word document.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleJsonExport = () => {
    exportProjectToJson(doc, roughDraft);
  };

  const handleCopyText = async () => {
    try {
      await copyDocumentToClipboard(doc);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err: any) {
      setErrorMsg('Failed to copy to clipboard.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-white">Export Memorandum</h2>
              <p className="text-xs text-slate-400">
                Choose format for military correspondence or archival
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

        {/* Export Options Grid */}
        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-950/30 border border-rose-800 text-rose-300 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* PDF Export */}
            <button
              type="button"
              onClick={handlePdfExport}
              disabled={isExportingPdf}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/60 hover:bg-slate-900/80 text-left transition group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 font-mono">
                    .PDF
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-blue-300">
                  PDF Document
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  High-res letterhead memo with digital CAC signature boxes
                </p>
              </div>
              <div className="mt-3 text-xs font-semibold text-blue-400 flex items-center gap-1">
                <span>{isExportingPdf ? 'Rendering PDF...' : 'Download PDF &rarr;'}</span>
              </div>
            </button>

            {/* Word DOCX Export */}
            <button
              type="button"
              onClick={handleDocxExport}
              disabled={isExportingDocx}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/60 hover:bg-slate-900/80 text-left transition group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <FileCode className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 font-mono">
                    .DOCX
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-blue-300">
                  Microsoft Word
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Fully editable AFH 33-337 Word document with styles
                </p>
              </div>
              <div className="mt-3 text-xs font-semibold text-blue-400 flex items-center gap-1">
                <span>{isExportingDocx ? 'Building Word Doc...' : 'Download .docx &rarr;'}</span>
              </div>
            </button>

            {/* Direct Print */}
            <button
              type="button"
              onClick={() => {
                onClose();
                printDocument();
              }}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/60 hover:bg-slate-900/80 text-left transition group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-slate-700/30 text-slate-300 border border-slate-700">
                    <Printer className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 font-mono">
                    PRINT
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-blue-300">
                  Print / Save to PDF
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Native browser print dialog with vector print styling
                </p>
              </div>
              <div className="mt-3 text-xs font-semibold text-blue-400 flex items-center gap-1">
                <span>Open Print Dialog &rarr;</span>
              </div>
            </button>

            {/* Copy Plaintext */}
            <button
              type="button"
              onClick={handleCopyText}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/60 hover:bg-slate-900/80 text-left transition group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Copy className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 font-mono">
                    CLIPBOARD
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-blue-300">
                  Copy Formatted Text
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  For pasting into MS Outlook emails, Teams, or Notes
                </p>
              </div>
              <div className="mt-3 text-xs font-semibold text-indigo-400 flex items-center gap-1">
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Plaintext &rarr;'}</span>
              </div>
            </button>
          </div>

          {/* Backup / Save Project State */}
          <div className="pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={handleJsonExport}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-950/60 text-slate-300 hover:text-white text-xs flex items-center justify-center gap-2 transition"
            >
              <Code className="w-3.5 h-3.5 text-slate-400" />
              <span>Download Project JSON Backup (.mfr.json)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
