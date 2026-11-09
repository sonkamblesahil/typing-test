import { TestDuration } from '../types';

export const DURATION_OPTIONS: { value: TestDuration; label: string }[] = [
  { value: 60, label: '1 min' },
  { value: 180, label: '3 min' },
  { value: 300, label: '5 min' },
  { value: 420, label: '7 min' },
];

export const isTestDuration = (value: unknown): value is TestDuration =>
  typeof value === 'number' &&
  DURATION_OPTIONS.some((option) => option.value === value);

/**
 * Calculates 1/3 extra bonus time so practice and tests are not strictly cut off.
 */
export function getBonusSeconds(durationSeconds: number): number {
  return Math.max(1, Math.round(durationSeconds / 3));
}

export function getRelaxedDurationSeconds(durationSeconds: number): number {
  return durationSeconds + getBonusSeconds(durationSeconds);
}

export function getDurationLabel(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  return `${mins} min`;
}

export function formatTimeRemaining(secondsRemaining: number): string {
  const clamped = Math.max(0, Math.floor(secondsRemaining));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Word-based WPM calculation.
 * WPM = correct words / elapsed minutes
 */
export function countMatchingChars(reference: string, actual: string): number {
  const lookaheadLimit = 32;
  const matchRunLength = 2;
  let referenceIndex = 0;
  let actualIndex = 0;
  let matches = 0;

  const hasMatchingRun = (
    firstReferenceIndex: number,
    firstActualIndex: number,
  ): boolean => {
    for (let offset = 0; offset < matchRunLength; offset++) {
      if (
        reference[firstReferenceIndex + offset] !==
        actual[firstActualIndex + offset]
      ) {
        return false;
      }
    }
    return true;
  };

  while (actualIndex < actual.length && referenceIndex < reference.length) {
    if (actual[actualIndex] === reference[referenceIndex]) {
      matches++;
      actualIndex++;
      referenceIndex++;
      continue;
    }

    let referenceResyncOffset = -1;
    let actualResyncOffset = -1;

    for (
      let offset = 1;
      offset <= lookaheadLimit && referenceIndex + offset < reference.length;
      offset++
    ) {
      if (hasMatchingRun(referenceIndex + offset, actualIndex)) {
        referenceResyncOffset = offset;
        break;
      }
    }

    for (
      let offset = 1;
      offset <= lookaheadLimit && actualIndex + offset < actual.length;
      offset++
    ) {
      if (hasMatchingRun(referenceIndex, actualIndex + offset)) {
        actualResyncOffset = offset;
        break;
      }
    }

    if (
      actualResyncOffset !== -1 &&
      (referenceResyncOffset === -1 ||
        actualResyncOffset < referenceResyncOffset)
    ) {
      actualIndex += actualResyncOffset;
    } else if (referenceResyncOffset !== -1) {
      referenceIndex += referenceResyncOffset;
    } else {
      actualIndex++;
      referenceIndex++;
    }
  }

  return matches;
}

export function calculateWPM(correctWords: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0 || correctWords <= 0) return 0;
  const elapsedMinutes = elapsedSeconds / 60;
  return Math.max(0, Math.round(correctWords / elapsedMinutes));
}

/**
 * Net WPM using the international five-keystroke standard.
 * `correctCharacters` should include spaces and punctuation that match the
 * reference text at the same position.
 */
export function calculateCharacterWPM(
  correctCharacters: number,
  elapsedSeconds: number,
): number {
  if (elapsedSeconds <= 0 || correctCharacters <= 0) return 0;
  const elapsedMinutes = elapsedSeconds / 60;
  return Math.max(0, Math.round((correctCharacters / 5) / elapsedMinutes));
}

/**
 * Raw WPM Calculation: total typed words / elapsed minutes
 */
export function calculateRawWPM(totalTypedWords: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0 || totalTypedWords <= 0) return 0;
  const elapsedMinutes = elapsedSeconds / 60;
  return Math.max(0, Math.round(totalTypedWords / elapsedMinutes));
}

/**
 * Word accuracy: (correct words / total typed words) * 100
 */
export function calculateAccuracy(correctWords: number, totalTypedWords: number): number {
  if (totalTypedWords <= 0) return 100;
  const accuracy = (correctWords / totalTypedWords) * 100;
  return Math.max(0, Math.min(100, Math.round(accuracy * 10) / 10)); // 1 decimal place or rounded
}

/**
 * Clean Date formatting for history and records
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (isToday) {
    return `Today, ${timeStr}`;
  }
  if (isYesterday) {
    return `Yesterday, ${timeStr}`;
  }
  return `${date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} · ${timeStr}`;
}
