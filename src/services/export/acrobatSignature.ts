import { PDFDocument, PDFName, PDFDict, PDFArray, PDFHexString, PDFNumber } from 'pdf-lib';
import { MFRDocument } from '../../types/mfr';
import { groupSignersIntoRows } from '../../utils/pagination';

/**
 * Injects ISO 32000-1 compliant AcroForm Digital Signature widgets (/FT /Sig)
 * into the exported PDF document at exact coordinates corresponding to the signer blocks.
 *
 * When opened in Adobe Acrobat or Acrobat Reader:
 * - Acrobat displays interactive clickable digital signature boxes.
 * - The user can click to sign using their physical DoD CAC card & PKI certificate.
 */
export async function injectAcrobatSignatureFields(
  pdfBytes: Uint8Array,
  doc: MFRDocument
): Promise<Uint8Array> {
  try {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pages = pdfDoc.getPages();
    if (pages.length === 0) return pdfBytes;

    const lastPage = pages[pages.length - 1];

    // Group signers into rows conforming to Tongue and Quill
    const rows = groupSignersIntoRows(doc.signers);
    if (rows.length === 0) return pdfBytes;

    // Ensure AcroForm dictionary exists in the document catalog
    let acroForm = pdfDoc.catalog.lookup(PDFName.of('AcroForm'), PDFDict);
    if (!acroForm) {
      acroForm = pdfDoc.context.obj({
        Fields: [],
        SigFlags: 3, // 1 (SignaturesExist) | 2 (AppendOnly)
      });
      pdfDoc.catalog.set(PDFName.of('AcroForm'), acroForm);
    } else {
      acroForm.set(PDFName.of('SigFlags'), PDFNumber.of(3));
    }

    let fields = acroForm.lookup(PDFName.of('Fields'), PDFArray);
    if (!fields) {
      fields = pdfDoc.context.obj([]);
      acroForm.set(PDFName.of('Fields'), fields);
    }

    // Coordinates in PDF points (72 DPI, origin at bottom-left)
    // 816px width maps to 612pt: ratio = 612 / 816 = 0.75
    const leftMargin = 67.5; // 90px * 0.75
    const colWidth = 228.75; // 305px * 0.75
    const rightColX = 315.75; // (90 + 331)px * 0.75
    const sigBoxHeight = 36;

    const totalRows = rows.length;
    let sigFieldCount = 0;

    rows.forEach((row, rIdx) => {
      // Row 0 is the topmost signature row, (totalRows - 1) is the bottommost
      const rowOffsetFromBottom = 75 + (totalRows - 1 - rIdx) * 78;
      const sigY = rowOffsetFromBottom + 36; // Position directly on the signature line

      const addFieldForSigner = (
        slot: { signer: any; originalIndex: number },
        isLeft: boolean
      ) => {
        const s = slot.signer;
        // Default to 'acrobat_cac' if not explicitly set
        const sigType = s.signatureType || (s.includeDigitalCacBox ? 'stamped_cac' : 'acrobat_cac');

        if (sigType !== 'acrobat_cac') {
          return; // Pre-stamped or drawn signatures are already visually rasterized
        }

        sigFieldCount++;
        const x = isLeft ? leftMargin : rightColX;
        const fieldName = isLeft
          ? `Signature_Originator_${slot.originalIndex + 1}`
          : `Signature_Approver_${slot.originalIndex + 1}`;

        const sigAnnot = pdfDoc.context.obj({
          Type: 'Annot',
          Subtype: 'Widget',
          FT: 'Sig',
          T: PDFHexString.fromText(fieldName),
          Rect: [x, sigY, x + colWidth, sigY + sigBoxHeight],
          F: 4, // Flag 4 = Printable in Adobe Acrobat
          P: lastPage.ref,
        });

        const sigAnnotRef = pdfDoc.context.register(sigAnnot);
        lastPage.node.addAnnot(sigAnnotRef);
        fields.push(sigAnnotRef);
      };

      if (row.left) {
        addFieldForSigner(row.left, true);
      }
      if (row.right) {
        addFieldForSigner(row.right, false);
      }
    });

    if (sigFieldCount === 0) {
      return pdfBytes;
    }

    return await pdfDoc.save();
  } catch (error) {
    console.error('Failed to inject interactive Acrobat signature fields:', error);
    return pdfBytes; // Gracefully fallback to base PDF
  }
}
