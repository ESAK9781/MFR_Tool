import { MFRDocument } from '../../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../../utils/formatters';
import { groupSignersIntoRows } from '../../utils/pagination';

export function formatDocAsPlainText(doc: MFRDocument): string {
  let text = '';
  text += `${doc.orgTitle}\n`;
  text += `${doc.unitLine1}\n`;
  text += `${doc.unitLine2}\n\n`;
  text += `${doc.dateStr}\n\n`;
  text += `${doc.memoFor || 'MEMORANDUM FOR RECORD'}\n\n`;
  text += `FROM:  ${doc.fromOffice}\n`;
  text += `SUBJECT:  ${doc.subject}\n`;
  if (doc.references && doc.references.length > 0) {
    text += `References:  ${doc.references.join(', ')}\n`;
  }
  text += '\n';

  doc.paragraphs.forEach((p) => {
    const numPrefix = doc.paragraphs.length > 1 ? `${p.id} ` : '';
    const titlePrefix = p.title ? `${p.title} ` : '';
    text += `${numPrefix}${titlePrefix}${p.text}\n\n`;

    p.subparagraphs.forEach((sub) => {
      const subTitle = sub.title ? `${sub.title} ` : '';
      text += `    ${sub.id} ${subTitle}${sub.text}\n\n`;
    });
  });

  const timestamp = getDoDCacTimestamp();
  const rows = groupSignersIntoRows(doc.signers);
  const RIGHT_INDENT = '                                        '; // 40 spaces ~4.5"

  rows.forEach((row) => {
    const getSigLabel = (s: any) => {
      const type = s.signatureType || (s.includeDigitalCacBox ? 'stamped_cac' : 'acrobat_cac');
      if (type === 'stamped_cac') {
        return `[Digitally signed by ${formatCacName(s.name)} Date: ${s.customTimestamp || timestamp}]`;
      }
      if (type === 'acrobat_cac') {
        return `[Adobe Acrobat CAC Signature Field: ${formatCacName(s.name)}]`;
      }
      if (type === 'drawn_signature') {
        return `[Handwritten Signature: ${s.name || 'Signer'}]`;
      }
      return ''; // wet_blank
    };

    if (row.left && row.right) {
      const l = row.left.signer;
      const r = row.right.signer;
      const pad = (s: string, len: number = 42) => s.padEnd(len, ' ');

      const leftSig = getSigLabel(l);
      const rightSig = getSigLabel(r);
      if (leftSig || rightSig) {
        text += `${pad(leftSig)}${rightSig}\n`;
      }
      const leftName = `${l.name.toUpperCase()}${l.rankBranch ? ', ' + l.rankBranch : ''}`;
      const rightName = `${r.name.toUpperCase()}${r.rankBranch ? ', ' + r.rankBranch : ''}`;
      text += `${pad(leftName)}${rightName}\n`;
      text += `${pad(l.dutyTitle || '')}${r.dutyTitle || ''}\n`;
      text += `${pad(l.orgLine || '')}${r.orgLine || ''}\n\n`;
    } else if (row.left) {
      const l = row.left.signer;
      const sig = getSigLabel(l);
      if (sig) text += `${sig}\n`;
      text += `${l.name.toUpperCase()}${l.rankBranch ? ', ' + l.rankBranch : ''}\n`;
      if (l.dutyTitle) text += `${l.dutyTitle}\n`;
      if (l.orgLine) text += `${l.orgLine}\n`;
      text += '\n';
    } else if (row.right) {
      const r = row.right.signer;
      const sig = getSigLabel(r);
      if (sig) text += `${RIGHT_INDENT}${sig}\n`;
      text += `${RIGHT_INDENT}${r.name.toUpperCase()}${r.rankBranch ? ', ' + r.rankBranch : ''}\n`;
      if (r.dutyTitle) text += `${RIGHT_INDENT}${r.dutyTitle}\n`;
      if (r.orgLine) text += `${RIGHT_INDENT}${r.orgLine}\n`;
      text += '\n';
    }
  });

  text += `\n${doc.mottoFooter}\n`;
  return text;
}

export async function copyDocumentToClipboard(doc: MFRDocument): Promise<void> {
  const plainText = formatDocAsPlainText(doc);
  await navigator.clipboard.writeText(plainText);
}
