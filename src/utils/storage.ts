import {
  DEFAULT_PREFERENCES,
  type AppPreferences,
  type NewsletterRecord,
} from '../types';

const NEWSLETTERS_KEY = 'letterly_ai_newsletters_v1';
const GENERATED_COUNT_KEY = 'letterly_ai_generated_count_v1';
const PREFERENCES_KEY = 'letterly_ai_preferences_v1';

export function loadNewsletters(): NewsletterRecord[] {
  try {
    const raw = localStorage.getItem(NEWSLETTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as NewsletterRecord[];
  } catch {
    return [];
  }
}

export function saveNewsletters(items: NewsletterRecord[]): void {
  try {
    localStorage.setItem(NEWSLETTERS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadGeneratedCount(): number {
  try {
    const raw = localStorage.getItem(GENERATED_COUNT_KEY);
    if (!raw) return 0;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function saveGeneratedCount(count: number): void {
  try {
    localStorage.setItem(GENERATED_COUNT_KEY, String(Math.max(0, count)));
  } catch {
    // Ignore storage errors
  }
}

export function loadPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function clearWorkspaceData(): void {
  try {
    localStorage.removeItem(NEWSLETTERS_KEY);
    localStorage.removeItem(GENERATED_COUNT_KEY);
  } catch {
    // Ignore storage errors
  }
}
