import React, { useEffect, useRef } from 'react';
import {
  X,
  BookOpen,
  Building2,
  FileText,
  ListOrdered,
  PenTool,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSection?: string;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  initialSection = 'overview',
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [activeNav, setActiveNav] = React.useState<string>(initialSection);

  useEffect(() => {
    if (!isOpen) return;
    const targetSection = initialSection || 'overview';
    setActiveNav(targetSection);

    setTimeout(() => {
      const el = document.getElementById(`about-${targetSection}`);
      if (el && contentRef.current) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }, [isOpen, initialSection]);

  if (!isOpen) return null;

  const scrollToSection = (sectionId: string) => {
    setActiveNav(sectionId);
    const el = document.getElementById(`about-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'letterhead', label: 'Letterhead & Seals', icon: Building2 },
    { id: 'header-memo', label: 'Header & Details', icon: FileText },
    { id: 'paragraphs', label: 'Paragraphs & Rules', icon: ListOrdered },
    { id: 'signatures', label: 'Signatures & Standards', icon: PenTool },
    { id: 'ai-drafting', label: 'AI & Privacy', icon: Sparkles },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Top Header Bar */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-600/30 to-indigo-700/30 text-blue-400 border border-blue-500/40 shadow-inner">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-white tracking-tight flex items-center gap-2.5">
                USAF MFR Guide &amp; Standards
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                  AFH 33-337
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Official Department of the Air Force Tongue and Quill Memorandum Reference
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition border border-transparent hover:border-slate-700"
            title="Close Guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Spacious Section Navigation Bar */}
        <div className="px-6 py-3 border-b border-slate-800 bg-slate-950/80 overflow-x-auto scrollbar-none flex items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-600/30 text-blue-200 border border-blue-500/60 shadow-md shadow-blue-950/50 scale-[1.02]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div
          ref={contentRef}
          className="p-6 sm:p-8 overflow-y-auto space-y-6 text-sm text-slate-300 leading-relaxed scroll-smooth"
        >
          {/* Section 1: Overview */}
          <div
            id="about-overview"
            className="space-y-4 bg-slate-950/70 p-6 rounded-2xl border border-slate-800"
          >
            <div className="flex items-center gap-2.5 text-blue-400 font-bold text-base">
              <BookOpen className="w-5 h-5" />
              <h3>1. Overview &amp; Formatting Fundamentals</h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              The <strong>Memorandum for Record (MFR)</strong> is the standard Department of the Air
              Force document used to record official information, establish operational policies, or
              document events per <strong>AFH 33-337 (The Tongue and Quill, Chapter 14)</strong>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Standard Geometry
                </div>
                <ul className="space-y-1 list-disc pl-4 text-xs text-slate-400">
                  <li>Page Size: US Letter (8.5&quot; &times; 11&quot;)</li>
                  <li>Left &amp; Right Margins: 1.0 inch</li>
                  <li>Top &amp; Bottom Margins: ~0.8 to 1.0 inch</li>
                </ul>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Typography &amp; Fonts
                </div>
                <ul className="space-y-1 list-disc pl-4 text-xs text-slate-400">
                  <li>Header: Helvetica/Arial Bold in USAF Blue</li>
                  <li>Body Text: Times New Roman 11pt/12pt</li>
                  <li>Line Spacing: Single space with 1 blank line between paragraphs</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Section 2: Letterhead & Seals */}
          <div
            id="about-letterhead"
            className="space-y-4 bg-slate-950/70 p-6 rounded-2xl border border-slate-800"
          >
            <div className="flex items-center gap-2.5 text-blue-400 font-bold text-base">
              <Building2 className="w-5 h-5" />
              <h3>2. Department &amp; Unit Letterhead Standards</h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              The letterhead establishes the official identity of the issuing military authority.
            </p>
            <div className="space-y-3">
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Letterhead Text Lines
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  • <strong>Organization Line:</strong> Typically centered, bold uppercase, e.g.{' '}
                  <code className="text-blue-300 font-mono">DEPARTMENT OF THE AIR FORCE</code>.
                  <br />
                  • <strong>Unit Line 1:</strong> Unit name, e.g.{' '}
                  <code className="text-blue-300 font-mono">CADET SQUADRON 07, USAF ACADEMY</code>.
                  <br />
                  • <strong>Unit Line 2:</strong> Base/Installation and location, e.g.{' '}
                  <code className="text-blue-300 font-mono">USAF ACADEMY, CO 80840</code>.
                </p>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Emblems &amp; Seals
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  • <strong>Left Seal:</strong> Department of the Air Force or Higher Headquarters crest.
                  <br />
                  • <strong>Right Seal:</strong> Wing, Group, Delta, or Squadron patch emblem.
                  <br />
                  • You can choose from presets or upload high-resolution transparent PNG crests.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Header & Details */}
          <div
            id="about-header-memo"
            className="space-y-4 bg-slate-950/70 p-6 rounded-2xl border border-slate-800"
          >
            <div className="flex items-center gap-2.5 text-blue-400 font-bold text-base">
              <FileText className="w-5 h-5" />
              <h3>3. Memorandum Details, Subject &amp; References</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Date &amp; Header Formatting
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  • <strong>Document Date:</strong> Standard military date format:{' '}
                  <code className="text-emerald-300 font-mono">DD Month YYYY</code> (e.g.{' '}
                  <code className="text-emerald-300 font-mono">1 September 2026</code>).
                  <br />
                  • <strong>Memo Header:</strong> Usually{' '}
                  <code className="text-white font-mono">MEMORANDUM FOR RECORD</code>, or directed to a specific group, e.g.{' '}
                  <code className="text-white font-mono">MEMORANDUM FOR ALL CADET SQUADRON 07 PERSONNEL</code>.
                  <br />
                  • <strong>FROM (Office Symbol):</strong> Standard organizational office symbol (e.g.{' '}
                  <code className="text-white font-mono">HQ USAFA/CW</code> or{' '}
                  <code className="text-white font-mono">CS-07/CC</code>).
                </p>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Subject &amp; Governing References
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  • <strong>SUBJECT:</strong> Concise, uppercase description of the memorandum topic.
                  <br />
                  • <strong>References:</strong> Listed in order of authority (e.g.{' '}
                  <code className="text-blue-300 font-mono">AFH 33-337</code>,{' '}
                  <code className="text-blue-300 font-mono">DAFI 33-360</code>).
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Paragraphs & Rules */}
          <div
            id="about-paragraphs"
            className="space-y-4 bg-slate-950/70 p-6 rounded-2xl border border-slate-800"
          >
            <div className="flex items-center gap-2.5 text-blue-400 font-bold text-base">
              <ListOrdered className="w-5 h-5" />
              <h3>4. Paragraph Structure &amp; Tongue and Quill Rules</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Numbering Hierarchy
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  • <strong>Primary Paragraphs:</strong> Numbered sequentially:{' '}
                  <code className="text-white font-mono font-bold">1.</code>,{' '}
                  <code className="text-white font-mono font-bold">2.</code>,{' '}
                  <code className="text-white font-mono font-bold">3.</code>
                  <br />
                  • <strong>Primary Subparagraphs:</strong> Indented with lowercase letters:{' '}
                  <code className="text-white font-mono font-bold">a.</code>,{' '}
                  <code className="text-white font-mono font-bold">b.</code>,{' '}
                  <code className="text-white font-mono font-bold">c.</code>
                  <br />
                  • <strong>Secondary Subparagraphs:</strong> Parenthesized numbers:{' '}
                  <code className="text-white font-mono font-bold">(1)</code>,{' '}
                  <code className="text-white font-mono font-bold">(2)</code>
                </p>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Bold Topic Lead-Ins
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  • <strong>Paragraph 1:</strong> Always begins with{' '}
                  <code className="text-emerald-300 font-mono font-bold">PURPOSE:</code>.
                  <br />
                  • <strong>Subsequent Paragraphs:</strong> Use uppercase bold topic lead-ins (e.g.{' '}
                  <code className="text-blue-300 font-mono font-bold">BACKGROUND:</code>,{' '}
                  <code className="text-blue-300 font-mono font-bold">PROCEDURES:</code>,{' '}
                  <code className="text-blue-300 font-mono font-bold">RESPONSIBILITIES:</code>).
                </p>
              </div>

              <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-xl text-amber-200">
                <div className="font-semibold text-xs text-amber-300 mb-1">
                  AFH 33-337 Rule of Subdivision
                </div>
                <p className="text-xs text-amber-300/90">
                  Per AFH 33-337, you cannot divide a paragraph into only one subparagraph. If you
                  have an <code className="font-mono font-bold text-white">a.</code>, you must also
                  have a <code className="font-mono font-bold text-white">b.</code>.
                </p>
              </div>
            </div>
          </div>

          {/* Section 5: Signatures & Standards */}
          <div
            id="about-signatures"
            className="space-y-4 bg-slate-950/70 p-6 rounded-2xl border border-slate-800"
          >
            <div className="flex items-center gap-2.5 text-blue-400 font-bold text-base">
              <PenTool className="w-5 h-5" />
              <h3>5. Authorized Signatures &amp; Placement Standards</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Placement Rules (Tongue and Quill)
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  • <strong>Senior / Single Official:</strong> Positioned exactly{' '}
                  <strong className="text-white">4.5 inches from the left edge</strong> of the page
                  (Right side).
                  <br />
                  • <strong>Dual Signatures:</strong> Junior ranking official /{' '}
                  <strong className="text-white">Originator</strong> is positioned at the{' '}
                  <strong className="text-white">Left margin</strong>; Senior / Approving official is
                  positioned at the <strong className="text-white">4.5-inch mark</strong> (Right).
                </p>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Signature Methods Supported
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-slate-300">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <div className="font-bold text-xs text-blue-400 mb-0.5">Acrobat CAC</div>
                    <div className="text-xs text-slate-400">
                      Interactive <code className="text-blue-300">/Sig</code> field in PDF. Signer clicks and signs with physical CAC in Adobe Acrobat.
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <div className="font-bold text-xs text-emerald-400 mb-0.5">CAC Stamp</div>
                    <div className="text-xs text-slate-400">
                      Official DoD PKI timestamp digital signature box formatted and stamped directly in-app.
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <div className="font-bold text-xs text-amber-400 mb-0.5">Draw Wet</div>
                    <div className="text-xs text-slate-400">
                      In-browser signature canvas pad with pen smoothing on a physical signature baseline.
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <div className="font-bold text-xs text-purple-400 mb-0.5">Blank Line</div>
                    <div className="text-xs text-slate-400">
                      Standard physical 5-line spacing with solid signature line for physical pen signing.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 6: AI & Privacy */}
          <div
            id="about-ai-drafting"
            className="space-y-4 bg-slate-950/70 p-6 rounded-2xl border border-slate-800"
          >
            <div className="flex items-center gap-2.5 text-blue-400 font-bold text-base">
              <Sparkles className="w-5 h-4" />
              <h3>6. AI Drafting, Acronym Guard &amp; Privacy</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Acronym Guard
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Military abbreviations like <code className="text-blue-300 font-mono">C1C</code>,{' '}
                  <code className="text-blue-300 font-mono">C4C</code>,{' '}
                  <code className="text-blue-300 font-mono">AFCWI</code>,{' '}
                  <code className="text-blue-300 font-mono">UFAC</code>,{' '}
                  <code className="text-blue-300 font-mono">Sq/CC</code>,{' '}
                  <code className="text-blue-300 font-mono">MPF</code> are protected by specialized prompt
                  instructions so the AI never invents or guesses definitions.
                </p>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white text-xs uppercase tracking-wider text-blue-300">
                  Zero-Retention Local Privacy
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  All drafts, settings, and API keys remain stored entirely within your browser&apos;s
                  local storage. No data is logged, stored, or processed on third-party servers.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/95 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-mono">
            AFH 33-337 Compliance Engine v2.0
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-sm transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
