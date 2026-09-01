import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  PenTool,
  AlignLeft,
  AlignRight,
  Info,
  ShieldCheck,
  Zap,
  Edit3,
  FileSignature,
  Clock,
  RotateCcw,
  HelpCircle,
} from 'lucide-react';
import { SignerBlock, SignerPosition, SignatureType } from '../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../utils/formatters';
import { SignaturePadModal } from './SignaturePadModal';

interface SignersEditorProps {
  signers: SignerBlock[];
  onChangeSigners: (signers: SignerBlock[]) => void;
  onOpenAbout?: () => void;
}

export const SignersEditor: React.FC<SignersEditorProps> = ({
  signers,
  onChangeSigners,
  onOpenAbout,
}) => {
  const [padSigner, setPadSigner] = useState<{
    index: number;
    name: string;
    initialDataUrl?: string;
  } | null>(null);

  const handleAddSigner = (position: SignerPosition = 'right') => {
    const isOriginator = position === 'left';
    const newSigner: SignerBlock = {
      id: `sig-${Date.now()}`,
      name: '',
      rankBranch: '',
      dutyTitle: isOriginator ? 'Originator / Action Officer' : '',
      orgLine: '',
      signatureType: 'acrobat_cac', // Default: sign in Adobe Acrobat
      includeDigitalCacBox: true,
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
    if (fields.signatureType !== undefined) {
      newFields.includeDigitalCacBox =
        fields.signatureType === 'acrobat_cac' || fields.signatureType === 'stamped_cac';
      if (fields.signatureType === 'stamped_cac' && !updated[index].customTimestamp) {
        newFields.customTimestamp = getDoDCacTimestamp();
      }
    }
    updated[index] = { ...updated[index], ...newFields };
    onChangeSigners(updated);
  };

  const handleStampCACNow = (index: number) => {
    handleUpdateSigner(index, {
      signatureType: 'stamped_cac',
      customTimestamp: getDoDCacTimestamp(),
      includeDigitalCacBox: true,
    });
  };

  const cacTimestamp = getDoDCacTimestamp();

  return (
    <div className="space-y-4 text-xs text-slate-200">
      {/* Hand-Drawn Signature Pad Modal */}
      {padSigner && (
        <SignaturePadModal
          isOpen={true}
          onClose={() => setPadSigner(null)}
          signerName={padSigner.name}
          initialDataUrl={padSigner.initialDataUrl}
          onSave={(dataUrl) => {
            handleUpdateSigner(padSigner.index, {
              signatureType: 'drawn_signature',
              signatureDataUrl: dataUrl,
              includeDigitalCacBox: false,
            });
            setPadSigner(null);
          }}
        />
      )}

      {/* Header & Add Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PenTool className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
            Signers ({signers.length})
          </span>
          {onOpenAbout && (
            <button
              type="button"
              onClick={onOpenAbout}
              className="p-1 text-slate-400 hover:text-blue-300 transition"
              title="View AFH 33-337 signature placement standards"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleAddSigner('left')}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 rounded-lg border border-amber-500/30 transition font-semibold text-xs"
          >
            <AlignLeft className="w-3.5 h-3.5" />
            <span>+ Left (Originator)</span>
          </button>

          <button
            type="button"
            onClick={() => handleAddSigner('right')}
            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded-lg border border-blue-500/40 transition font-semibold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Right (Senior)</span>
          </button>
        </div>
      </div>

      {/* Signer List */}
      <div className="space-y-4">
        {signers.map((signer, sIdx) => {
          const isLeft = signer.position === 'left' || signer.isOriginator;
          const sigType: SignatureType =
            signer.signatureType || (signer.includeDigitalCacBox ? 'stamped_cac' : 'acrobat_cac');

          return (
            <div
              key={signer.id || sIdx}
              className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3 relative group"
            >
              {/* Top Controls Bar with Reordering */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-slate-300">
                    Signer #{sIdx + 1}{signer.name ? `: ${signer.name.toUpperCase()}` : ''}
                  </span>

                  {isLeft ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Originator (Left)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Senior (Right)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={sIdx === 0}
                    onClick={() => handleMoveSigner(sIdx, 'up')}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800 transition"
                    title="Move Up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={sIdx === signers.length - 1}
                    onClick={() => handleMoveSigner(sIdx, 'down')}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800 transition"
                    title="Move Down"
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

              {/* Placement Selector */}
              <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                <span className="text-[11px] font-medium text-slate-400">Position:</span>
                <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-md border border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { position: 'left', isOriginator: true })}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition ${
                      isLeft
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <AlignLeft className="w-3 h-3" />
                    <span>Left (Originator)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { position: 'right', isOriginator: false })}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition ${
                      !isLeft
                        ? 'bg-blue-600/25 text-blue-200 border border-blue-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <AlignRight className="w-3 h-3" />
                    <span>Right (Senior)</span>
                  </button>
                </div>
              </div>

              {/* Signing Method Selector */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-400">Signature Type:</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {/* 1. Adobe Acrobat CAC */}
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { signatureType: 'acrobat_cac' })}
                    className={`p-2 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                      sigType === 'acrobat_cac'
                        ? 'bg-blue-600/20 border-blue-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ShieldCheck className={`w-4 h-4 ${sigType === 'acrobat_cac' ? 'text-blue-400' : 'text-slate-500'}`} />
                    <span className="font-semibold text-[11px]">Acrobat CAC</span>
                  </button>

                  {/* 2. Instant DoD CAC Stamp */}
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { signatureType: 'stamped_cac' })}
                    className={`p-2 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                      sigType === 'stamped_cac'
                        ? 'bg-emerald-600/20 border-emerald-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Zap className={`w-4 h-4 ${sigType === 'stamped_cac' ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span className="font-semibold text-[11px]">CAC Stamp</span>
                  </button>

                  {/* 3. Draw Wet Signature */}
                  <button
                    type="button"
                    onClick={() => {
                      handleUpdateSigner(sIdx, { signatureType: 'drawn_signature' });
                      setPadSigner({
                        index: sIdx,
                        name: signer.name,
                        initialDataUrl: signer.signatureDataUrl,
                      });
                    }}
                    className={`p-2 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                      sigType === 'drawn_signature'
                        ? 'bg-amber-600/20 border-amber-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Edit3 className={`w-4 h-4 ${sigType === 'drawn_signature' ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className="font-semibold text-[11px]">Draw Wet</span>
                  </button>

                  {/* 4. Blank Wet Line */}
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { signatureType: 'wet_blank' })}
                    className={`p-2 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                      sigType === 'wet_blank'
                        ? 'bg-purple-600/20 border-purple-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileSignature className={`w-4 h-4 ${sigType === 'wet_blank' ? 'text-purple-400' : 'text-slate-500'}`} />
                    <span className="font-semibold text-[11px]">Blank Line</span>
                  </button>
                </div>

                {/* Sub-controls for Selected Signature Type */}
                {sigType === 'stamped_cac' && (
                  <div className="p-2 bg-slate-900/60 rounded-lg border border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      <span>Timestamp: <strong className="text-white font-mono">{signer.customTimestamp || cacTimestamp}</strong></span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStampCACNow(sIdx)}
                      className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 rounded border border-emerald-500/40 transition"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Update Time</span>
                    </button>
                  </div>
                )}

                {sigType === 'drawn_signature' && (
                  <div className="p-2 bg-slate-900/60 rounded-lg border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {signer.signatureDataUrl && (
                        <div className="bg-white/95 px-1.5 py-0.5 rounded">
                          <img src={signer.signatureDataUrl} alt="Signature" className="h-6 object-contain" />
                        </div>
                      )}
                      <span className="text-[10px] text-slate-400">
                        {signer.signatureDataUrl ? 'Signature attached' : 'No signature drawn'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPadSigner({
                          index: sIdx,
                          name: signer.name,
                          initialDataUrl: signer.signatureDataUrl,
                        })
                      }
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 rounded border border-amber-500/40 transition"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{signer.signatureDataUrl ? 'Redraw' : 'Open Pad'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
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
            </div>
          );
        })}
      </div>
    </div>
  );
};
