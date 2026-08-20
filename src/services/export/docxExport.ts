import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  AlignmentType,
  WidthType,
  BorderStyle,
} from 'docx';
import { saveAs } from 'file-saver';
import { MFRDocument } from '../../types/mfr';
import { formatCacName, getDoDCacTimestamp } from '../../utils/formatters';

export async function exportToDocx(doc: MFRDocument): Promise<void> {
  const blueColor = '2B5490';
  const grayColor = '444444';

  const docChildren: (Paragraph | Table)[] = [];

  // Header Table (Department Title & Subtitles)
  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: doc.orgTitle,
          bold: true,
          font: 'Helvetica',
          size: 23, // 11.5pt
          color: blueColor,
        }),
      ],
    })
  );

  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: doc.unitLine1,
          bold: true,
          font: 'Helvetica',
          size: 19, // 9.5pt
          color: blueColor,
        }),
      ],
    })
  );

  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: doc.unitLine2,
          bold: true,
          font: 'Helvetica',
          size: 19, // 9.5pt
          color: blueColor,
        }),
      ],
    })
  );

  // Date (Right-aligned)
  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 280 },
      children: [
        new TextRun({
          text: doc.dateStr,
          font: 'Times New Roman',
          size: 22, // 11pt
        }),
      ],
    })
  );

  // MEMORANDUM FOR RECORD
  docChildren.push(
    new Paragraph({
      spacing: { after: 160 },
      children: [
        new TextRun({
          text: doc.memoFor || 'MEMORANDUM FOR RECORD',
          font: 'Times New Roman',
          size: 22,
          bold: true,
        }),
      ],
    })
  );

  // FROM:
  docChildren.push(
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: 'FROM:  ',
          font: 'Times New Roman',
          size: 22,
          bold: true,
        }),
        new TextRun({
          text: doc.fromOffice,
          font: 'Times New Roman',
          size: 22,
        }),
      ],
    })
  );

  // SUBJECT:
  docChildren.push(
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: 'SUBJECT:  ',
          font: 'Times New Roman',
          size: 22,
          bold: true,
        }),
        new TextRun({
          text: doc.subject,
          font: 'Times New Roman',
          size: 22,
        }),
      ],
    })
  );

  // References: (if any)
  if (doc.references && doc.references.length > 0) {
    docChildren.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: 'References:  ',
            font: 'Times New Roman',
            size: 22,
            bold: true,
          }),
          new TextRun({
            text: doc.references.join(', '),
            font: 'Times New Roman',
            size: 22,
          }),
        ],
      })
    );
  }

  // Paragraphs & Subparagraphs
  doc.paragraphs.forEach((p, idx) => {
    const numPrefix = doc.paragraphs.length > 1 ? `${p.id} ` : '';
    const titlePrefix = p.title ? `${p.title} ` : '';

    docChildren.push(
      new Paragraph({
        spacing: { before: 160, after: 120 },
        alignment: AlignmentType.JUSTIFIED,
        children: [
          ...(numPrefix ? [new TextRun({ text: numPrefix, bold: true, font: 'Times New Roman', size: 22 })] : []),
          ...(titlePrefix ? [new TextRun({ text: titlePrefix, bold: true, font: 'Times New Roman', size: 22 })] : []),
          new TextRun({ text: p.text, font: 'Times New Roman', size: 22 }),
        ],
      })
    );

    // Subparagraphs
    p.subparagraphs.forEach((sub) => {
      const subTitlePrefix = sub.title ? `${sub.title} ` : '';
      docChildren.push(
        new Paragraph({
          indent: { left: 720 }, // 0.5 inch / 24pt
          spacing: { before: 80, after: 80 },
          alignment: AlignmentType.JUSTIFIED,
          children: [
            new TextRun({ text: `${sub.id} `, bold: true, font: 'Times New Roman', size: 22 }),
            ...(subTitlePrefix ? [new TextRun({ text: subTitlePrefix, bold: true, font: 'Times New Roman', size: 22 })] : []),
            new TextRun({ text: sub.text, font: 'Times New Roman', size: 22 }),
          ],
        })
      );
    });
  });

  // Signer Blocks
  docChildren.push(
    new Paragraph({
      spacing: { before: 360, after: 120 },
      children: [],
    })
  );

  const sigTimestamp = getDoDCacTimestamp();

  for (const signer of doc.signers) {
    const cleanCac = formatCacName(signer.name);
    const rightColElements: Paragraph[] = [];

    if (signer.includeDigitalCacBox) {
      rightColElements.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: `Digitally signed by\n${cleanCac}\nDate: ${signer.customTimestamp || sigTimestamp}`,
              font: 'Helvetica',
              size: 15, // 7.5pt
              color: grayColor,
            }),
          ],
        })
      );
    } else {
      rightColElements.push(
        new Paragraph({
          spacing: { before: 480, after: 40 },
          children: [],
        })
      );
    }

    rightColElements.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `${signer.name.toUpperCase()}, ${signer.rankBranch}`,
            font: 'Times New Roman',
            size: 21,
          }),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: signer.dutyTitle,
            font: 'Times New Roman',
            size: 21,
          }),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: signer.orgLine,
            font: 'Times New Roman',
            size: 21,
          }),
        ],
      })
    );

    const sigTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.NONE },
        bottom: { style: BorderStyle.NONE },
        left: { style: BorderStyle.NONE },
        right: { style: BorderStyle.NONE },
        insideHorizontal: { style: BorderStyle.NONE },
        insideVertical: { style: BorderStyle.NONE },
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [new Paragraph({})],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: rightColElements,
            }),
          ],
        }),
      ],
    });

    docChildren.push(sigTable);
  }

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1152, // 0.8 inch
              bottom: 1152,
              left: 1440, // 1.0 inch
              right: 1440,
            },
          },
        },
        children: docChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  const cleanFilename = (doc.subject || 'MFR_Document').replace(/[^a-zA-Z0-9_-]/g, '_');
  saveAs(blob, `${cleanFilename}.docx`);
}
