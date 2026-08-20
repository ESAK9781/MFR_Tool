import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { MFRDocument } from '../../types/mfr';

/**
 * Triggers native high-fidelity browser print dialog formatted for 8.5x11 letter
 */
export function printDocument(): void {
  window.print();
}

/**
 * Captures the preview DOM element and compiles a high-resolution PDF download
 */
export async function downloadPdfFromElement(elementId: string, filename: string = 'USAF_MFR_Document.pdf'): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found for PDF export.`);
  }

  // Create canvas with high scale for crisp vector-like text
  const canvas = await html2canvas(element, {
    scale: 2.5,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
  });

  const imgData = canvas.toDataURL('image/png');
  
  // Standard US Letter dimensions in mm: 215.9 x 279.4 (8.5" x 11")
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const pageHeightPx = (canvasWidth / pdfWidth) * pdfHeight;

  let renderedHeight = 0;
  let pageIndex = 0;

  while (renderedHeight < canvasHeight) {
    if (pageIndex > 0) {
      pdf.addPage();
    }

    const currentCanvas = document.createElement('canvas');
    currentCanvas.width = canvasWidth;
    currentCanvas.height = Math.min(pageHeightPx, canvasHeight - renderedHeight);

    const ctx = currentCanvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(
        canvas,
        0,
        renderedHeight,
        canvasWidth,
        currentCanvas.height,
        0,
        0,
        canvasWidth,
        currentCanvas.height
      );
    }

    const pageImgData = currentCanvas.toDataURL('image/png');
    const imgHeightMm = (currentCanvas.height * pdfWidth) / canvasWidth;

    pdf.addImage(pageImgData, 'PNG', 0, 0, pdfWidth, imgHeightMm);

    renderedHeight += pageHeightPx;
    pageIndex++;
  }

  pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}
