import React from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ListOrdered,
  CornerDownRight,
  HelpCircle,
} from 'lucide-react';
import { ParagraphBlock, SubParagraph } from '../types/mfr';

interface ParagraphsEditorProps {
  paragraphs: ParagraphBlock[];
  onChangeParagraphs: (paragraphs: ParagraphBlock[]) => void;
  onOpenAbout?: () => void;
}

export const ParagraphsEditor: React.FC<ParagraphsEditorProps> = ({
  paragraphs,
  onChangeParagraphs,
  onOpenAbout,
}) => {
  const handleAddParagraph = () => {
    const nextNum = paragraphs.length + 1;
    const newP: ParagraphBlock = {
      id: `${nextNum}.`,
      title: '',
      text: '',
      subparagraphs: [],
    };
    onChangeParagraphs([...paragraphs, newP]);
  };

  const handleRemoveParagraph = (index: number) => {
    const updated = paragraphs.filter((_, i) => i !== index);
    const renumbered = updated.map((p, i) => ({
      ...p,
      id: `${i + 1}.`,
    }));
    onChangeParagraphs(renumbered);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= paragraphs.length) return;

    const list = [...paragraphs];
    const [moved] = list.splice(index, 1);
    list.splice(targetIdx, 0, moved);

    const renumbered = list.map((p, i) => ({
      ...p,
      id: `${i + 1}.`,
    }));
    onChangeParagraphs(renumbered);
  };

  const handleUpdateParagraph = (index: number, fields: Partial<ParagraphBlock>) => {
    const updated = [...paragraphs];
    updated[index] = { ...updated[index], ...fields };
    onChangeParagraphs(updated);
  };

  const handleAddSubparagraph = (pIndex: number) => {
    const currentSubs = paragraphs[pIndex].subparagraphs || [];
    const nextChar = String.fromCharCode(97 + currentSubs.length); // 'a.', 'b.', etc.
    const newSub: SubParagraph = {
      id: `${nextChar}.`,
      title: '',
      text: '',
    };
    handleUpdateParagraph(pIndex, {
      subparagraphs: [...currentSubs, newSub],
    });
  };

  const handleUpdateSubparagraph = (
    pIndex: number,
    subIndex: number,
    fields: Partial<SubParagraph>
  ) => {
    const currentSubs = [...paragraphs[pIndex].subparagraphs];
    currentSubs[subIndex] = { ...currentSubs[subIndex], ...fields };
    handleUpdateParagraph(pIndex, { subparagraphs: currentSubs });
  };

  const handleRemoveSubparagraph = (pIndex: number, subIndex: number) => {
    const currentSubs = paragraphs[pIndex].subparagraphs.filter((_, i) => i !== subIndex);
    const renumberedSubs = currentSubs.map((sub, i) => ({
      ...sub,
      id: `${String.fromCharCode(97 + i)}.`,
    }));
    handleUpdateParagraph(pIndex, { subparagraphs: renumberedSubs });
  };

  return (
    <div className="space-y-4 text-xs text-slate-200">
      {/* Header & Add Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListOrdered className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
            Paragraphs &amp; Subparagraphs ({paragraphs.length})
          </span>
          {onOpenAbout && (
            <button
              type="button"
              onClick={onOpenAbout}
              className="p-1 text-slate-400 hover:text-blue-300 transition"
              title="View AFH 33-337 paragraph rules"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddParagraph}
          className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded-lg border border-blue-500/40 transition font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Paragraph</span>
        </button>
      </div>

      {/* Paragraphs List */}
      <div className="space-y-4">
        {paragraphs.map((p, pIdx) => (
          <div
            key={pIdx}
            className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3 relative group"
          >
            {/* Paragraph Controls Bar */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-blue-900/40 text-blue-300 font-bold flex items-center justify-center font-mono text-xs border border-blue-700/50">
                  {p.id}
                </span>
                <input
                  type="text"
                  value={p.title}
                  onChange={(e) => handleUpdateParagraph(pIdx, { title: e.target.value })}
                  placeholder="TOPIC: (e.g. PURPOSE:, PROCEDURES:)"
                  className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-bold uppercase focus:outline-none focus:border-blue-500 w-48 sm:w-64"
                />
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={pIdx === 0}
                  onClick={() => handleMove(pIdx, 'up')}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800"
                  title="Move Up"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={pIdx === paragraphs.length - 1}
                  onClick={() => handleMove(pIdx, 'down')}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800"
                  title="Move Down"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveParagraph(pIdx)}
                  className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800 ml-1"
                  title="Delete Paragraph"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Paragraph Text Body */}
            <div>
              <textarea
                value={p.text}
                onChange={(e) => handleUpdateParagraph(pIdx, { text: e.target.value })}
                rows={3}
                placeholder="Enter paragraph text..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-y leading-relaxed font-sans"
              />
            </div>

            {/* Subparagraphs Section */}
            <div className="pl-4 sm:pl-6 space-y-2 border-l-2 border-slate-800/80 mt-2">
              {p.subparagraphs.map((sub, subIdx) => (
                <div
                  key={subIdx}
                  className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CornerDownRight className="w-3.5 h-3.5 text-slate-500" />
                      <span className="font-mono font-bold text-xs text-slate-300">{sub.id}</span>
                      <input
                        type="text"
                        value={sub.title}
                        onChange={(e) =>
                          handleUpdateSubparagraph(pIdx, subIdx, { title: e.target.value })
                        }
                        placeholder="Subparagraph Topic."
                        className="bg-slate-950 border border-slate-700 rounded px-2 py-0.5 text-[11px] text-slate-100 font-semibold focus:outline-none focus:border-blue-500 w-44 sm:w-60"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveSubparagraph(pIdx, subIdx)}
                      className="text-slate-500 hover:text-rose-400 p-0.5"
                      title="Remove Subparagraph"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    value={sub.text}
                    onChange={(e) =>
                      handleUpdateSubparagraph(pIdx, subIdx, { text: e.target.value })
                    }
                    rows={2}
                    placeholder="Enter subparagraph text..."
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-y leading-relaxed"
                  />
                </div>
              ))}

              {/* Rule of Subdivision Warning (AFH 33-337) */}
              {p.subparagraphs.length === 1 && (
                <div className="bg-amber-950/40 border border-amber-500/40 text-amber-300 rounded-lg p-2 text-[11px] flex items-center justify-between gap-2">
                  <span>
                    ⚠️ <strong>Rule of Subdivision (AFH 33-337):</strong> A paragraph cannot have only one subparagraph. You must have a &quot;b.&quot; if you have an &quot;a.&quot;.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddSubparagraph(pIdx)}
                    className="shrink-0 px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/50 rounded font-semibold text-[10px]"
                  >
                    + Add &quot;b.&quot;
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleAddSubparagraph(pIdx)}
                className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 pt-1"
              >
                <Plus className="w-3 h-3" />
                <span>+ Add Subparagraph ({String.fromCharCode(97 + p.subparagraphs.length)}.)</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
