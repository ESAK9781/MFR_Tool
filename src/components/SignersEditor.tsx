import React from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  PenTool,
  CheckSquare,
  Square,
  AlignLeft,
  AlignRight,
  Info,
} from 'lucide-react';
import { SignerBlock, SignerPosition } from '../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../utils/formatters';

interface SignersEditorProps {
  signers: SignerBlock[];
  onChangeSigners: (signers: SignerBlock[]) => void;
}

export const SignersEditor: React.FC<SignersEditorProps> = ({
  signers,
  onChangeSigners,
}) => {
  const handleAddSigner = (position: SignerPosition = 'right') => {
    const isOriginator = position === 'left';
    const newSigner: SignerBlock = {
      id: `sig-${Date.now()}`,
      name: '',
      rankBranch: '',
      dutyTitle: isOriginator ? 'Originator / Action Officer' : '',
      orgLine: '',
      includeDigitalCacBox: false,
      position,
      isOriginator,
    };
    onChangeSigners([...signers, newSigner]);
  };

  const handleRemoveSigner = (index: number) => {
    const updated = signers.filter((_, i) => i !== index);
    onChangeSigners(updated);
  };

  const handleMoveSigner = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= signers.length) return;

    const list = [...signers];
    const [moved] = list.splice(index, 1);
    list.splice(targetIdx, 0, moved);
    onChangeSigners(list);
  };

  const handleUpdateSigner = (index: number, fields: Partial<SignerBlock>) => {
    const updated = [...signers];
    const newFields = { ...fields };
    if (fields.position !== undefined) {
      newFields.isOriginator = fields.position === 'left';
    }
    updated[index] = { ...updated[index], ...newFields };
    onChangeSigners(updated);
  };

  const cacTimestamp = getDoDCacTimestamp();

  return (
    <div className="space-y-4 text-xs text-slate-200">
      {/* Tongue and Quill Guidance Tip */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-start gap-2.5 text-[11px] text-slate-300">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-white">AFH 33-337 (The Tongue and Quill) Signature Standards</div>
          <p className="text-slate-400 leading-relaxed">
            • <strong>Single / Senior Signatures:</strong> Positioned <strong>4.5 inches from the left edge</strong> (Right side of page).
            <br />
            • <strong>Dual Signatures:</strong> Junior ranking official / <strong>Originator</strong> is placed at the <strong>Left margin</strong>, while the Senior / Approving official is placed at the <strong>4.5-inch mark</strong> (Right).
          </p>
        </div>
      </div>

      {/* Header & Add Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PenTool className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
            Authorized Signers ({signers.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleAddSigner('left')}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 rounded-lg border border-amber-500/30 transition font-semibold"
            title="Add Originator / Junior signature at the left margin per Tongue and Quill"
          >
            <AlignLeft className="w-3.5 h-3.5" />
            <span>+ Add Originator (Left)</span>
          </button>

          <button
            type="button"
            onClick={() => handleAddSigner('right')}
            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded-lg border border-blue-500/40 transition font-semibold"
            title="Add standard Senior / Approver signature at 4.5 inch mark"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Signer (Right)</span>
          </button>
        </div>
      </div>

      {/* Signer List */}
      <div className="space-y-4">
        {signers.map((signer, sIdx) => {
          const cleanCac = signer.name ? formatCacName(signer.name) : 'FIRST.M.LAST';
          const isLeft = signer.position === 'left' || signer.isOriginator;

          return (
            <div
              key={signer.id || sIdx}
              className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3 relative group"
            >
              {/* Top Controls Bar with Reordering */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-300">
                    Signer #{sIdx + 1}{signer.name ? `: ${signer.name.toUpperCase()}` : ''}
                  </span>

                  {isLeft ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Originator (Left Margin)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Senior / Approver (4.5" Right)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {/* Reordering Controls */}
                  <button
                    type="button"
                    disabled={sIdx === 0}
                    onClick={() => handleMoveSigner(sIdx, 'up')}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800 transition"
                    title="Move Signer Up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={sIdx === signers.length - 1}
                    onClick={() => handleMoveSigner(sIdx, 'down')}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800 transition"
                    title="Move Signer Down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSigner(sIdx)}
                    className="text-slate-400 hover:text-rose-400 p-1 rounded hover:bg-slate-800 ml-1 transition"
                    title="Remove Signer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Placement & Role Selector */}
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Tongue &amp; Quill Placement:
                </span>
                <div className="flex items-center gap-1.5 bg-slate-950 p-0.5 rounded-md border border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { position: 'left', isOriginator: true })}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition ${
                      isLeft
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                    <span>Left (Originator / Junior)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { position: 'right', isOriginator: false })}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition ${
                      !isLeft
                        ? 'bg-blue-600/25 text-blue-200 border border-blue-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                    <span>Right (Senior / 4.5" Mark)</span>
                  </button>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={signer.name}
                    onChange={(e) => handleUpdateSigner(sIdx, { name: e.target.value })}
                    placeholder="First M. Last"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Rank &amp; Branch
                  </label>
                  <input
                    type="text"
                    value={signer.rankBranch}
                    onChange={(e) => handleUpdateSigner(sIdx, { rankBranch: e.target.value })}
                    placeholder="e.g. Capt, USAF or C1C, USAFA"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Duty Title
                  </label>
                  <input
                    type="text"
                    value={signer.dutyTitle}
                    onChange={(e) => handleUpdateSigner(sIdx, { dutyTitle: e.target.value })}
                    placeholder="e.g. Action Officer / Commander"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Organization / Institution Line
                  </label>
                  <input
                    type="text"
                    value={signer.orgLine}
                    onChange={(e) => handleUpdateSigner(sIdx, { orgLine: e.target.value })}
                    placeholder="e.g. Department of the Air Force"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Digital CAC Signature Box Toggle */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateSigner(sIdx, {
                        includeDigitalCacBox: !signer.includeDigitalCacBox,
                      })
                    }
                    className="text-blue-400 flex items-center gap-1.5 font-medium hover:text-blue-300"
                  >
                    {signer.includeDigitalCacBox ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500" />
                    )}
                    <span>
                      {signer.includeDigitalCacBox
                        ? 'Digital DoD CAC Signature Box Enabled'
                        : 'Wet Signature Line (Physical pen signature spacing)'}
                    </span>
                  </button>
                </div>
              </div>

              {/* CAC Box Visual Preview */}
              {signer.includeDigitalCacBox && (
                <div className="p-2.5 bg-slate-900/90 border-l-2 border-slate-600 rounded-r-md text-[10px] font-mono text-slate-300 space-y-0.5 select-none">
                  <div className="text-slate-400">Digitally signed by</div>
                  <div className="font-bold text-white">{cleanCac}</div>
                  <div className="text-slate-400">
                    Date: {signer.customTimestamp || cacTimestamp}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
