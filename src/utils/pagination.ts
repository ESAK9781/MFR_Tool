import { MFRDocument, ParagraphBlock, SubParagraph, SignerBlock } from '../types/mfr';

export interface PageParagraphItem {
  originalIndex: number;
  id: string;
  title: string;
  text: string;
  subparagraphs: {
    subparagraph: SubParagraph;
    originalSubIndex: number;
  }[];
  isContinuation?: boolean;
}

export interface MFRPageData {
  pageNumber: number;
  totalPages: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  paragraphItems: PageParagraphItem[];
  signers: SignerBlock[];
}

/**
 * Estimates line count for text with ~88 characters per line (Times New Roman 12pt with 1-inch margins).
 */
function estimateTextLines(text: string, charsPerLine: number = 88): number {
  if (!text || text.trim().length === 0) return 0;
  return Math.max(1, Math.ceil(text.trim().length / charsPerLine));
}

export interface SignerSlot {
  signer: SignerBlock;
  originalIndex: number;
}

export interface SignerRow {
  left?: SignerSlot;
  right?: SignerSlot;
}

/**
 * Groups signers into rows conforming to Tongue and Quill (AFH 33-337):
 * - Left slot: Junior ranking / Originator (left margin)
 * - Right slot: Senior / Approving official (4.5-inch mark)
 * Adjacent/compatible Left and Right signers form side-by-side dual signature rows.
 */
export function groupSignersIntoRows(signers: SignerBlock[]): SignerRow[] {
  if (!signers || signers.length === 0) return [];

  const rows: SignerRow[] = [];
  let currentLeft: SignerSlot | null = null;
  let currentRight: SignerSlot | null = null;

  for (let i = 0; i < signers.length; i++) {
    const s = signers[i];
    const isLeft = s.position === 'left' || s.isOriginator;

    if (isLeft) {
      if (!currentLeft) {
        currentLeft = { signer: s, originalIndex: i };
      } else {
        rows.push({ left: currentLeft, right: currentRight || undefined });
        currentLeft = { signer: s, originalIndex: i };
        currentRight = null;
      }
    } else {
      if (!currentRight) {
        currentRight = { signer: s, originalIndex: i };
      } else {
        rows.push({ left: currentLeft || undefined, right: currentRight });
        currentLeft = null;
        currentRight = { signer: s, originalIndex: i };
      }
    }

    if (currentLeft && currentRight) {
      rows.push({ left: currentLeft, right: currentRight });
      currentLeft = null;
      currentRight = null;
    }
  }

  if (currentLeft || currentRight) {
    rows.push({ left: currentLeft || undefined, right: currentRight || undefined });
  }

  return rows;
}

/**
 * Splits an MFR document into discrete pages with granular section breaking:
 * Paragraphs and subparagraphs flow across page breaks rather than leaving large empty gaps.
 */
export function paginateMFRDocument(doc: MFRDocument): MFRPageData[] {
  // Page 1 budget: ~32 body lines available space
  // Continuation pages budget: ~44 body lines available space
  // Signer block footprint: ~5 lines per row of signers
  const PAGE_1_CAPACITY = 32;
  const CONTINUATION_PAGE_CAPACITY = 44;
  const signerRowsCount = doc.signers && doc.signers.length > 0 ? groupSignersIntoRows(doc.signers).length : 1;
  const signatureCost = signerRowsCount * 5;

  // 1. Calculate total document lines to see if entire document fits on 1 page
  let totalDocLines = 0;
  doc.paragraphs.forEach((p) => {
    const mainLines = estimateTextLines(`${p.title ? p.title + ' ' : ''}${p.text || ''}`, 88);
    totalDocLines += Math.max(1, mainLines) + 0.8;
    if (p.subparagraphs) {
      p.subparagraphs.forEach((sub) => {
        const subLines = estimateTextLines(`${sub.id} ${sub.title ? sub.title + ' ' : ''}${sub.text || ''}`, 80);
        totalDocLines += Math.max(1, subLines) + 0.4;
      });
    }
  });

  // If the total document easily fits on 1 single page, return a single-page document
  if (totalDocLines + signatureCost <= PAGE_1_CAPACITY + 2) {
    return [
      {
        pageNumber: 1,
        totalPages: 1,
        isFirstPage: true,
        isLastPage: true,
        paragraphItems: doc.paragraphs.map((p, idx) => ({
          originalIndex: idx,
          id: p.id,
          title: p.title,
          text: p.text,
          subparagraphs: (p.subparagraphs || []).map((sub, sIdx) => ({
            subparagraph: sub,
            originalSubIndex: sIdx,
          })),
        })),
        signers: doc.signers,
      },
    ];
  }

  // 2. Multi-page granular flow: Break at paragraphs AND subparagraphs to maximize page utilization
  const pages: {
    items: PageParagraphItem[];
    currentLines: number;
  }[] = [{ items: [], currentLines: 0 }];

  let pageIdx = 0;

  const getCapacity = (pIndex: number) => {
    return pIndex === 0 ? PAGE_1_CAPACITY - (doc.paragraphs.length <= 3 ? signatureCost : 0) : CONTINUATION_PAGE_CAPACITY;
  };

  doc.paragraphs.forEach((p, pIdx) => {
    const mainHeadText = `${p.title ? p.title + ' ' : ''}${p.text || ''}`;
    const mainLines = Math.max(1, estimateTextLines(mainHeadText, 88)) + 0.8;
    const subs = p.subparagraphs || [];

    let currentCap = getCapacity(pageIdx);
    let pageLines = pages[pageIdx].currentLines;

    // Check if the main paragraph header fits on the current page
    // (Ensure at least 3 lines of space so we don't orphan a lonely heading at the very bottom)
    if (pageLines + mainLines > currentCap && pageLines > 0 && (currentCap - pageLines) < 3) {
      // Advance to next page
      pageIdx++;
      pages.push({ items: [], currentLines: 0 });
      currentCap = getCapacity(pageIdx);
      pageLines = 0;
    }

    // Create paragraph entry for this page
    const pageItem: PageParagraphItem = {
      originalIndex: pIdx,
      id: p.id,
      title: p.title,
      text: p.text,
      subparagraphs: [],
      isContinuation: false,
    };
    pages[pageIdx].items.push(pageItem);
    pages[pageIdx].currentLines += mainLines;

    // Now flow subparagraphs one by one
    subs.forEach((sub, sIdx) => {
      const subText = `${sub.id} ${sub.title ? sub.title + ' ' : ''}${sub.text || ''}`;
      const subLines = Math.max(1, estimateTextLines(subText, 80)) + 0.4;

      currentCap = getCapacity(pageIdx);
      pageLines = pages[pageIdx].currentLines;

      // If this subparagraph overflows the current page, split to next page
      if (pageLines + subLines > currentCap && pages[pageIdx].items.length > 0) {
        pageIdx++;
        pages.push({ items: [], currentLines: 0 });

        // Add a continuation entry on the new page
        const contItem: PageParagraphItem = {
          originalIndex: pIdx,
          id: p.id,
          title: p.title,
          text: '', // Main text was already rendered on previous page
          subparagraphs: [],
          isContinuation: true,
        };
        pages[pageIdx].items.push(contItem);
      }

      // Add subparagraph to the active page item
      const activeItem = pages[pageIdx].items[pages[pageIdx].items.length - 1];
      activeItem.subparagraphs.push({
        subparagraph: sub,
        originalSubIndex: sIdx,
      });
      pages[pageIdx].currentLines += subLines;
    });
  });

  // 3. AFH 33-337 Orphan Signature Prevention:
  // "Do not place the signature element on a continuation page by itself. Type at least two lines of text on each continuation page."
  if (pages.length > 1) {
    const lastPage = pages[pages.length - 1];
    const prevPage = pages[pages.length - 2];

    // If the last page has no text items, pull content from previous page
    if (lastPage.items.length === 0 && prevPage.items.length > 0) {
      const lastItemOfPrev = prevPage.items[prevPage.items.length - 1];
      if (lastItemOfPrev.subparagraphs && lastItemOfPrev.subparagraphs.length > 1) {
        const poppedSub = lastItemOfPrev.subparagraphs.pop()!;
        lastPage.items.push({
          originalIndex: lastItemOfPrev.originalIndex,
          id: lastItemOfPrev.id,
          title: lastItemOfPrev.title,
          text: '',
          subparagraphs: [poppedSub],
          isContinuation: true,
        });
      } else if (prevPage.items.length > 1) {
        const poppedPara = prevPage.items.pop()!;
        lastPage.items.push(poppedPara);
      }
    }
  }

  // If the last page has text but the signature block overflows its capacity, spill over with at least 2 lines of text
  const lastPageIdx = pages.length - 1;
  const lastPageCap = lastPageIdx === 0 ? PAGE_1_CAPACITY : CONTINUATION_PAGE_CAPACITY;
  if (pages[lastPageIdx].currentLines + signatureCost > lastPageCap && pages[lastPageIdx].items.length > 0) {
    const currLastPage = pages[lastPageIdx];
    const lastItem = currLastPage.items[currLastPage.items.length - 1];
    let movedItem: PageParagraphItem | null = null;

    if (lastItem.subparagraphs && lastItem.subparagraphs.length > 1) {
      const poppedSub = lastItem.subparagraphs.pop()!;
      movedItem = {
        originalIndex: lastItem.originalIndex,
        id: lastItem.id,
        title: lastItem.title,
        text: '',
        subparagraphs: [poppedSub],
        isContinuation: true,
      };
    } else if (currLastPage.items.length > 1) {
      movedItem = currLastPage.items.pop()!;
    }

    if (movedItem) {
      pages.push({ items: [movedItem], currentLines: 3 });
    }
  }

  // Filter out any accidentally empty pages
  const validPages = pages.filter((p) => p.items.length > 0);
  const finalPages = validPages.length > 0 ? validPages : pages;
  const totalPages = finalPages.length;

  return finalPages.map((page, pNum) => ({
    pageNumber: pNum + 1,
    totalPages,
    isFirstPage: pNum === 0,
    isLastPage: pNum === totalPages - 1,
    paragraphItems: page.items,
    signers: pNum === totalPages - 1 ? doc.signers : [],
  }));
}
