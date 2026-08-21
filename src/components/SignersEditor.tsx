import React from 'react';
import {
  Plus,
  Trash2,
  PenTool,
  CheckSquare,
  Square,
} from 'lucide-react';
import { SignerBlock } from '../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../utils/formatters';

interface SignersEditorProps {
  signers: SignerBlock[];
  onChangeSigners: (signers: SignerBlock[]) => void;
}

export const SignersEditor: React.FC<SignersEditorProps> = ({
  signers,
  onChangeSigners,
}) => {
  const handleAddSigner = () => {
    const newSigner: SignerBlock = {
      id: `sig-${Date.now()}`,
      name: '',
      rankBranch: '',
      dutyTitle: '',
      orgLine: '',
      includeDigitalCacBox: false,
    };
    onChangeSigners([...signers, newSigner]);
  };

  const handleRemoveSigner = (index: number) => {
    const updated = signers.filter((_, i) => i !== index);
    onChangeSigners(updated);
  };

  const handleUpdateSigner = (index: number, fields: Partial<SignerBlock>) => {
    const updated = [...signers];
    updated[index] = { ...updated[index], ...fields };
    onChangeSigners(updated);
  };

  const cacTimestamp = getDoDCacTimestamp();

  return (
    <div className="space-y-4 text-xs text-slate-200">
      {/* Header & Add Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PenTool className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
            Authorized Signers ({signers.length})
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddSigner}
          className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded-lg border border-blue-500/40 transition font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Signer</span>
        </button>
      </div>

      {/* Signer List */}
      <div className="space-y-4">
        {signers.map((signer, sIdx) => {
          const cleanCac = signer.name ? formatCacName(signer.name) : 'FIRST.M.LAST';

          return (
            <div
              key={signer.id || sIdx}
              className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3 relative group"
            >
              {/* Top Controls */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="font-semibold text-slate-300">
                  Signer #{sIdx + 1}{signer.name ? `: ${signer.name.toUpperCase()}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSigner(sIdx)}
                  className="text-slate-400 hover:text-rose-400 p-1"
                  title="Remove Signer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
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
                    placeholder="e.g. Capt, USAF"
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
                    placeholder="e.g. Commander / Operations Officer"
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
