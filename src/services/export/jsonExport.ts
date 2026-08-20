import { saveAs } from 'file-saver';
import { MFRDocument } from '../../types/mfr';

export function exportProjectToJson(doc: MFRDocument, roughDraft: string = ''): void {
  const payload = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    roughDraft,
    document: doc,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const cleanTitle = (doc.subject || 'mfr_project').replace(/[^a-zA-Z0-9_-]/g, '_');
  saveAs(blob, `${cleanTitle}.mfr.json`);
}

export function importProjectFromJson(file: File): Promise<{ document: MFRDocument; roughDraft?: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);
        if (!parsed.document) {
          throw new Error('Invalid project file: missing "document" property.');
        }
        resolve({
          document: parsed.document,
          roughDraft: parsed.roughDraft,
        });
      } catch (err: any) {
        reject(new Error(`Failed to import project file: ${err.message}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}
