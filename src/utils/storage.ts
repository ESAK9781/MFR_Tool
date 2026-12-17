import { AIProviderConfig, AIProviderType, ConnectionMode, MFRDocument } from '../types/mfr';
import { getFormattedMilitaryDate } from './formatters';
import { getCookie, setCookie, deleteCookie, clearAllCookies } from './cookies';

const STORAGE_KEYS = {
  ACTIVE_PROVIDER: 'mfr_active_provider_v4',
  PROVIDERS_SETTINGS: 'mfr_providers_settings_v4',
  PROVIDER_KEY_COOKIE_PREFIX: 'mfr_ai_key_v4',
  AI_GLOBAL_SETTINGS: 'mfr_ai_global_settings_v4',
  LETTERHEAD_COOKIE: 'mfr_letterhead_prefs_v3',
  CURRENT_DOC: 'mfr_current_doc_v3',
  ROUGH_DRAFT: 'mfr_rough_draft_v3',
  CUSTOM_INSTRUCTIONS: 'mfr_custom_instructions_v3',
  DARK_MODE: 'mfr_dark_mode_v3',
};

export interface SingleProviderSettings {
  apiKey: string;
  model: string;
  customEndpoint?: string;
  maxTokens?: number;
  temperature?: number;
}

export type AllProvidersMap = Record<AIProviderType, SingleProviderSettings>;

export const DEFAULT_PROVIDER_SETTINGS: AllProvidersMap = {
  openai: {
    apiKey: '',
    model: 'gpt-4o',
    customEndpoint: '',
    maxTokens: 4500,
    temperature: 0.2,
  },
  anthropic: {
    apiKey: '',
    model: 'claude-3-7-sonnet-20250219',
    customEndpoint: '',
    maxTokens: 4500,
    temperature: 0.2,
  },
  gemini: {
    apiKey: '',
    model: 'gemini-2.0-flash',
    customEndpoint: '',
    maxTokens: 4500,
    temperature: 0.2,
  },
  openrouter: {
    apiKey: '',
    model: 'openai/gpt-4o',
    customEndpoint: '',
    maxTokens: 4500,
    temperature: 0.2,
  },
  groq: {
    apiKey: '',
    model: 'llama-3.3-70b-versatile',
    customEndpoint: '',
    maxTokens: 4500,
    temperature: 0.2,
  },
  custom: {
    apiKey: '',
    model: 'llama3.2',
    customEndpoint: 'http://localhost:11434/v1/chat/completions',
    maxTokens: 4500,
    temperature: 0.2,
  },
};

export interface LetterheadPreferences {
  orgTitle?: string;
  unitLine1?: string;
  unitLine2?: string;
  fromOffice?: string;
  memoType?: 'mfr' | 'official';
  leftSealUrl?: string | null;
  rightSealUrl?: string | null;
  mottoFooter?: string;
}

export const DEFAULT_MAX_TOKENS: Record<AIProviderType, number> = {
  openai: 4500,
  anthropic: 4500,
  gemini: 4500,
  openrouter: 4500,
  groq: 4500,
  custom: 4500,
};

export const DEFAULT_AI_CONFIG: AIProviderConfig = {
  provider: 'openai',
  apiKey: '',
  model: 'gpt-4o',
  customEndpoint: '',
  connectionMode: 'direct',
  temperature: 0.2,
  maxTokens: 4500,
  systemPromptAdditions: '',
  redactPII: false,
};

/**
 * Validates that an API key matches expected format/prefix for a provider.
 * Prevents contaminated keys (e.g. OpenAI sk- keys saved under Groq/Gemini) from polluting other services.
 */
export function isValidKeyForProvider(provider: AIProviderType, key: string): boolean {
  if (!key || typeof key !== 'string') return true;
  const trimmed = key.trim();
  if (!trimmed) return true;

  if (provider === 'groq') {
    // Groq keys start with gsk_
    if (
      trimmed.startsWith('sk-proj-') ||
      trimmed.startsWith('sk-ant-') ||
      trimmed.startsWith('AIzaSy') ||
      trimmed.startsWith('sk-or-')
    ) {
      return false;
    }
  } else if (provider === 'gemini') {
    // Gemini keys start with AIza
    if (trimmed.startsWith('sk-') || trimmed.startsWith('gsk_')) {
      return false;
    }
  } else if (provider === 'anthropic') {
    // Anthropic keys start with sk-ant-
    if (
      trimmed.startsWith('sk-proj-') ||
      trimmed.startsWith('gsk_') ||
      trimmed.startsWith('AIzaSy') ||
      trimmed.startsWith('sk-or-')
    ) {
      return false;
    }
  } else if (provider === 'openai') {
    // OpenAI keys start with sk- or sk-proj-
    if (
      trimmed.startsWith('sk-ant-') ||
      trimmed.startsWith('gsk_') ||
      trimmed.startsWith('AIzaSy') ||
      trimmed.startsWith('sk-or-')
    ) {
      return false;
    }
  } else if (provider === 'openrouter') {
    // OpenRouter keys start with sk-or-
    if (
      trimmed.startsWith('sk-ant-') ||
      trimmed.startsWith('gsk_') ||
      trimmed.startsWith('AIzaSy') ||
      trimmed.startsWith('sk-proj-')
    ) {
      return false;
    }
  } else if (provider === 'custom') {
    // Local / Ollama / Custom endpoints never use official vendor API keys
    if (
      trimmed.startsWith('sk-proj-') ||
      trimmed.startsWith('sk-ant-') ||
      trimmed.startsWith('gsk_') ||
      trimmed.startsWith('AIzaSy') ||
      trimmed.startsWith('sk-or-')
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Loads all provider settings separately, preserving keys and options per service.
 */
export function loadAllProviderSettings(): AllProvidersMap {
  const result: AllProvidersMap = {
    openai: { ...DEFAULT_PROVIDER_SETTINGS.openai },
    anthropic: { ...DEFAULT_PROVIDER_SETTINGS.anthropic },
    gemini: { ...DEFAULT_PROVIDER_SETTINGS.gemini },
    openrouter: { ...DEFAULT_PROVIDER_SETTINGS.openrouter },
    groq: { ...DEFAULT_PROVIDER_SETTINGS.groq },
    custom: { ...DEFAULT_PROVIDER_SETTINGS.custom },
  };

  // 1. Try reading saved provider settings map from localStorage
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PROVIDERS_SETTINGS);
    if (saved) {
      const parsed = JSON.parse(saved);
      (Object.keys(result) as AIProviderType[]).forEach((p) => {
        if (parsed[p]) {
          result[p] = { ...result[p], ...parsed[p] };
        }
      });
    }
  } catch (e) {
    console.error('Failed to load provider settings from localStorage', e);
  }

  // 2. Load provider-specific API keys strictly from isolated v4 cookies
  (Object.keys(result) as AIProviderType[]).forEach((p) => {
    try {
      const cookieKey = getCookie(`${STORAGE_KEYS.PROVIDER_KEY_COOKIE_PREFIX}_${p}`);
      if (cookieKey !== null && cookieKey !== undefined && cookieKey !== '') {
        if (isValidKeyForProvider(p, cookieKey)) {
          result[p].apiKey = cookieKey;
        } else {
          // Delete contaminated cookie from legacy cross-provider pollution
          deleteCookie(`${STORAGE_KEYS.PROVIDER_KEY_COOKIE_PREFIX}_${p}`);
        }
      }
    } catch {}

    // Verify localStorage key as well
    if (!isValidKeyForProvider(p, result[p].apiKey)) {
      result[p].apiKey = '';
    }

    // Clean up any legacy v3 cookies
    try {
      deleteCookie(`mfr_ai_apikey_v3_${p}`);
      deleteCookie(`mfr_ai_key_${p}`);
    } catch {}
  });

  // Clean up dangerous legacy shared cookies to prevent bleeding across providers
  try {
    deleteCookie('mfr_ai_apikey_v3');
    deleteCookie('mfr_ai_apikey');
  } catch {}

  return result;
}

/**
 * Saves all provider settings to isolated localStorage and isolated per-provider cookies.
 */
export function saveAllProviderSettings(
  allProviders: AllProvidersMap,
  activeProvider: AIProviderType,
  globalSettings?: {
    connectionMode?: ConnectionMode;
    redactPII?: boolean;
    systemPromptAdditions?: string;
  }
): void {
  // 1. Save all providers map to localStorage
  try {
    localStorage.setItem(STORAGE_KEYS.PROVIDERS_SETTINGS, JSON.stringify(allProviders));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PROVIDER, activeProvider);
    if (globalSettings) {
      localStorage.setItem(STORAGE_KEYS.AI_GLOBAL_SETTINGS, JSON.stringify(globalSettings));
    }
  } catch (e) {
    console.error('Failed to save provider settings to localStorage', e);
  }

  // 2. Save each provider's API key into its own isolated cookie
  (Object.keys(allProviders) as AIProviderType[]).forEach((p) => {
    try {
      const key = allProviders[p]?.apiKey || '';
      const cookieName = `${STORAGE_KEYS.PROVIDER_KEY_COOKIE_PREFIX}_${p}`;
      if (key) {
        setCookie(cookieName, key, 90);
      } else {
        deleteCookie(cookieName);
      }
    } catch (e) {
      console.error(`Failed to save cookie for provider ${p}`, e);
    }
  });
}

/**
 * Clears all cached AI API keys, provider settings, and AI cookies completely.
 */
export function clearAllAICredentials(): void {
  try {
    // 1. Delete all AI localStorage keys
    localStorage.removeItem(STORAGE_KEYS.PROVIDERS_SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROVIDER);
    localStorage.removeItem(STORAGE_KEYS.AI_GLOBAL_SETTINGS);
    localStorage.removeItem('mfr_ai_config_v4');
    localStorage.removeItem('mfr_ai_config_v3');
    localStorage.removeItem('mfr_ai_config_v2');
    localStorage.removeItem('mfr_ai_config');
    localStorage.removeItem('mfr_provider_configs_v3');

    // 2. Delete all provider-specific and legacy cookies
    const providers: AIProviderType[] = ['openai', 'anthropic', 'gemini', 'openrouter', 'groq', 'custom'];
    providers.forEach((p) => {
      deleteCookie(`mfr_ai_key_v4_${p}`);
      deleteCookie(`mfr_ai_key_v3_${p}`);
      deleteCookie(`mfr_ai_apikey_v3_${p}`);
      deleteCookie(`mfr_ai_key_${p}`);
      deleteCookie(`mfr_ai_apikey_${p}`);
    });
    deleteCookie('mfr_ai_apikey_v3');
    deleteCookie('mfr_ai_apikey');
    deleteCookie('mfr_ai_key_v4');

    // Also scan all document cookies and delete any starting with mfr_ai or mfr_provider
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const eqPos = cookie.indexOf('=');
      const name = (eqPos > -1 ? cookie.substring(0, eqPos) : cookie).trim();
      if (name.startsWith('mfr_ai') || name.startsWith('mfr_provider')) {
        deleteCookie(name);
      }
    }
  } catch (e) {
    console.error('Failed to clear AI credentials', e);
  }
}

/**
 * Clears all of this tool's persistent data: its localStorage/sessionStorage keys and cookies.
 */
export function clearAllPersistentData(): void {
  try {
    clearAllAICredentials();
    deleteCookie(STORAGE_KEYS.LETTERHEAD_COOKIE);
    deleteCookie('mfr_letterhead_prefs_v3');
    deleteCookie('mfr_letterhead_prefs_v2');
    deleteCookie('mfr_letterhead_prefs');
    localStorage.removeItem(STORAGE_KEYS.LETTERHEAD_COOKIE);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_DOC);
    localStorage.removeItem(STORAGE_KEYS.ROUGH_DRAFT);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_INSTRUCTIONS);
    // The new MFR Studio (esak9781.github.io/mfr-studio) shares this origin's storage under
    // `mfr.` keys, so only this tool's own `mfr_` keys are removed.
    for (const store of [localStorage, sessionStorage]) {
      Object.keys(store)
        .filter((key) => key.startsWith('mfr_'))
        .forEach((key) => store.removeItem(key));
    }
    clearAllCookies();
  } catch (e) {
    console.error('Failed to clear persistent data', e);
  }
}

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
 * Saves letterhead and seal preferences to cookies and localStorage
 */
export function saveLetterheadPreferences(prefs: LetterheadPreferences): void {
  try {
    setCookie(STORAGE_KEYS.LETTERHEAD_COOKIE, JSON.stringify(prefs), 90);
    localStorage.setItem(STORAGE_KEYS.LETTERHEAD_COOKIE, JSON.stringify(prefs));
  } catch (e) {
    console.error('Failed to save letterhead preferences', e);
  }
}

/**
 * Creates a pristine blank MFR document with empty letterhead and seals
 */
export function getCleanBlankDocument(): MFRDocument {
  return {
    id: `mfr-${Date.now()}`,
    title: 'MEMORANDUM FOR RECORD',
    orgTitle: '',
    unitLine1: '',
    unitLine2: '',
    dateStr: getFormattedMilitaryDate(new Date()),
    leftSealUrl: null,
    rightSealUrl: null,
    fromOffice: '',
    memoFor: 'MEMORANDUM FOR RECORD',
    memoType: 'mfr',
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
        signatureType: 'acrobat_cac',
        includeDigitalCacBox: true,
        position: 'right',
        isOriginator: false,
      },
    ],
    mottoFooter: '',
  };
}

/**
 * Creates default USAF blank MFR document structure
 */
export function getDefaultDocument(): MFRDocument {
  const cachedPrefs = loadLetterheadPreferences();

  return {
    id: `mfr-${Date.now()}`,
    title: 'MEMORANDUM FOR RECORD',
    orgTitle: cachedPrefs.orgTitle !== undefined ? cachedPrefs.orgTitle : '',
    unitLine1: cachedPrefs.unitLine1 !== undefined ? cachedPrefs.unitLine1 : '',
    unitLine2: cachedPrefs.unitLine2 !== undefined ? cachedPrefs.unitLine2 : '',
    dateStr: getFormattedMilitaryDate(new Date()),
    leftSealUrl: cachedPrefs.leftSealUrl !== undefined ? cachedPrefs.leftSealUrl : null,
    rightSealUrl: cachedPrefs.rightSealUrl !== undefined ? cachedPrefs.rightSealUrl : null,
    fromOffice: cachedPrefs.fromOffice !== undefined ? cachedPrefs.fromOffice : '',
    memoFor: cachedPrefs.memoType === 'official' ? (cachedPrefs.fromOffice ? 'MEMORANDUM FOR' : 'MEMORANDUM FOR RECORD') : 'MEMORANDUM FOR RECORD',
    memoType: cachedPrefs.memoType || 'mfr',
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
        signatureType: 'acrobat_cac',
        includeDigitalCacBox: true,
        position: 'right',
        isOriginator: false,
      },
    ],
    mottoFooter: cachedPrefs.mottoFooter !== undefined ? cachedPrefs.mottoFooter : '',
  };
}

/**
 * Loads AI configuration for the active provider with completely isolated settings.
 */
export function loadAIConfig(): AIProviderConfig {
  const allProviders = loadAllProviderSettings();

  let activeProvider: AIProviderType = 'openai';
  try {
    const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROVIDER) as AIProviderType;
    if (savedActive && allProviders[savedActive]) {
      activeProvider = savedActive;
    }
  } catch {}

  let globalSettings: {
    connectionMode?: ConnectionMode;
    redactPII?: boolean;
    systemPromptAdditions?: string;
  } = {
    connectionMode: 'direct',
    redactPII: false,
    systemPromptAdditions: '',
  };

  try {
    const savedGlobals = localStorage.getItem(STORAGE_KEYS.AI_GLOBAL_SETTINGS);
    if (savedGlobals) {
      globalSettings = { ...globalSettings, ...JSON.parse(savedGlobals) };
    }
  } catch {}

  const activeSettings = allProviders[activeProvider] || DEFAULT_PROVIDER_SETTINGS[activeProvider];

  return {
    provider: activeProvider,
    apiKey: activeSettings.apiKey || '',
    model: activeSettings.model || DEFAULT_PROVIDER_SETTINGS[activeProvider].model,
    customEndpoint: activeSettings.customEndpoint,
    maxTokens: activeSettings.maxTokens ?? DEFAULT_MAX_TOKENS[activeProvider] ?? 4500,
    temperature: activeSettings.temperature ?? 0.2,
    connectionMode: globalSettings.connectionMode || 'direct',
    redactPII: Boolean(globalSettings.redactPII),
    systemPromptAdditions: globalSettings.systemPromptAdditions || '',
  };
}

/**
 * Saves AI configuration into the isolated per-provider slot and updates active provider.
 */
export function saveAIConfig(config: AIProviderConfig): void {
  const allProviders = loadAllProviderSettings();

  // Update active provider's specific settings
  allProviders[config.provider] = {
    apiKey: config.apiKey,
    model: config.model,
    customEndpoint: config.customEndpoint,
    maxTokens: config.maxTokens,
    temperature: config.temperature,
  };

  saveAllProviderSettings(allProviders, config.provider, {
    connectionMode: config.connectionMode,
    redactPII: config.redactPII,
    systemPromptAdditions: config.systemPromptAdditions,
  });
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
      if (parsed.memoType === undefined) {
        parsed.memoType = (parsed.fromOffice && !parsed.memoFor?.includes('RECORD')) ? 'official' : 'mfr';
      }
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
      memoType: doc.memoType,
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
