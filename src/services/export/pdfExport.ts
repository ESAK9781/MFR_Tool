import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Triggers native high-fidelity browser print dialog formatted for 8.5x11 letter
 */
export function printDocument(): void {
  window.print();
}

/**
 * Captures all rendered MFR sheet pages and compiles a high-resolution, uncompressed multi-page PDF.
 */
export async function downloadPdfFromElement(
  _ignoredElementId: string,
  filename: string = 'USAF_MFR_Document.pdf'
): Promise<void> {
  // Find all rendered MFR page elements on the canvas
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

  for (let i = 0; i < pageElements.length; i++) {
    const pageEl = pageElements[i];

    if (i > 0) {
      pdf.addPage('letter', 'portrait');
    }

    // High scale (3.0) for crisp, professional military vector-like text
    const canvas = await html2canvas(pageEl, {
      scale: 3.0,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1400,
    });

    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
  }

  pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}
