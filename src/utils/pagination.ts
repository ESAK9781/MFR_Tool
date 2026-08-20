import { MFRDocument, ParagraphBlock, SignerBlock } from '../types/mfr';

export interface MFRPageData {
  pageNumber: number;
  totalPages: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  paragraphs: {
    paragraph: ParagraphBlock;
    originalIndex: number;
  }[];
  signers: SignerBlock[];
}

/**
 * Estimates text height/lines to accurately split MFR content across standard 8.5" x 11" pages
 * following AFH 33-337 Tongue and Quill guidelines.
 */
function estimateParagraphLines(p: ParagraphBlock): number {
  let lines = 0;
  // Paragraph title + text lines (~80 chars per line in 12pt Times New Roman with 1in margins)
  const fullText = `${p.title || ''} ${p.text || ''}`.trim();
  lines += Math.max(1, Math.ceil(fullText.length / 82));
  lines += 1; // Spacing after paragraph

  // Add subparagraphs
  if (p.subparagraphs && p.subparagraphs.length > 0) {
    for (const sub of p.subparagraphs) {
      const subText = `${sub.id} ${sub.title || ''} ${sub.text || ''}`.trim();
      lines += Math.max(1, Math.ceil(subText.length / 75));
      lines += 0.5; // Subparagraph spacing
    }
  }

  return lines;
}

/**
 * Splits an MFR document into discrete, beautifully formatted 8.5" x 11" pages.
 */
export function paginateMFRDocument(doc: MFRDocument): MFRPageData[] {
  // Page 1 budget: ~22-26 lines of body space (due to letterhead, seals, date, memo block, references)
  // Continuation pages budget: ~40-44 lines of body space
  // Signature block cost: ~10 lines
  const PAGE_1_CAPACITY = 22;
  const CONTINUATION_PAGE_CAPACITY = 40;
  const SIGNATURE_COST = (doc.signers && doc.signers.length > 0) ? (doc.signers.length * 6 + 4) : 6;

  const pages: {
    paragraphs: { paragraph: ParagraphBlock; originalIndex: number }[];
    estimatedLines: number;
  }[] = [
    { paragraphs: [], estimatedLines: 0 },
  ];

  let currentPageIdx = 0;

  doc.paragraphs.forEach((p, idx) => {
    const pLines = estimateParagraphLines(p);
    const capacity = currentPageIdx === 0 ? PAGE_1_CAPACITY : CONTINUATION_PAGE_CAPACITY;
    const currentLines = pages[currentPageIdx].estimatedLines;

    // Check if adding this paragraph exceeds page capacity (and current page is not empty)
    if (currentLines + pLines > capacity && pages[currentPageIdx].paragraphs.length > 0) {
      // Start a new page
      currentPageIdx++;
      pages.push({ paragraphs: [], estimatedLines: 0 });
    }

    pages[currentPageIdx].paragraphs.push({ paragraph: p, originalIndex: idx });
    pages[currentPageIdx].estimatedLines += pLines;
  });

  // Check if signatures fit on the last page or need a dedicated continuation page (preventing orphan signatures)
  const lastPageCapacity = currentPageIdx === 0 ? PAGE_1_CAPACITY : CONTINUATION_PAGE_CAPACITY;
  const lastPageLines = pages[currentPageIdx].estimatedLines;

  let needExtraPageForSignatures = false;
  if (lastPageLines + SIGNATURE_COST > lastPageCapacity + 4 && pages[currentPageIdx].paragraphs.length > 1) {
    // If the last page is overly crowded, move the last paragraph with the signature to maintain at least 2 lines of text
    const lastP = pages[currentPageIdx].paragraphs.pop();
    if (lastP) {
      currentPageIdx++;
      pages.push({ paragraphs: [lastP], estimatedLines: estimateParagraphLines(lastP.paragraph) });
    }
  }

  const totalPages = pages.length;

  return pages.map((page, pIdx) => ({
    pageNumber: pIdx + 1,
    totalPages,
    isFirstPage: pIdx === 0,
    isLastPage: pIdx === totalPages - 1,
    paragraphs: page.paragraphs,
    signers: pIdx === totalPages - 1 ? doc.signers : [],
  }));
}
