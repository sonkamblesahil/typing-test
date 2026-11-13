import {
  MAX_TEST_DURATION_SECONDS,
  MAX_TARGET_WPM,
  TestResult,
  CustomTest,
  TestDuration,
  UserSettings,
  TypingCertificate,
} from '../types';
import { isTestDuration } from './calculations';

const STORAGE_KEYS = {
  HISTORY: 'typing_speed_test_history_v2',
  CUSTOM_TESTS: 'typing_speed_test_custom_tests_v2',
  SETTINGS: 'typing_speed_test_settings_v2',
  CERTIFICATES: 'typing_speed_test_certificates_v1',
  RECIPIENT_NAME: 'typing_speed_test_recipient_name',
  ACTIVITY_DATES: 'typing_speed_test_activity_dates_v1',
};

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  soundEnabled: false,
  fontSize: 'medium',
  selectedDuration: 300, // 5 min default
  bonusTimeEnabled: true,
  backspaceEnabled: true,
  backspaceLimit: null,
  fontStyle: 'mono',
};

// Initial sample custom tests if none exist
const INITIAL_CUSTOM_TESTS: CustomTest[] = [
  {
    id: 'custom_sample_1',
    name: 'Speed Milestone Practice',
    text: 'Success in typing is not just about raw fingers moving fast; it is about rhythm, consistency, and maintaining high accuracy without straining your hands. Practice breathing evenly as you hit each key smoothly.',
    defaultDurationSeconds: 60,
    targetWpm: 60,
    createdAt: Date.now() - 86400000,
    bestWpm: undefined,
    bestAccuracy: undefined,
    totalAttempts: 0,
  }
];

export function getStoredSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const selectedDuration =
      isTestDuration(parsed.selectedDuration) &&
      parsed.selectedDuration <= MAX_TEST_DURATION_SECONDS
        ? parsed.selectedDuration
        : DEFAULT_SETTINGS.selectedDuration;
    const backspaceLimit =
      parsed.backspaceLimit === null
        ? null
        : Number(parsed.backspaceLimit);

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      selectedDuration,
      backspaceEnabled: parsed.backspaceEnabled !== false,
      backspaceLimit:
        Number.isInteger(backspaceLimit) &&
        backspaceLimit >= 0 &&
        backspaceLimit <= 9999
          ? backspaceLimit
          : null,
      fontStyle: ['mono', 'sans', 'serif', 'rounded'].includes(parsed.fontStyle)
        ? parsed.fontStyle
        : DEFAULT_SETTINGS.fontStyle,
    };
  } catch (e) {
    console.warn('Failed to load settings from localStorage:', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings to localStorage:', e);
  }
}

export function getCustomTests(): CustomTest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_TESTS);
    if (!raw) {
      // Save initial defaults
      localStorage.setItem(STORAGE_KEYS.CUSTOM_TESTS, JSON.stringify(INITIAL_CUSTOM_TESTS));
      return INITIAL_CUSTOM_TESTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_CUSTOM_TESTS;

    const filtered = parsed.filter(
      (test) =>
        typeof test?.targetWpm === 'number' &&
        test.targetWpm <= MAX_TARGET_WPM,
    );
    if (filtered.length !== parsed.length) {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_TESTS, JSON.stringify(filtered));
    }
    return filtered;
  } catch (e) {
    console.warn('Failed to load custom tests from localStorage:', e);
    return INITIAL_CUSTOM_TESTS;
  }
}

export function saveCustomTest(newTest: CustomTest): CustomTest[] {
  try {
    const current = getCustomTests();
    const updated = [newTest, ...current.filter(t => t.id !== newTest.id)];
    localStorage.setItem(STORAGE_KEYS.CUSTOM_TESTS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('Failed to save custom test:', e);
    return getCustomTests();
  }
}

export function deleteCustomTest(id: string): CustomTest[] {
  try {
    const current = getCustomTests();
    const updated = current.filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_TESTS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('Failed to delete custom test:', e);
    return getCustomTests();
  }
}

export function updateCustomTestStats(id: string, wpm: number, accuracy: number): void {
  try {
    const current = getCustomTests();
    const updated = current.map(test => {
      if (test.id === id) {
        const isBetterWpm = !test.bestWpm || wpm > test.bestWpm;
        return {
          ...test,
          bestWpm: isBetterWpm ? wpm : test.bestWpm,
          bestAccuracy: isBetterWpm ? accuracy : test.bestAccuracy,
          totalAttempts: (test.totalAttempts || 0) + 1,
        };
      }
      return test;
    });
    localStorage.setItem(STORAGE_KEYS.CUSTOM_TESTS, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to update custom test stats:', e);
  }
}

export function getStoredHistory(): TestResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    
    // Deduplicate history entries by ID to ensure unique keys
    const seen = new Set<string>();
    const unique: TestResult[] = [];
    for (const item of parsed) {
      if (
        item &&
        item.id &&
        item.durationSeconds <= MAX_TEST_DURATION_SECONDS &&
        (item.targetWpm ?? 0) <= MAX_TARGET_WPM &&
        item.wpm <= MAX_TARGET_WPM &&
        !seen.has(item.id)
      ) {
        seen.add(item.id);
        unique.push(item);
      }
    }
    if (unique.length !== parsed.length) {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(unique));
    }
    return unique;
  } catch (e) {
    console.warn('Failed to load test history from localStorage:', e);
    return [];
  }
}

export function getStoredActivityDates(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVITY_DATES);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : [];
  } catch (e) {
    console.warn('Failed to load activity dates:', e);
    return [];
  }
}

export function recordTypingActivity(timestamp = Date.now()): void {
  try {
    const date = new Date(timestamp);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const dates = new Set(getStoredActivityDates());
    dates.add(key);
    localStorage.setItem(STORAGE_KEYS.ACTIVITY_DATES, JSON.stringify([...dates]));
  } catch (e) {
    console.warn('Failed to record typing activity:', e);
  }
}

export function saveStoredHistory(result: TestResult): TestResult[] {
  try {
    const current = getStoredHistory();
    // Prevent duplicate entries of the exact same result ID
    const updated = [result, ...current.filter((r) => r.id !== result.id)];
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));

    // If it's a custom test, update stats
    if (result.isCustom && result.customTestId) {
      updateCustomTestStats(result.customTestId, result.wpm, result.accuracy);
    }

    return updated;
  } catch (e) {
    console.warn('Failed to save test result:', e);
    return getStoredHistory();
  }
}

export function getStoredCertificates(): TypingCertificate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CERTIFICATES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('Failed to load certificates from localStorage:', e);
    return [];
  }
}

export function saveStoredCertificate(cert: TypingCertificate): TypingCertificate[] {
  try {
    const current = getStoredCertificates();
    const updated = [cert, ...current.filter((c) => c.id !== cert.id)];
    localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('Failed to save certificate:', e);
    return getStoredCertificates();
  }
}

export function deleteStoredCertificate(id: string): TypingCertificate[] {
  try {
    const current = getStoredCertificates();
    const updated = current.filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('Failed to delete certificate:', e);
    return getStoredCertificates();
  }
}

export function getSavedRecipientName(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.RECIPIENT_NAME) || '';
  } catch {
    return '';
  }
}

export function saveRecipientName(name: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RECIPIENT_NAME, name.trim());
  } catch {
    // ignore
  }
}

export function clearAllTypingData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_TESTS);
    localStorage.removeItem(STORAGE_KEYS.CERTIFICATES);
    localStorage.removeItem(STORAGE_KEYS.ACTIVITY_DATES);
  } catch (e) {
    console.warn('Failed to clear data:', e);
  }
}
