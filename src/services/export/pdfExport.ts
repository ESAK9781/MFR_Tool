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
        },
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    }

    const cleanFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;

    const rawArrayBuffer = pdf.output('arraybuffer');
    let finalPdfBytes: Uint8Array = new Uint8Array(rawArrayBuffer);

    if (doc) {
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
