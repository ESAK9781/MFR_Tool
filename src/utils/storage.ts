import { AIProviderConfig, MFRDocument } from '../types/mfr';
import { getFormattedMilitaryDate } from './formatters';
import { getCookie, setCookie } from './cookies';

const STORAGE_KEYS = {
  AI_CONFIG: 'mfr_ai_config_v3',
  API_KEY_COOKIE: 'mfr_ai_apikey_v3',
  CURRENT_DOC: 'mfr_current_doc_v3',
  ROUGH_DRAFT: 'mfr_rough_draft_v3',
  CUSTOM_INSTRUCTIONS: 'mfr_custom_instructions_v3',
  DARK_MODE: 'mfr_dark_mode_v3',
};

export const DEFAULT_AI_CONFIG: AIProviderConfig = {
  provider: 'openai',
  apiKey: '',
  model: 'gpt-4o',
  customEndpoint: '',
  connectionMode: 'direct',
  temperature: 0.2,
  systemPromptAdditions: '',
  redactPII: false,
};

/**
 * Returns a clean, standard, unpopulated USAF Memorandum For Record structure.
 * Zero example inputs or personal/unit text.
 */
export function getDefaultDocument(): MFRDocument {
  return {
    id: 'doc-' + Date.now(),
    title: 'Memorandum For Record',
    orgTitle: 'DEPARTMENT OF THE AIR FORCE',
    unitLine1: '',
    unitLine2: '',
    dateStr: getFormattedMilitaryDate(),
    leftSealUrl: './seals/DAF_Stamp.png',
    rightSealUrl: null,
    fromOffice: '',
    memoFor: 'MEMORANDUM FOR RECORD',
    subject: '',
    references: [],
    paragraphs: [
      {
        id: '1.',
        title: 'PURPOSE:',
        text: '',
        subparagraphs: [],
      },
    ],
    signers: [
      {
        id: 'sig-1',
        name: '',
        rankBranch: '',
        dutyTitle: '',
        orgLine: '',
        includeDigitalCacBox: true,
      },
    ],
    mottoFooter: '',
  };
}

/**
 * Loads AI configuration, prioritizing cookie cache for the API key.
 */
export function loadAIConfig(): AIProviderConfig {
  let config = { ...DEFAULT_AI_CONFIG };

  // 1. Try reading configuration from localStorage
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.AI_CONFIG);
    if (saved) {
      config = { ...config, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load AI config from localStorage', e);
  }

  // 2. Check for cookie-cached API key (both current provider and global key)
  try {
    const cookieKey = getCookie(`${STORAGE_KEYS.API_KEY_COOKIE}_${config.provider}`) || getCookie(STORAGE_KEYS.API_KEY_COOKIE);
    if (cookieKey) {
      config.apiKey = cookieKey;
    }
  } catch (e) {
    console.error('Failed to load API key from cookie', e);
  }

  return config;
}

/**
 * Saves AI configuration, caching the API key in persistent browser cookies.
 */
export function saveAIConfig(config: AIProviderConfig): void {
  // Save to localStorage
  try {
    localStorage.setItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save AI config to localStorage', e);
  }

  // Cache API key in cookie with 90-day persistence
  try {
    if (config.apiKey) {
      setCookie(`${STORAGE_KEYS.API_KEY_COOKIE}_${config.provider}`, config.apiKey, 90);
      setCookie(STORAGE_KEYS.API_KEY_COOKIE, config.apiKey, 90);
    }
  } catch (e) {
    console.error('Failed to save API key cookie', e);
  }
}

export function loadSavedDocument(): MFRDocument {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_DOC);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load document from localStorage', e);
  }
  return getDefaultDocument();
}

export function saveCurrentDocument(doc: MFRDocument): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_DOC, JSON.stringify(doc));
  } catch (e) {
    console.error('Failed to save document', e);
  }
}

export function loadRoughDraft(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.ROUGH_DRAFT) || '';
  } catch {
    return '';
  }
}

export function saveRoughDraft(draft: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ROUGH_DRAFT, draft);
  } catch (e) {
    console.error('Failed to save draft', e);
  }
}

export function loadCustomInstructions(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.CUSTOM_INSTRUCTIONS) || '';
  } catch {
    return '';
  }
}

export function saveCustomInstructions(instructions: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_INSTRUCTIONS, instructions);
  } catch (e) {
    console.error('Failed to save instructions', e);
  }
}
