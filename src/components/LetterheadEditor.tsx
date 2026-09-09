import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
  HelpCircle,
} from 'lucide-react';
import { MFRDocument } from '../types/mfr';
import { PRESET_SEALS } from '../services/presets/seals';
import { getFormattedMilitaryDate } from '../utils/formatters';

interface LetterheadEditorProps {
  document: MFRDocument;
  onChange: (updated: MFRDocument) => void;
  onOpenAbout?: (sectionId?: string) => void;
}

export const LetterheadEditor: React.FC<LetterheadEditorProps> = ({
  document,
  onChange,
  onOpenAbout,
}) => {
  const [newRef, setNewRef] = useState('');

  const handleUpdate = (fields: Partial<MFRDocument>) => {
    onChange({
      ...document,
      ...fields,
    });
  };

  const handleAddRef = () => {
    if (!newRef.trim()) return;
    const current = document.references || [];
    handleUpdate({ references: [...current, newRef.trim()] });
    setNewRef('');
  };

  const handleRemoveRef = (index: number) => {
    const current = [...(document.references || [])];
    current.splice(index, 1);
    handleUpdate({ references: current });
  };

  const handleCustomSealUpload = (side: 'left' | 'right', file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (side === 'left') {
        handleUpdate({ leftSealUrl: dataUrl });
      } else {
        handleUpdate({ rightSealUrl: dataUrl });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5 text-xs text-slate-200">
      {/* Letterhead Header Lines */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300 font-semibold uppercase tracking-wider text-[11px]">
            <Building2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Department &amp; Unit Letterhead</span>
          </div>
          {onOpenAbout && (
            <button
              type="button"
              onClick={() => onOpenAbout('letterhead')}
              className="p-1 text-slate-400 hover:text-blue-300 transition"
              title="View AFH 33-337 letterhead guidelines"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="space-y-2">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">
              Organization Title
            </label>
            <input
              type="text"
              value={document.orgTitle}
              onChange={(e) => handleUpdate({ orgTitle: e.target.value })}
              placeholder="e.g. DEPARTMENT OF THE AIR FORCE"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Unit Line 1
              </label>
              <input
                type="text"
                value={document.unitLine1}
                onChange={(e) => handleUpdate({ unitLine1: e.target.value })}
                placeholder="Unit / Organization"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Unit Line 2 / Location
              </label>
              <input
                type="text"
                value={document.unitLine2}
                onChange={(e) => handleUpdate({ unitLine2: e.target.value })}
                placeholder="Base / Installation, State"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Official Emblems / Seals */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300 font-semibold uppercase tracking-wider text-[11px]">
            <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
            <span>Letterhead Stamps &amp; Seals</span>
          </div>
          {onOpenAbout && (
            <button
              type="button"
              onClick={() => onOpenAbout('letterhead')}
              className="p-1 text-slate-400 hover:text-blue-300 transition"
              title="View AFH 33-337 seal standards"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Left Seal */}
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
            <span className="text-[11px] font-semibold text-slate-300 block">Left Seal / Crest</span>
            <div className="flex items-center gap-2.5">
              {document.leftSealUrl ? (
                <img
                  src={document.leftSealUrl}
                  alt="Left Seal"
                  className="w-12 h-12 object-contain bg-slate-950 p-1 rounded-md border border-slate-700"
                />
              ) : (
                <div className="w-12 h-12 rounded-md bg-slate-950 border border-dashed border-slate-700 flex items-center justify-center text-slate-600 text-[10px]">
                  None
                </div>
              )}
              <div className="space-y-1 flex-1">
                <select
                  value={document.leftSealUrl || ''}
                  onChange={(e) => handleUpdate({ leftSealUrl: e.target.value || null })}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200"
                >
                  <option value="">(No Left Seal)</option>
                  {PRESET_SEALS.map((s) => (
                    <option key={s.id} value={s.url}>
                      {s.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <label className="cursor-pointer text-[10px] text-blue-400 hover:underline flex items-center gap-1">
                    <Upload className="w-2.5 h-2.5" />
                    <span>Upload Custom</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleCustomSealUpload('left', file);
                      }}
                      className="hidden"
                    />
                  </label>
                  {document.leftSealUrl && (
                    <button
                      type="button"
                      onClick={() => handleUpdate({ leftSealUrl: null })}
                      className="text-[10px] text-rose-400 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Seal */}
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
            <span className="text-[11px] font-semibold text-slate-300 block">Right Seal / Crest</span>
            <div className="flex items-center gap-2.5">
              {document.rightSealUrl ? (
                <img
                  src={document.rightSealUrl}
                  alt="Right Seal"
                  className="w-12 h-12 object-contain bg-slate-950 p-1 rounded-md border border-slate-700"
                />
              ) : (
                <div className="w-12 h-12 rounded-md bg-slate-950 border border-dashed border-slate-700 flex items-center justify-center text-slate-600 text-[10px]">
                  None
                </div>
              )}
              <div className="space-y-1 flex-1">
                <select
                  value={document.rightSealUrl || ''}
                  onChange={(e) => handleUpdate({ rightSealUrl: e.target.value || null })}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200"
                >
                  <option value="">(No Right Seal)</option>
                  {PRESET_SEALS.map((s) => (
                    <option key={s.id} value={s.url}>
                      {s.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <label className="cursor-pointer text-[10px] text-blue-400 hover:underline flex items-center gap-1">
                    <Upload className="w-2.5 h-2.5" />
                    <span>Upload Custom</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleCustomSealUpload('right', file);
                      }}
                      className="hidden"
                    />
                  </label>
                  {document.rightSealUrl && (
                    <button
                      type="button"
                      onClick={() => handleUpdate({ rightSealUrl: null })}
                      className="text-[10px] text-rose-400 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Memorandum Header Fields */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-slate-300 font-semibold uppercase tracking-wider text-[11px]">
              Memorandum Details
            </span>
            {onOpenAbout && (
              <button
                type="button"
                onClick={() => onOpenAbout('header-memo')}
                className="p-1 text-slate-400 hover:text-blue-300 transition"
                title="View AFH 33-337 memo formatting rules"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => handleUpdate({ dateStr: getFormattedMilitaryDate() })}
            className="text-[11px] text-blue-400 hover:underline flex items-center gap-1"
          >
            <Calendar className="w-3 h-3" />
            Set Today ({getFormattedMilitaryDate()})
          </button>
        </div>

        {/* Format Selector: MFR vs Official Memo */}
        <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 space-y-2">
          <label className="text-[11px] font-semibold text-slate-300 block">
            Correspondence Format (AFH 33-337)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                handleUpdate({
                  memoType: 'mfr',
                  memoFor: document.memoFor.includes('RECORD') ? document.memoFor : 'MEMORANDUM FOR RECORD',
                })
              }
              className={`p-2 rounded-lg border text-left transition ${
                document.memoType !== 'official'
                  ? 'bg-blue-600/20 border-blue-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-semibold text-xs flex items-center justify-between">
                <span>Memorandum for Record (MFR)</span>
                {document.memoType !== 'official' && (
                  <span className="text-[9px] bg-blue-500/30 text-blue-300 px-1.5 py-0.2 rounded">
                    Active
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                In-house record. Omit FROM: line per AFH 33-337.
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                handleUpdate({
                  memoType: 'official',
                  memoFor: document.memoFor === 'MEMORANDUM FOR RECORD' ? 'MEMORANDUM FOR ' : document.memoFor,
                })
              }
              className={`p-2 rounded-lg border text-left transition ${
                document.memoType === 'official'
                  ? 'bg-blue-600/20 border-blue-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-semibold text-xs flex items-center justify-between">
                <span>Official Memorandum</span>
                {document.memoType === 'official' && (
                  <span className="text-[9px] bg-blue-500/30 text-blue-300 px-1.5 py-0.2 rounded">
                    Active
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                External / Unit correspondence. Includes FROM: line.
              </div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Document Date</label>
            <input
              type="text"
              value={document.dateStr}
              onChange={(e) => handleUpdate({ dateStr: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">
              {document.memoType === 'official' ? 'MEMORANDUM FOR (Recipient)' : 'Memo Header'}
            </label>
            <input
              type="text"
              value={document.memoFor}
              onChange={(e) => handleUpdate({ memoFor: e.target.value })}
              placeholder={document.memoType === 'official' ? 'e.g. MEMORANDUM FOR 10 FTS/CC' : 'MEMORANDUM FOR RECORD'}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className={`grid grid-cols-1 ${document.memoType === 'official' ? 'sm:grid-cols-3' : ''} gap-3`}>
          {document.memoType === 'official' && (
            <div className="sm:col-span-1">
              <label className="text-[11px] text-slate-400 block mb-1">FROM (Office Symbol)</label>
              <input
                type="text"
                value={document.fromOffice}
                onChange={(e) => handleUpdate({ fromOffice: e.target.value })}
                placeholder="e.g. HQ USAF/A1"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          <div className={document.memoType === 'official' ? 'sm:col-span-2' : ''}>
            <label className="text-[11px] text-slate-400 block mb-1">SUBJECT</label>
            <input
              type="text"
              value={document.subject}
              onChange={(e) => handleUpdate({ subject: e.target.value })}
              placeholder="Subject line"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* References List */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <label className="text-[11px] font-semibold text-slate-400 block">
            Governing References
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(document.references || []).map((ref, idx) => (
              <span
                key={idx}
                className="bg-blue-950/40 border border-blue-800/60 text-blue-300 px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5"
              >
                <span>{ref}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRef(idx)}
                  className="text-blue-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newRef}
              onChange={(e) => setNewRef(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddRef();
                }
              }}
              placeholder="e.g. AFH 33-337 or DAFI 33-360"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 flex-1 focus:outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={handleAddRef}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg font-medium text-xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Footer Motto */}
        <div className="pt-2 border-t border-slate-800">
          <label className="text-[11px] text-slate-400 block mb-1">
            Running Footer Motto (Optional)
          </label>
          <input
            type="text"
            value={document.mottoFooter}
            onChange={(e) => handleUpdate({ mottoFooter: e.target.value })}
            placeholder="Footer motto / text"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
};
