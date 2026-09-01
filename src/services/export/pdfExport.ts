import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';
import { MFRDocument } from '../../types/mfr';
import { injectAcrobatSignatureFields } from './acrobatSignature';

/**
 * Triggers native high-fidelity browser print dialog formatted for 8.5x11 letter
 */
export function printDocument(): void {
  window.print();
}

/**
 * Converts the live preview sheet pages directly to an official high-resolution PDF document,
 * and attaches ISO 32000-1 AcroForm Digital Signature fields for any signers configured with 'acrobat_cac'.
 */
export async function downloadPdfFromElement(
  _ignoredElementId: string,
  filename: string = 'USAF_MFR_Document.pdf',
  doc?: MFRDocument
): Promise<void> {
  const pagesContainer = document.getElementById('mfr-pages-container');
  const pageElements = document.querySelectorAll<HTMLElement>('.mfr-sheet-page');

  if (!pageElements || pageElements.length === 0) {
    throw new Error('No MFR document pages found to export.');
  }

  // Standard US Letter dimensions in mm: 215.9 x 279.4 (8.5" x 11")
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
    compress: true,
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  // Temporarily reset container zoom scale so html2canvas captures at exact 1:1 preview geometry
  const originalTransform = pagesContainer ? pagesContainer.style.transform : '';
  if (pagesContainer) {
    pagesContainer.style.transform = 'none';
  }

  try {
    // 1. Measure exact Acrobat signature field coordinates on the last page using offset traversal
    // (Guarantees immunity to CSS zoom transforms, scrolling, and viewport differences)
    const sigCoords: { fieldName: string; x: number; y: number; width: number; height: number; pageIndex?: number }[] = [];
    const lastPageEl = pageElements[pageElements.length - 1];
    if (lastPageEl) {
      const pageScaleX = 612 / (lastPageEl.offsetWidth || 816);
      const pageScaleY = 792 / (lastPageEl.offsetHeight || 1056);
      const pageHeightPx = lastPageEl.offsetHeight || 1056;

      const sigElements = lastPageEl.querySelectorAll<HTMLElement>('.mfr-acrobat-sig-field');
      sigElements.forEach((el, idx) => {
        let topPx = 0;
        let leftPx = 0;
        let curr: HTMLElement | null = el;
        while (curr && curr !== lastPageEl) {
          topPx += curr.offsetTop;
          leftPx += curr.offsetLeft;
          curr = curr.offsetParent as HTMLElement;
        }

        const widthPx = el.offsetWidth || 305;
        const heightPx = el.offsetHeight || 48;

        const x = leftPx * pageScaleX;
        const width = widthPx * pageScaleX * 0.75; // 3/4 standard block length
        const height = heightPx * pageScaleY;
        const y = (pageHeightPx - topPx - heightPx) * pageScaleY;

        const fieldName = el.getAttribute('data-signer-name') || `Signature_${idx + 1}`;

        sigCoords.push({
          fieldName,
          x,
          y,
          width,
          height,
          pageIndex: pageElements.length - 1,
        });
      });
    }

    for (let i = 0; i < pageElements.length; i++) {
      const pageEl = pageElements[i];

      if (i > 0) {
        pdf.addPage('letter', 'portrait');
      }

      // High-resolution canvas capture directly from the live preview DOM
      const canvas = await html2canvas(pageEl, {
        scale: 2.0, // 2x for sharp 300DPI-like crisp vector appearance
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        windowWidth: 1200,
        onclone: (clonedDoc) => {
          // Remove edit highlights and contenteditable in the exported PDF snapshot
          clonedDoc.querySelectorAll('[contenteditable]').forEach((el) => {
            el.removeAttribute('contenteditable');
          });
          clonedDoc.querySelectorAll('.hover\\:bg-blue-50\\/90').forEach((el) => {
            el.classList.remove(
              'hover:bg-blue-50/90',
              'focus:bg-blue-50/90',
              'focus:outline-none',
              'focus:ring-1',
              'focus:ring-blue-400'
            );
          });
          // Ensure acrobat signature slot is completely empty and transparent so no flat text/borders are rasterized
          clonedDoc.querySelectorAll('.mfr-acrobat-sig-field').forEach((el) => {
            (el as HTMLElement).innerHTML = '';
            (el as HTMLElement).style.border = 'none';
            (el as HTMLElement).style.background = 'transparent';
          });
        },
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    }

    const cleanFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;

    const rawArrayBuffer = pdf.output('arraybuffer');
    let finalPdfBytes: Uint8Array = new Uint8Array(rawArrayBuffer);

    if (sigCoords.length > 0) {
      finalPdfBytes = await injectAcrobatSignatureFields(finalPdfBytes, sigCoords);
    } else if (doc) {
      finalPdfBytes = await injectAcrobatSignatureFields(finalPdfBytes, doc);
    }

    const blob = new Blob([finalPdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    saveAs(blob, cleanFilename);
  } finally {
    // Restore the user's preview zoom transform
    if (pagesContainer) {
      pagesContainer.style.transform = originalTransform;
    }
  }
}
