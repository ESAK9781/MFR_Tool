import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Printer,
  Download,
  Copy,
  Check,
  Eye,
} from 'lucide-react';
import { MFRDocument, ParagraphBlock, SubParagraph, SignatureType } from '../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../utils/formatters';
import { paginateMFRDocument, MFRPageData, groupSignersIntoRows, SignerSlot } from '../utils/pagination';

interface DocumentPreviewProps {
  document: MFRDocument;
  onChangeDocument: (doc: MFRDocument) => void;
  onPrint: () => void;
  onOpenExport: () => void;
  onCopy: () => void;
  copySuccess: boolean;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document: doc,
  onChangeDocument,
  onPrint,
  onOpenExport,
  onCopy,
  copySuccess,
}) => {
  const [zoom, setZoom] = useState<number>(80);
  const [isEditMode, setIsEditMode] = useState<boolean>(true);

  const cacTimestamp = getDoDCacTimestamp();
  const pages: MFRPageData[] = paginateMFRDocument(doc);

  const updateField = (fields: Partial<MFRDocument>) => {
    onChangeDocument({
      ...doc,
      ...fields,
    });
  };

  const updateParagraph = (index: number, fields: Partial<ParagraphBlock>) => {
    const updated = [...doc.paragraphs];
    updated[index] = { ...updated[index], ...fields };
    updateField({ paragraphs: updated });
  };

  const updateSubparagraph = (
    pIdx: number,
    subIdx: number,
    fields: Partial<SubParagraph>
  ) => {
    const updated = [...doc.paragraphs];
    const subs = [...updated[pIdx].subparagraphs];
    subs[subIdx] = { ...subs[subIdx], ...fields };
    updated[pIdx] = { ...updated[pIdx], subparagraphs: subs };
    updateField({ paragraphs: updated });
  };

  const updateSigner = (index: number, fields: any) => {
    const updated = [...doc.signers];
    updated[index] = { ...updated[index], ...fields };
    updateField({ signers: updated });
  };

  const editableClass = isEditMode
    ? 'hover:bg-blue-50/90 focus:bg-blue-50/90 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-0.5 transition-colors'
    : '';

  const renderSignerBlock = (slot: SignerSlot, side: 'left' | 'right') => {
    const { signer, originalIndex: sIdx } = slot;
    const cleanCac = signer.name ? formatCacName(signer.name) : 'FIRST.M.LAST';

    const sigType: SignatureType =
      signer.signatureType || (signer.includeDigitalCacBox ? 'stamped_cac' : 'acrobat_cac');

    return (
      <div className="w-[305px] space-y-1 text-left">
        {sigType === 'acrobat_cac' && (
          <div
            data-signer-name={
              side === 'left'
                ? `Signature_Originator_${sIdx + 1}`
                : `Signature_Approver_${sIdx + 1}`
            }
            className="mfr-acrobat-sig-field h-10 w-[200px] mb-1.5 flex items-center justify-start select-none"
          >
            {isEditMode ? (
              <div className="w-full border border-dashed border-blue-400/60 bg-blue-50/50 rounded px-2 py-0.5 text-[9px] text-blue-800 font-sans">
                🛡️ Acrobat CAC Field
              </div>
            ) : null}
          </div>
        )}

        {sigType === 'stamped_cac' && (
          <div
            className="border-l-[1.5px] border-[#555555] pl-2 py-0.5 mb-2 font-sans text-[10px] leading-[12.5px] text-[#444444]"
            style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}
          >
            <div>Digitally signed by</div>
            <div className="font-bold text-black">{cleanCac}</div>
            <div>
              Date: {signer.customTimestamp || cacTimestamp}
            </div>
          </div>
        )}

        {sigType === 'drawn_signature' && (
          <div className="mb-2">
            <div className="h-10 flex items-end">
              {signer.signatureDataUrl ? (
                <img
                  src={signer.signatureDataUrl}
                  alt="Signature"
                  className="max-h-10 max-w-[200px] object-contain mb-[-2px]"
                />
              ) : null}
            </div>
            <div className="border-b border-black w-[200px]" />
          </div>
        )}

        {sigType === 'wet_blank' && (
          <div className="mb-2">
            <div className="h-10" />
            <div className="border-b border-black w-[200px]" />
          </div>
        )}

        <div className="text-[14px] leading-[18px]">
          <div>
            <span
              contentEditable={isEditMode}
              suppressContentEditableWarning
              onBlur={(e) =>
                updateSigner(sIdx, { name: e.currentTarget.textContent || '' })
              }
              className={`uppercase ${editableClass} ${!signer.name && isEditMode ? 'text-slate-400 italic font-normal text-xs' : ''}`}
            >
              {signer.name || (isEditMode ? 'FIRST M. LAST' : '')}
            </span>
            {(signer.rankBranch || isEditMode) && <>,&nbsp;</>}
            <span
              contentEditable={isEditMode}
              suppressContentEditableWarning
              onBlur={(e) =>
                updateSigner(sIdx, { rankBranch: e.currentTarget.textContent || '' })
              }
              className={`${editableClass} ${!signer.rankBranch && isEditMode ? 'text-slate-400 italic font-normal text-xs' : ''}`}
            >
              {signer.rankBranch || (isEditMode ? 'Rank, Branch' : '')}
            </span>
          </div>
          <div
            contentEditable={isEditMode}
            suppressContentEditableWarning
            onBlur={(e) =>
              updateSigner(sIdx, { dutyTitle: e.currentTarget.textContent || '' })
            }
            className={`${editableClass} ${!signer.dutyTitle && isEditMode ? 'text-slate-400 italic text-xs' : ''}`}
          >
            {signer.dutyTitle || (isEditMode ? (side === 'left' ? 'Originator / Action Officer' : 'Duty Title') : '')}
          </div>
          <div
            contentEditable={isEditMode}
            suppressContentEditableWarning
            onBlur={(e) =>
              updateSigner(sIdx, { orgLine: e.currentTarget.textContent || '' })
            }
            className={`${editableClass} ${!signer.orgLine && isEditMode ? 'text-slate-400 italic text-xs' : ''}`}
          >
            {signer.orgLine || (isEditMode ? 'Organization Line' : '')}
          </div>
        </div>
      </div>
    );
  };

  const isOfficialMemo =
    doc.memoType === 'official' ||
    (Boolean(doc.fromOffice) && !doc.memoFor?.includes('RECORD'));

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-hidden select-text">
      {/* Top Toolbar */}
      <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between z-10 shrink-0 no-print">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-semibold text-slate-300">
            Live AFH 33-337 Sheet
          </span>
          <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
            ({pages.length} {pages.length === 1 ? 'Page' : 'Pages'})
          </span>
          {isEditMode && (
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded font-medium hidden md:inline">
              Click any text to edit
            </span>
          )}
        </div>

        {/* Zoom & Print Controls */}
        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center bg-slate-950 border border-slate-700 rounded-lg p-0.5 text-xs text-slate-300">
            <button
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
              className="p-1 hover:text-white rounded hover:bg-slate-800"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[11px] min-w-[38px] text-center">
              {zoom}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(150, z + 10))}
              className="p-1 hover:text-white rounded hover:bg-slate-800"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(80)}
              className="px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-white hover:bg-slate-800 rounded font-medium border-l border-slate-800"
              title="Reset Zoom to 80%"
            >
              80%
            </button>
          </div>

          {/* Quick Print Button */}
          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md border border-slate-700 transition"
            title="Print or Save to PDF (Ctrl+P)"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </div>

      {/* Document Canvas Container */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex flex-col items-center bg-slate-950 space-y-8">
        <div
          id="mfr-pages-container"
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          className="flex flex-col items-center space-y-8 transition-transform duration-100 ease-out"
        >
          {pages.map((page) => (
            <div
              key={page.pageNumber}
              id={`mfr-page-${page.pageNumber}`}
              className={`mfr-sheet-page w-[816px] min-h-[1056px] bg-white text-black shadow-2xl ${
                page.isFirstPage ? 'pt-[54px]' : 'pt-[48px]'
              } px-[96px] pb-[96px] flex flex-col justify-between relative box-border font-serif select-text text-left`}
              style={{
                fontFamily: '"Times New Roman", Times, serif',
                letterSpacing: '0px',
                wordSpacing: '0px',
                textRendering: 'optimizeLegibility',
              }}
            >
              {/* PAGE CONTENT CONTAINER */}
              <div className="space-y-3.5 text-[14.5px] leading-[21px] text-[#111111] text-left">
                {/* Continuation Page Header: Page number 0.5" from top, flush right per AFH 33-337 */}
                {!page.isFirstPage && (
                  <div className="text-right text-[14.5px] leading-none mb-6 select-none font-serif text-black pr-0">
                    {page.pageNumber}
                  </div>
                )}

                {/* 1. FIRST PAGE HEADER */}
                {page.isFirstPage && (
                  <>
                    {/* Header Table with Dual Seals */}
                    <div className="grid grid-cols-[86px_1fr_86px] items-center gap-4 border-b-0 pb-2">
                      {/* Left Seal */}
                      <div className="flex items-center justify-start h-[86px]">
                        {doc.leftSealUrl && (
                          <img
                            src={doc.leftSealUrl}
                            alt="Left Seal"
                            className="max-h-[86px] max-w-[86px] object-contain"
                          />
                        )}
                      </div>

                      {/* Centered Department Titles */}
                      <div
                        className="text-center space-y-0.5"
                        style={{
                          color: '#2b5490',
                          fontFamily: 'Helvetica, Arial, sans-serif',
                        }}
                      >
                        <div
                          contentEditable={isEditMode}
                          suppressContentEditableWarning
                          onBlur={(e) => updateField({ orgTitle: e.currentTarget.textContent || '' })}
                          className={`font-bold text-[15.5px] tracking-wide leading-tight uppercase ${editableClass}`}
                        >
                          {doc.orgTitle || (isEditMode ? 'DEPARTMENT OF THE AIR FORCE' : '')}
                        </div>
                        {(doc.unitLine1 || isEditMode) && (
                          <div
                            contentEditable={isEditMode}
                            suppressContentEditableWarning
                            onBlur={(e) => updateField({ unitLine1: e.currentTarget.textContent || '' })}
                            className={`font-bold text-[12.5px] tracking-wide leading-tight uppercase ${editableClass} ${
                              !doc.unitLine1 && isEditMode ? 'text-slate-400 italic font-normal' : ''
                            }`}
                          >
                            {doc.unitLine1 || (isEditMode ? 'UNIT / ORGANIZATION' : '')}
                          </div>
                        )}
                        {(doc.unitLine2 || isEditMode) && (
                          <div
                            contentEditable={isEditMode}
                            suppressContentEditableWarning
                            onBlur={(e) => updateField({ unitLine2: e.currentTarget.textContent || '' })}
                            className={`font-bold text-[12.5px] tracking-wide leading-tight uppercase ${editableClass} ${
                              !doc.unitLine2 && isEditMode ? 'text-slate-400 italic font-normal' : ''
                            }`}
                          >
                            {doc.unitLine2 || (isEditMode ? 'BASE / LOCATION' : '')}
                          </div>
                        )}
                      </div>

                      {/* Right Seal */}
                      <div className="flex items-center justify-end h-[86px]">
                        {doc.rightSealUrl && (
                          <img
                            src={doc.rightSealUrl}
                            alt="Right Seal"
                            className="max-h-[86px] max-w-[86px] object-contain"
                          />
                        )}
                      </div>
                    </div>

                    {/* Date Line (Right-aligned) */}
                    <div className="text-right text-[14.5px] pt-1 pb-2">
                      <span
                        contentEditable={isEditMode}
                        suppressContentEditableWarning
                        onBlur={(e) => updateField({ dateStr: e.currentTarget.textContent || '' })}
                        className={editableClass}
                      >
                        {doc.dateStr}
                      </span>
                    </div>

                    {/* Header Block (MEMO FOR, FROM, SUBJECT, REFERENCES) - Double-spaced between items per AFH 33-337 */}
                    <div className="space-y-3 pt-1 text-left">
                      <div
                        contentEditable={isEditMode}
                        suppressContentEditableWarning
                        onBlur={(e) => updateField({ memoFor: e.currentTarget.textContent || '' })}
                        className={`font-bold text-[14.5px] uppercase tracking-wide inline-block ${editableClass}`}
                      >
                        {doc.memoFor || (isOfficialMemo ? 'MEMORANDUM FOR ' : 'MEMORANDUM FOR RECORD')}
                      </div>

                      {/* FROM line: only rendered for Official Memorandum (omitted on MFRs per AFH 33-337) */}
                      {isOfficialMemo && (
                        <div className="flex items-baseline">
                          <span className="font-bold min-w-[76px] inline-block">FROM:</span>
                          <span
                            contentEditable={isEditMode}
                            suppressContentEditableWarning
                            onBlur={(e) => updateField({ fromOffice: e.currentTarget.textContent || '' })}
                            className={`flex-1 ${editableClass} ${!doc.fromOffice && isEditMode ? 'text-slate-400 italic font-sans text-xs' : ''}`}
                          >
                            {doc.fromOffice || (isEditMode ? '[OFFICE SYMBOL]' : '')}
                          </span>
                        </div>
                      )}

                      <div className="flex items-baseline">
                        <span className="font-bold min-w-[76px] inline-block">SUBJECT:</span>
                        <span
                          contentEditable={isEditMode}
                          suppressContentEditableWarning
                          onBlur={(e) => updateField({ subject: e.currentTarget.textContent || '' })}
                          className={`flex-1 ${editableClass} ${!doc.subject && isEditMode ? 'text-slate-400 italic font-sans text-xs' : ''}`}
                        >
                          {doc.subject || (isEditMode ? '[SUBJECT LINE]' : '')}
                        </span>
                      </div>

                      {doc.references && doc.references.length > 0 && (
                        <div className="pt-0.5 text-left">
                          {doc.references.length === 1 ? (
                            <div className="flex items-baseline gap-2">
                              <span className="font-bold min-w-[76px] inline-block">References:</span>
                              <span
                                contentEditable={isEditMode}
                                suppressContentEditableWarning
                                onBlur={(e) => {
                                  const text = e.currentTarget.textContent || '';
                                  updateField({ references: [text] });
                                }}
                                className={`flex-1 ${editableClass}`}
                              >
                                (a) {doc.references[0]}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-start">
                              <span className="font-bold min-w-[76px] inline-block">References:</span>
                              <div className="flex-1 space-y-0.5">
                                {doc.references.map((ref, rIdx) => (
                                  <div key={rIdx} className="flex items-baseline gap-2">
                                    <span className="font-semibold">({String.fromCharCode(97 + rIdx)})</span>
                                    <span
                                      contentEditable={isEditMode}
                                      suppressContentEditableWarning
                                      onBlur={(e) => {
                                        const updated = [...doc.references];
                                        updated[rIdx] = e.currentTarget.textContent || '';
                                        updateField({ references: updated });
                                      }}
                                      className={`flex-1 ${editableClass}`}
                                    >
                                      {ref}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* 3. PARAGRAPHS & SUBPARAGRAPHS FLOW (Left-aligned ragged right per AFH 33-337) */}
                <div className="pt-2 space-y-3 text-left">
                  {page.paragraphItems.map((item, itemIdx) => {
                    const numPrefix = doc.paragraphs.length > 1 ? `${item.id}` : '';
                    const showMainHead = !item.isContinuation || Boolean(item.text);

                    return (
                      <div key={itemIdx} className="space-y-2 text-left">
                        {/* Main Paragraph Header & Text */}
                        {showMainHead && (
                          <div className="text-left leading-[21px]">
                            {numPrefix && (
                              <span
                                contentEditable={isEditMode}
                                suppressContentEditableWarning
                                onBlur={(e) =>
                                  updateParagraph(item.originalIndex, { id: e.currentTarget.textContent?.trim() || '' })
                                }
                                className={`font-bold mr-2 inline-block ${editableClass}`}
                              >
                                {numPrefix}
                              </span>
                            )}
                            {(item.title || isEditMode) && (
                              <span
                                contentEditable={isEditMode}
                                suppressContentEditableWarning
                                onBlur={(e) =>
                                  updateParagraph(item.originalIndex, { title: e.currentTarget.textContent?.trim() || '' })
                                }
                                className={`font-bold mr-1.5 inline-block uppercase ${editableClass} ${!item.title && isEditMode ? 'text-slate-400 italic font-normal text-xs' : ''}`}
                              >
                                {item.title || (isEditMode ? '[TOPIC:]' : '')}
                              </span>
                            )}
                            <span
                              contentEditable={isEditMode}
                              suppressContentEditableWarning
                              onBlur={(e) =>
                                updateParagraph(item.originalIndex, { text: e.currentTarget.textContent || '' })
                              }
                              className={`inline ${editableClass} ${!item.text && isEditMode ? 'text-slate-400 italic text-xs' : ''}`}
                            >
                              {item.text || (isEditMode ? 'Enter paragraph body text here...' : '')}
                            </span>
                          </div>
                        )}

                        {/* Subparagraphs on this page (First line indented 1.75rem, run-over lines flush left per AFH 33-337) */}
                        {item.subparagraphs && item.subparagraphs.length > 0 && (
                          <div className="space-y-2 text-left">
                            {item.subparagraphs.map(({ subparagraph: sub, originalSubIndex: subIdx }) => (
                              <div
                                key={subIdx}
                                className="text-left leading-[21px]"
                                style={{ textIndent: '1.75rem' }}
                              >
                                <span
                                  contentEditable={isEditMode}
                                  suppressContentEditableWarning
                                  onBlur={(e) =>
                                    updateSubparagraph(item.originalIndex, subIdx, {
                                      id: e.currentTarget.textContent?.trim() || '',
                                    })
                                  }
                                  className={`font-bold mr-2 inline ${editableClass}`}
                                >
                                  {sub.id}
                                </span>
                                {(sub.title || isEditMode) && (
                                  <span
                                    contentEditable={isEditMode}
                                    suppressContentEditableWarning
                                    onBlur={(e) =>
                                      updateSubparagraph(item.originalIndex, subIdx, {
                                        title: e.currentTarget.textContent?.trim() || '',
                                      })
                                    }
                                    className={`font-bold mr-1.5 inline ${editableClass} ${!sub.title && isEditMode ? 'text-slate-400 italic font-normal text-xs' : ''}`}
                                  >
                                    {sub.title || (isEditMode ? '[Sub-topic.]' : '')}
                                  </span>
                                )}
                                <span
                                  contentEditable={isEditMode}
                                  suppressContentEditableWarning
                                  onBlur={(e) =>
                                    updateSubparagraph(item.originalIndex, subIdx, {
                                      text: e.currentTarget.textContent || '',
                                    })
                                  }
                                  className={`inline ${editableClass} ${!sub.text && isEditMode ? 'text-slate-400 italic text-xs' : ''}`}
                                >
                                  {sub.text || (isEditMode ? 'Enter subparagraph text...' : '')}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 4. SIGNATURE FOOTERS (Only rendered on the final page per AFH 33-337, placed on 5th line below text) */}
                {page.isLastPage && page.signers.length > 0 && (
                  <div className="pt-10 space-y-4 break-inside-avoid text-left">
                    {groupSignersIntoRows(page.signers).map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="grid grid-cols-[305px_1fr_305px] items-start break-inside-avoid text-left"
                      >
                        {/* Left Column (Originator / Junior at Left Margin) */}
                        <div className="flex justify-start">
                          {row.left ? renderSignerBlock(row.left, 'left') : null}
                        </div>

                        {/* Gap Spacer */}
                        <div />

                        {/* Right Column (Senior / Approving official at 4.5" mark) */}
                        <div className="flex justify-end">
                          {row.right ? renderSignerBlock(row.right, 'right') : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. RUNNING FOOTER (Optional Unit Motto - Page numbering is top-right per AFH 33-337) */}
              {doc.mottoFooter && (
                <div className="mt-4 pt-2 border-t-0 flex items-center justify-center text-[11px] shrink-0 select-none">
                  <div
                    contentEditable={isEditMode}
                    suppressContentEditableWarning
                    onBlur={(e) => updateField({ mottoFooter: e.currentTarget.textContent || '' })}
                    className={`font-bold tracking-widest text-center ${editableClass}`}
                    style={{
                      color: '#2b5490',
                      fontFamily: 'Helvetica, Arial, sans-serif',
                    }}
                  >
                    {doc.mottoFooter}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
