import { MFRDocument } from '../../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../../utils/formatters';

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
  doc.signers.forEach((signer) => {
    if (signer.includeDigitalCacBox) {
      text += `    [Digitally signed by ${formatCacName(signer.name)} Date: ${signer.customTimestamp || timestamp}]\n`;
    }
    text += `    ${signer.name.toUpperCase()}, ${signer.rankBranch}\n`;
    text += `    ${signer.dutyTitle}\n`;
    text += `    ${signer.orgLine}\n\n`;
  });

  text += `\n${doc.mottoFooter}\n`;
  return text;
}

export async function copyDocumentToClipboard(doc: MFRDocument): Promise<void> {
  const plainText = formatDocAsPlainText(doc);
  await navigator.clipboard.writeText(plainText);
}
