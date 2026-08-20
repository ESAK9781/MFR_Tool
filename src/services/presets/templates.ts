import { MFRDocument } from '../../types/mfr';

export interface MFRTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  roughDraftSample: string;
  document: Partial<MFRDocument>;
}

// All previous hardcoded templates have been removed per user specification.
export const TEMPLATES: MFRTemplate[] = [];
