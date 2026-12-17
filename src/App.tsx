import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { NewVersionBanner } from './components/NewVersionBanner';
import { EditorPanel, EditorTab } from './components/EditorPanel';
import { DocumentPreview } from './components/DocumentPreview';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { ExportModal } from './components/ExportModal';
import { AboutModal } from './components/AboutModal';
import {
  MFRDocument,
  AIProviderConfig,
  GenerationRequest,
} from './types/mfr';
import {
  loadAIConfig,
  saveAIConfig,
  loadSavedDocument,
  saveCurrentDocument,
  loadRoughDraft,
  saveRoughDraft,
  loadCustomInstructions,
  saveCustomInstructions,
  getDefaultDocument,
  getCleanBlankDocument,
  DEFAULT_AI_CONFIG,
  clearAllPersistentData,
} from './utils/storage';
import { generateMFRFromDraft } from './services/ai';
import { copyDocumentToClipboard } from './services/export/clipboardExport';
import { importProjectFromJson } from './services/export/jsonExport';
import { printDocument } from './services/export/pdfExport';
import { AlertCircle, CheckCircle2, Sparkles, X } from 'lucide-react';

export function App() {
  // State
  const [doc, setDoc] = useState<MFRDocument>(() => loadSavedDocument());
  const [roughDraft, setRoughDraft] = useState<string>(() => loadRoughDraft());
  const [customInstructions, setCustomInstructions] = useState<string>(() =>
    loadCustomInstructions()
  );
  const [aiConfig, setAiConfig] = useState<AIProviderConfig>(() => loadAIConfig());
  const [activeTab, setActiveTab] = useState<EditorTab>('draft');

  // Modals & Statuses
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [aboutSection, setAboutSection] = useState<string>('overview');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenAbout = (section: string = 'overview') => {
    setAboutSection(section);
    setIsAboutOpen(true);
  };

  // Auto-save to localStorage & cookies
  useEffect(() => {
    saveCurrentDocument(doc);
  }, [doc]);

  useEffect(() => {
    saveRoughDraft(roughDraft);
  }, [roughDraft]);

  useEffect(() => {
    saveCustomInstructions(customInstructions);
  }, [customInstructions]);

  const showToast = (type: 'success' | 'error' | 'info', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage((cur) => (cur?.text === text ? null : cur));
    }, 4000);
  };

  const handleClearAllData = () => {
    clearAllPersistentData();
    const blankDoc = getCleanBlankDocument();
    setDoc(blankDoc);
    setRoughDraft('');
    setCustomInstructions('');
    const blankAi = { ...DEFAULT_AI_CONFIG };
    setAiConfig(blankAi);
    showToast('info', 'All persistent cookies, storage, drafts, letterhead, seals, and API keys have been wiped.');
  };

  // Generate MFR with AI
  const handleGenerate = async () => {
    if (!aiConfig.apiKey && aiConfig.provider !== 'custom') {
      setIsSettingsOpen(true);
      showToast('info', 'Please enter your API Key to enable AI generation.');
      return;
    }

    if (!roughDraft.trim()) {
      showToast('error', 'Please enter rough notes or draft bullets first.');
      return;
    }

    setIsGenerating(true);
    try {
      const req: GenerationRequest = {
        roughDraft,
        customInstructions,
        currentDoc: doc,
      };

      const result = await generateMFRFromDraft(req, aiConfig);

      setDoc((prev) => ({
        ...prev,
        // ONLY update body paragraphs and subject
        // Letterhead, seals, date, fromOffice, references, and signers remain strictly untouched
        subject: result.subject || prev.subject,
        paragraphs: result.paragraphs,
      }));

      setActiveTab('paragraphs');
      showToast(
        'success',
        `Generated Tongue & Quill MFR (${result.paragraphs.length} paragraphs)!`
      );
    } catch (err: any) {
      console.error('Generation failed:', err);
      showToast('error', err?.message || 'Failed to generate MFR. Please check your API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await copyDocumentToClipboard(doc);
      setCopySuccess(true);
      showToast('success', 'Copied formatted MFR text to clipboard.');
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      showToast('error', 'Failed to copy to clipboard.');
    }
  };

  const handleNewDocument = () => {
    if (
      window.confirm(
        'Start a new blank MFR document? Any unsaved changes on the current canvas will be cleared.'
      )
    ) {
      const blank = getCleanBlankDocument();
      setDoc(blank);
      setRoughDraft('');
      setCustomInstructions('');
      setActiveTab('draft');
      showToast('info', 'Reset to clean blank MFR canvas.');
    }
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importProjectFromJson(file);
      setDoc(imported.document);
      if (imported.roughDraft) {
        setRoughDraft(imported.roughDraft);
      }
      showToast('success', 'Project imported successfully.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to import project file.');
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Hidden file input for project import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.mfr.json"
        onChange={handleFileImport}
        className="hidden"
      />

      {/* Moved-to-new-version notice */}
      <NewVersionBanner />

      {/* Header */}
      <Header
        aiConfig={aiConfig}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenAbout={handleOpenAbout}
        onNewDocument={handleNewDocument}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-fadeIn">
          <div
            className={`px-4 py-2.5 rounded-xl shadow-2xl border flex items-center gap-2.5 text-xs font-medium ${
              toastMessage.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-700 text-emerald-200'
                : toastMessage.type === 'error'
                ? 'bg-rose-950/90 border-rose-700 text-rose-200'
                : 'bg-blue-950/90 border-blue-700 text-blue-200'
            }`}
          >
            {toastMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            {toastMessage.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400" />}
            {toastMessage.type === 'info' && <Sparkles className="w-4 h-4 text-blue-400" />}
            <span>{toastMessage.text}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="ml-2 p-0.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Split Layout: Left Editor, Right Live Preview */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[460px_1fr] xl:grid-cols-[500px_1fr] overflow-hidden">
        {/* Left Side: Editor Panel */}
        <section className="h-[calc(100vh-53px)] overflow-hidden no-print">
          <EditorPanel
            document={doc}
            onChangeDocument={setDoc}
            roughDraft={roughDraft}
            onChangeRoughDraft={setRoughDraft}
            customInstructions={customInstructions}
            onChangeCustomInstructions={setCustomInstructions}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            aiConfig={aiConfig}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenAbout={handleOpenAbout}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        </section>

        {/* Right Side: Live Document Sheet Preview with Direct Editing */}
        <section className="h-[calc(100vh-53px)] overflow-hidden border-t lg:border-t-0 border-slate-800">
          <DocumentPreview
            document={doc}
            onChangeDocument={setDoc}
            onPrint={printDocument}
            onOpenExport={() => setIsExportOpen(true)}
            onCopy={handleCopy}
            copySuccess={copySuccess}
          />
        </section>
      </main>

      {/* Modals */}
      <ApiSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={aiConfig}
        onSaveConfig={(newCfg) => {
          setAiConfig(newCfg);
          saveAIConfig(newCfg);
          showToast('success', `Saved AI configuration for ${newCfg.provider.toUpperCase()}!`);
        }}
        onClearAllData={handleClearAllData}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        document={doc}
        roughDraft={roughDraft}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        initialSection={aboutSection}
      />
    </div>
  );
}

export default App;
