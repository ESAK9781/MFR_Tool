import { PDFDocument, PDFName, PDFDict, PDFArray, PDFString, PDFNumber } from 'pdf-lib';
import { MFRDocument } from '../../types/mfr';
import { groupSignersIntoRows } from '../../utils/pagination';

export interface AcrobatSigFieldCoord {
  fieldName: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pageIndex?: number;
}

/**
 * Injects ISO 32000-1 compliant AcroForm Digital Signature fields (/FT /Sig)
 * directly into the PDF document for Adobe Acrobat / Acrobat Reader CAC signing.
 */
export async function injectAcrobatSignatureFields(
  pdfBytes: Uint8Array,
  docOrCoords: MFRDocument | AcrobatSigFieldCoord[]
): Promise<Uint8Array> {
  try {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pages = pdfDoc.getPages();
    if (pages.length === 0) return pdfBytes;

    const lastPage = pages[pages.length - 1];

    // 1. Remove jsPDF default OpenAction to prevent Acrobat deprecated actions warnings
    pdfDoc.catalog.delete(PDFName.of('OpenAction'));

    // 2. Ensure AcroForm dictionary exists in the document catalog with SigFlags 3
    const acroFormRefOrDict = pdfDoc.catalog.get(PDFName.of('AcroForm'));
    let acroForm: PDFDict;

    if (!acroFormRefOrDict) {
      acroForm = pdfDoc.context.obj({
        Fields: [],
        SigFlags: 3, // 1 (SignaturesExist) | 2 (AppendOnly)
      });
      const acroFormRef = pdfDoc.context.register(acroForm);
      pdfDoc.catalog.set(PDFName.of('AcroForm'), acroFormRef);
    } else {
      acroForm = pdfDoc.context.lookup(acroFormRefOrDict, PDFDict);
      acroForm.set(PDFName.of('SigFlags'), PDFNumber.of(3));
    }

    // 2. Ensure Fields array exists in AcroForm
    let fields = pdfDoc.context.lookup(acroForm.get(PDFName.of('Fields')), PDFArray);
    if (!fields) {
      fields = pdfDoc.context.obj([]);
      acroForm.set(PDFName.of('Fields'), fields);
    }

    let coordsToAdd: AcrobatSigFieldCoord[] = [];

    if (Array.isArray(docOrCoords)) {
      coordsToAdd = docOrCoords;
    } else {
      // Calculate coordinates from document structure as fallback
      const doc = docOrCoords;
      const rows = groupSignersIntoRows(doc.signers);
      const leftMargin = 67.5; // 90px * 0.75
      const colWidth = 150; // 200px * 0.75 (compact 3/4 length)
      const rightColX = 315.75; // (90 + 331)px * 0.75
      const sigBoxHeight = 28.5; // 38px * 0.75
      const totalRows = rows.length;

      rows.forEach((row, rIdx) => {
        const rowOffsetFromBottom = 75 + (totalRows - 1 - rIdx) * 78;
        const sigY = rowOffsetFromBottom + 36;

        if (row.left) {
          const s = row.left.signer;
          const sigType = s.signatureType || (s.includeDigitalCacBox ? 'stamped_cac' : 'acrobat_cac');
          if (sigType === 'acrobat_cac') {
            coordsToAdd.push({
              fieldName: `Signature_Originator_${row.left.originalIndex + 1}`,
              x: leftMargin,
              y: sigY,
              width: colWidth,
              height: sigBoxHeight,
              pageIndex: pages.length - 1,
            });
          }
        }

        if (row.right) {
          const s = row.right.signer;
          const sigType = s.signatureType || (s.includeDigitalCacBox ? 'stamped_cac' : 'acrobat_cac');
          if (sigType === 'acrobat_cac') {
            coordsToAdd.push({
              fieldName: `Signature_Approver_${row.right.originalIndex + 1}`,
              x: rightColX,
              y: sigY,
              width: colWidth,
              height: sigBoxHeight,
              pageIndex: pages.length - 1,
            });
          }
        }
      });
    }

    if (coordsToAdd.length === 0) {
      return pdfBytes;
    }

    // 3. Inject each signature widget into the target page
    coordsToAdd.forEach((coord, idx) => {
      const pageIdx =
        coord.pageIndex !== undefined && coord.pageIndex < pages.length
          ? coord.pageIndex
          : pages.length - 1;
      const targetPage = pages[pageIdx];

      const minX = coord.x;
      const minY = coord.y;
      const maxX = coord.x + coord.width;
      const maxY = coord.y + coord.height;

      const sigAnnot = pdfDoc.context.obj({
        Type: 'Annot',
        Subtype: 'Widget',
        FT: 'Sig',
        T: PDFString.of(coord.fieldName || `Signature_${idx + 1}`),
        Rect: [minX, minY, maxX, maxY],
        F: 4, // Flag 4 = Printable in Adobe Acrobat
        P: targetPage.ref,
      });

      const sigAnnotRef = pdfDoc.context.register(sigAnnot);
      targetPage.node.addAnnot(sigAnnotRef);
      fields.push(sigAnnotRef);
    });

    return await pdfDoc.save();
  } catch (error) {
    console.error('Failed to inject interactive Acrobat signature fields:', error);
    return pdfBytes;
  }
}
