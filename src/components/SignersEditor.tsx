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
} from 'lucide-react';
import { SignerBlock, SignerPosition, SignatureType } from '../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../utils/formatters';
import { SignaturePadModal } from './SignaturePadModal';

interface SignersEditorProps {
  signers: SignerBlock[];
  onChangeSigners: (signers: SignerBlock[]) => void;
}

export const SignersEditor: React.FC<SignersEditorProps> = ({
  signers,
  onChangeSigners,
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

      {/* Tongue and Quill Guidance Tip */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-start gap-2.5 text-[11px] text-slate-300">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-white">AFH 33-337 Signature Placement &amp; Signing Standards</div>
          <p className="text-slate-400 leading-relaxed">
            • <strong>Placement:</strong> Originator is placed at the <strong>Left margin</strong>; Senior Approver at <strong>4.5 inches from the left edge</strong> (Right).
            <br />
            • <strong>Default Signing:</strong> Signatures default to <strong>Adobe Acrobat CAC</strong> (adds an interactive clickable `/Sig` field in the PDF). You can also stamp an in-tool DoD CAC signature or draw a wet signature.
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
                      Originator (Left Margin)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Senior / Approver (4.5" Right)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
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

              {/* Signing Method Selector */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 space-y-2.5">
                <div className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Signing Method:</span>
                  {sigType === 'acrobat_cac' && (
                    <span className="text-[10px] text-blue-400 font-mono bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
                      Default &middot; Interactive in PDF
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* 1. Adobe Acrobat CAC (Default) */}
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { signatureType: 'acrobat_cac' })}
                    className={`p-2.5 rounded-lg border text-left transition flex items-start gap-2.5 ${
                      sigType === 'acrobat_cac'
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <ShieldCheck className={`w-4 h-4 mt-0.5 shrink-0 ${sigType === 'acrobat_cac' ? 'text-blue-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="font-bold text-xs flex items-center gap-1">
                        <span>Sign in Adobe Acrobat</span>
                        <span className="text-[9px] bg-blue-500/30 text-blue-300 px-1 py-0.2 rounded font-sans uppercase">Default</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Interactive `/Sig` field in PDF. Recipient clicks &amp; signs with physical CAC.
                      </div>
                    </div>
                  </button>

                  {/* 2. Instant DoD CAC Stamp (In Tool) */}
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { signatureType: 'stamped_cac' })}
                    className={`p-2.5 rounded-lg border text-left transition flex items-start gap-2.5 ${
                      sigType === 'stamped_cac'
                        ? 'bg-emerald-600/20 border-emerald-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <Zap className={`w-4 h-4 mt-0.5 shrink-0 ${sigType === 'stamped_cac' ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="font-bold text-xs">Sign with CAC Stamp</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Instantly stamps official DoD CAC box with live military timestamp.
                      </div>
                    </div>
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
                    className={`p-2.5 rounded-lg border text-left transition flex items-start gap-2.5 ${
                      sigType === 'drawn_signature'
                        ? 'bg-amber-600/20 border-amber-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <Edit3 className={`w-4 h-4 mt-0.5 shrink-0 ${sigType === 'drawn_signature' ? 'text-amber-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="font-bold text-xs">Draw Wet Signature</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Draw signature with stylus, touch, or mouse pad.
                      </div>
                    </div>
                  </button>

                  {/* 4. Blank Wet Signature Line */}
                  <button
                    type="button"
                    onClick={() => handleUpdateSigner(sIdx, { signatureType: 'wet_blank' })}
                    className={`p-2.5 rounded-lg border text-left transition flex items-start gap-2.5 ${
                      sigType === 'wet_blank'
                        ? 'bg-purple-600/20 border-purple-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <FileSignature className={`w-4 h-4 mt-0.5 shrink-0 ${sigType === 'wet_blank' ? 'text-purple-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="font-bold text-xs">Blank Wet Line</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        5-line physical spacing for pen signing after printing.
                      </div>
                    </div>
                  </button>
                </div>

                {/* Sub-controls for Selected Signature Type */}
                {sigType === 'stamped_cac' && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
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
                      <span>Refresh Timestamp</span>
                    </button>
                  </div>
                )}

                {sigType === 'drawn_signature' && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">
                      {signer.signatureDataUrl ? 'Signature drawn and attached' : 'No signature drawn yet'}
                    </span>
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
                      <span>{signer.signatureDataUrl ? 'Redraw Signature' : 'Open Signature Pad'}</span>
                    </button>
                  </div>
                )}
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

              {/* CAC Box or Signature Visual Preview in Editor */}
              {sigType === 'acrobat_cac' && (
                <div className="p-2.5 bg-slate-900/90 border-2 border-dashed border-blue-500/50 rounded-lg text-[10px] text-blue-200 space-y-0.5 select-none">
                  <div className="font-bold flex items-center gap-1.5 text-blue-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span>Interactive Adobe Acrobat CAC Signature Field</span>
                  </div>
                  <div className="text-slate-400 text-[10px]">
                    PDF will include an active `/Sig` field for {cleanCac}. Signer can plug in CAC in Acrobat to sign.
                  </div>
                </div>
              )}

              {sigType === 'stamped_cac' && (
                <div className="p-2.5 bg-slate-900/90 border-l-2 border-emerald-500 rounded-r-md text-[10px] font-mono text-slate-300 space-y-0.5 select-none">
                  <div className="text-slate-400">Digitally signed by</div>
                  <div className="font-bold text-white">{cleanCac}</div>
                  <div className="text-emerald-400">
                    Date: {signer.customTimestamp || cacTimestamp}
                  </div>
                </div>
              )}

              {sigType === 'drawn_signature' && signer.signatureDataUrl && (
                <div className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg select-none">
                  <div className="text-[10px] text-slate-400 mb-1">Drawn Wet Signature Preview:</div>
                  <div className="bg-white/95 p-1 rounded inline-block">
                    <img src={signer.signatureDataUrl} alt="Signature" className="h-10 object-contain" />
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
