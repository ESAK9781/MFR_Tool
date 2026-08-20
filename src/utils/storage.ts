import { AIProviderConfig, MFRDocument } from '../types/mfr';
import { getFormattedMilitaryDate } from './formatters';
import { getCookie, setCookie } from './cookies';

const STORAGE_KEYS = {
  AI_CONFIG: 'mfr_ai_config_v3',
  API_KEY_COOKIE: 'mfr_ai_apikey_v3',
  LETTERHEAD_COOKIE: 'mfr_letterhead_prefs_v3',
  CURRENT_DOC: 'mfr_current_doc_v3',
  ROUGH_DRAFT: 'mfr_rough_draft_v3',
  CUSTOM_INSTRUCTIONS: 'mfr_custom_instructions_v3',
  DARK_MODE: 'mfr_dark_mode_v3',
};

export interface LetterheadPreferences {
  orgTitle?: string;
  unitLine1?: string;
  unitLine2?: string;
  fromOffice?: string;
  leftSealUrl?: string | null;
  rightSealUrl?: string | null;
  mottoFooter?: string;
}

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
 * Loads letterhead and seal preferences from cookies / localStorage
 */
export function loadLetterheadPreferences(): LetterheadPreferences {
  try {
    // 1. Try reading from cookie first
    const cookieData = getCookie(STORAGE_KEYS.LETTERHEAD_COOKIE);
    if (cookieData) {
      return JSON.parse(cookieData);
    }
  } catch (e) {
    console.error('Failed to parse letterhead cookie', e);
  }

  try {
    // 2. Fallback to localStorage
    const localData = localStorage.getItem(STORAGE_KEYS.LETTERHEAD_COOKIE);
    if (localData) {
      return JSON.parse(localData);
    }
  } catch (e) {
    console.error('Failed to parse letterhead localStorage', e);
  }

  return {};
}

/**
 * Caches letterhead and seal preferences in cookies (90 days) and localStorage
 */
export function saveLetterheadPreferences(prefs: LetterheadPreferences): void {
  try {
    const serialized = JSON.stringify(prefs);
    setCookie(STORAGE_KEYS.LETTERHEAD_COOKIE, serialized, 90);
    localStorage.setItem(STORAGE_KEYS.LETTERHEAD_COOKIE, serialized);
  } catch (e) {
    console.error('Failed to save letterhead preferences to cookies', e);
  }
}

/**
 * Returns a clean USAF Memorandum For Record structure, populated with cached unit letterhead & seals if available.
 */
export function getDefaultDocument(): MFRDocument {
  const cachedPrefs = loadLetterheadPreferences();

  return {
    id: 'doc-' + Date.now(),
    title: 'Memorandum For Record',
    orgTitle: cachedPrefs.orgTitle !== undefined ? cachedPrefs.orgTitle : 'DEPARTMENT OF THE AIR FORCE',
    unitLine1: cachedPrefs.unitLine1 !== undefined ? cachedPrefs.unitLine1 : '',
    unitLine2: cachedPrefs.unitLine2 !== undefined ? cachedPrefs.unitLine2 : '',
    dateStr: getFormattedMilitaryDate(),
    leftSealUrl: cachedPrefs.leftSealUrl !== undefined ? cachedPrefs.leftSealUrl : './seals/DAF_Stamp.png',
    rightSealUrl: cachedPrefs.rightSealUrl !== undefined ? cachedPrefs.rightSealUrl : null,
    fromOffice: cachedPrefs.fromOffice !== undefined ? cachedPrefs.fromOffice : '',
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
    mottoFooter: cachedPrefs.mottoFooter !== undefined ? cachedPrefs.mottoFooter : '',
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
  try {
    localStorage.setItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save AI config to localStorage', e);
  }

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
      const parsed: MFRDocument = JSON.parse(saved);
      // Merge in cached letterhead if fields are missing
      const cachedPrefs = loadLetterheadPreferences();
      if (!parsed.orgTitle && cachedPrefs.orgTitle) parsed.orgTitle = cachedPrefs.orgTitle;
      if (!parsed.unitLine1 && cachedPrefs.unitLine1) parsed.unitLine1 = cachedPrefs.unitLine1;
      if (!parsed.unitLine2 && cachedPrefs.unitLine2) parsed.unitLine2 = cachedPrefs.unitLine2;
      if (!parsed.fromOffice && cachedPrefs.fromOffice) parsed.fromOffice = cachedPrefs.fromOffice;
      if (parsed.leftSealUrl === undefined && cachedPrefs.leftSealUrl !== undefined) parsed.leftSealUrl = cachedPrefs.leftSealUrl;
      if (parsed.rightSealUrl === undefined && cachedPrefs.rightSealUrl !== undefined) parsed.rightSealUrl = cachedPrefs.rightSealUrl;
      if (!parsed.mottoFooter && cachedPrefs.mottoFooter) parsed.mottoFooter = cachedPrefs.mottoFooter;
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load document from localStorage', e);
  }
  return getDefaultDocument();
}

export function saveCurrentDocument(doc: MFRDocument): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_DOC, JSON.stringify(doc));
    
    // Automatically cache letterhead & seals preferences to cookies
    saveLetterheadPreferences({
      orgTitle: doc.orgTitle,
      unitLine1: doc.unitLine1,
      unitLine2: doc.unitLine2,
      fromOffice: doc.fromOffice,
      leftSealUrl: doc.leftSealUrl,
      rightSealUrl: doc.rightSealUrl,
      mottoFooter: doc.mottoFooter,
    });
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
