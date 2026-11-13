export const MAX_TEST_DURATION_SECONDS = 420;
export const MAX_TARGET_WPM = 80;

export type TestDuration = 60 | 180 | 300 | 420; // in seconds: 1m, 3m, 5m, 7m

export type ActiveSection = 'standard' | 'custom' | 'progress' | 'guide' | 'about' | 'privacy' | 'terms';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type TypingFontStyle = 'mono' | 'sans' | 'serif' | 'rounded';

export type CertificateTier = 'Novice' | 'Intermediate' | 'Proficient' | 'Advanced' | 'Pro' | 'Master' | 'Grandmaster';

export interface TypingCertificate {
  id: string; // e.g. "TS-2026-X8B2"
  recipientName: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  durationSeconds: number;
  testTitle: string;
  issueDate: string;
  issueTimestamp: number;
  tier: CertificateTier;
  verificationCode: string;
}

export interface PredefinedTest {
  id: string;
  testNumber: number;
  title: string;
  category: string;
  text: string;
  durationSeconds: TestDuration;
  targetWpm?: number;
  difficulty: DifficultyLevel;
}

export interface CustomTest {
  id: string;
  name: string;
  text: string;
  defaultDurationSeconds: number;
  targetWpm: number;
  createdAt: number;
  bestWpm?: number;
  bestAccuracy?: number;
  totalAttempts?: number;
}

export interface TestResult {
  id: string;
  timestamp: number;
  testTitle: string;
  category?: string;
  difficulty?: DifficultyLevel;
  durationSeconds: number;
  timeSpentSeconds: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  totalWords: number;
  correctWords: number;
  errorWords: number;
  marks: number;
  /** Legacy character fields retained for stored result compatibility. */
  totalChars: number;
  correctChars: number;
  errorChars: number;
  targetWpm?: number;
  targetAchieved?: boolean;
  isMatchFailed?: boolean;
  failureReason?: string;
  isCustom?: boolean;
  customTestId?: string;
  isPersonalBest?: boolean;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  fontSize: 'small' | 'medium' | 'large';
  selectedDuration: TestDuration;
  bonusTimeEnabled: boolean;
  backspaceEnabled: boolean;
  backspaceLimit: number | null;
  fontStyle: TypingFontStyle;
}
