export interface SubParagraph {
  id: string; // e.g. "a.", "b.", "c." or "(1)", "(2)"
  title: string; // Bold topic title, e.g. "Meal Procurement Schedule."
  text: string; // Body of the subparagraph
}

export interface ParagraphBlock {
  id: string; // e.g. "1.", "2.", "3."
  title: string; // Bold uppercase lead-in, e.g. "PURPOSE:", "PROCEDURES:", "AUTHORIZATION:"
  text: string; // Main paragraph body
  subparagraphs: SubParagraph[];
}

export type SignerPosition = 'right' | 'left';
export type SignatureType = 'acrobat_cac' | 'stamped_cac' | 'drawn_signature' | 'wet_blank';

export interface SignerBlock {
  id: string;
  name: string; // Full name, e.g. "JOHN Q. DOE" or "Jane M. Doe"
  rankBranch: string; // Rank & branch, e.g. "Capt, USAF" or "Maj, USAF"
  dutyTitle: string; // Duty title, e.g. "C/Sq First Sergeant, Cadet Squadron 07"
  orgLine: string; // Institution line, e.g. "United States Air Force Academy"
  signatureType?: SignatureType; // Default: 'acrobat_cac' (sign in Acrobat)
  includeDigitalCacBox: boolean; // Retained for backward compatibility
  customTimestamp?: string; // Optional custom DoD timestamp for stamped CAC
  signatureDataUrl?: string; // Base64 PNG for drawn / uploaded wet signature
  position?: SignerPosition; // 'right' for Senior / Approving Official (4.5" mark), 'left' for Originator / Junior Official (left margin) per AFH 33-337
  isOriginator?: boolean; // True if designated as originator/junior ranking official
}

export interface MFRDocument {
  id: string;
  title: string;
  orgTitle: string; // e.g. "DEPARTMENT OF THE AIR FORCE"
  unitLine1: string; // Unit line 1
  unitLine2: string; // Unit line 2 / Location
  dateStr: string; // e.g. "20 August 2026"
  leftSealUrl: string | null;
  rightSealUrl: string | null;
  fromOffice: string; // e.g. "HQ USAF/A1"
  memoFor: string; // e.g. "MEMORANDUM FOR RECORD"
  memoType?: 'mfr' | 'official'; // 'mfr' (no FROM line per AFH 33-337) or 'official' (MEMORANDUM FOR + FROM)
  subject: string; // e.g. "Standard Operational Policy"
  references: string[]; // e.g. ["AFH 33-337", "DAFI 33-360"]
  paragraphs: ParagraphBlock[];
  signers: SignerBlock[];
  mottoFooter: string;
}

export type AIProviderType = 'openai' | 'anthropic' | 'gemini' | 'openrouter' | 'groq' | 'custom';
export type ConnectionMode = 'direct' | 'serverless';

export interface AIProviderConfig {
  provider: AIProviderType;
  apiKey: string;
  model: string;
  customEndpoint?: string; // For Ollama or custom proxies (e.g. http://localhost:11434/v1)
  connectionMode: ConnectionMode; // direct browser vs serverless proxy
  temperature: number;
  maxTokens?: number; // Configurable maximum generation tokens
  systemPromptAdditions?: string;
  redactPII: boolean; // strips emails & phone numbers before sending
}

export interface GenerationRequest {
  roughDraft: string;
  customInstructions?: string;
  currentDoc?: Partial<MFRDocument>;
}

export interface GenerationResponse {
  subject?: string;
  paragraphs: ParagraphBlock[];
}
