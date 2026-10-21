/**
 * Intelligent character normalization and alignment algorithm for typing tests.
 * Resolves desynchronization when users omit punctuation, type extra spaces,
 * or use smart quotes/dashes on modern keyboards.
 */

export function normalizeChar(ch: string): string {
  if (!ch) return '';
  // Normalize smart single quotes and apostrophes
  if (ch === '’' || ch === '‘' || ch === '`' || ch === '´') return "'";
  // Normalize smart double quotes
  if (ch === '“' || ch === '”' || ch === '«' || ch === '»') return '"';
  // Normalize dashes (em-dash, en-dash, minus)
  if (ch === '—' || ch === '–' || ch === '−') return '-';
  // Normalize whitespace (non-breaking spaces, newlines, tabs)
  if (ch === '\u00A0' || ch === '\n' || ch === '\r' || ch === '\t') return ' ';
  return ch;
}

export type CharStatus = 'pending' | 'correct' | 'error';

export interface AlignmentResult {
  targetStatuses: CharStatus[];
  activeTargetIndex: number;
  correctCount: number;
  errorCount: number;
  accuracy: number;
  isComplete: boolean;
}

/**
 * Windowed alignment with lookahead:
 * Matches user's typed string against the target text.
 * When a mismatch occurs, it checks if a character was skipped or inserted
 * within a small window, recovering alignment instantly without marking
 * all subsequent characters as errors.
 */
export function computeAlignment(
  input: string,
  target: string,
  maxWindow: number = 4
): AlignmentResult {
  if (!target) {
    return {
      targetStatuses: [],
      activeTargetIndex: 0,
      correctCount: 0,
      errorCount: 0,
      accuracy: 100,
      isComplete: false,
    };
  }

  const normInput = Array.from(input).map(normalizeChar);
  const normTarget = Array.from(target).map(normalizeChar);
  const targetStatuses: CharStatus[] = new Array(target.length).fill('pending');

  let inIdx = 0;
  let tgtIdx = 0;
  let correctCount = 0;
  let errorCount = 0;

  while (inIdx < normInput.length && tgtIdx < normTarget.length) {
    if (normInput[inIdx] === normTarget[tgtIdx]) {
      targetStatuses[tgtIdx] = 'correct';
      correctCount++;
      inIdx++;
      tgtIdx++;
    } else {
      // Lookahead in target (user omitted character in target)
      let foundInTarget = -1;
      for (let w = 1; w <= maxWindow && tgtIdx + w < normTarget.length; w++) {
        if (normInput[inIdx] === normTarget[tgtIdx + w]) {
          foundInTarget = w;
          break;
        }
      }

      // Lookahead in input (user inserted extra character in input)
      let foundInInput = -1;
      for (let w = 1; w <= maxWindow && inIdx + w < normInput.length; w++) {
        if (normInput[inIdx + w] === normTarget[tgtIdx]) {
          foundInInput = w;
          break;
        }
      }

      if (foundInTarget !== -1 && (foundInInput === -1 || foundInTarget <= foundInInput)) {
        // Mark omitted target characters as errors
        for (let s = 0; s < foundInTarget; s++) {
          targetStatuses[tgtIdx + s] = 'error';
          errorCount++;
        }
        tgtIdx += foundInTarget;
      } else if (foundInInput !== -1) {
        // User typed extra characters not in target
        errorCount += foundInInput;
        inIdx += foundInInput;
      } else {
        // Direct substitution mismatch
        targetStatuses[tgtIdx] = 'error';
        errorCount++;
        inIdx++;
        tgtIdx++;
      }
    }
  }

  // Any remaining typed input characters beyond target length count as errors
  if (inIdx < normInput.length) {
    errorCount += (normInput.length - inIdx);
  }

  const activeTargetIndex = Math.min(tgtIdx, target.length - 1);
  const totalEvaluated = correctCount + errorCount;
  const accuracy = totalEvaluated > 0
    ? Math.max(0, Math.min(100, Math.round((correctCount / totalEvaluated) * 1000) / 10))
    : 100;

  // Complete ONLY when the passage itself has been fully traversed to the end
  const isComplete = target.length > 0 && tgtIdx >= target.length;

  return {
    targetStatuses,
    activeTargetIndex,
    correctCount,
    errorCount,
    accuracy,
    isComplete,
  };
}

export interface WordToken {
  word: string;
  isCorrect: boolean;
  expected: string;
  hasExtraSpacesBefore?: boolean;
}

export interface WordEvaluationResult {
  totalTypedWords: number;
  correctWords: number;
  errorWords: number;
  accuracy: number;
  wordTokens: WordToken[];
}

/**
 * Word-level evaluation with strict delimiter and token checking:
 * Checks whether each typed word is correct or not.
 * If correct => positive (+1 correct word).
 * If incorrect or extra/irregular spaces inserted (e.g. 2 spaces instead of 1) => negative (+1 error word).
 */
export function computeWordEvaluation(input: string, target: string): WordEvaluationResult {
  if (!target) {
    return {
      totalTypedWords: 0,
      correctWords: 0,
      errorWords: 0,
      accuracy: 100,
      wordTokens: [],
    };
  }

  // Normalize smart quotes, dashes, and whitespace in input and target
  const normInput = Array.from(input).map(normalizeChar).join('');
  const normTarget = Array.from(target).map(normalizeChar).join('');

  // Extract expected words in sequence from target
  const targetWords = normTarget.trim().split(/\s+/).filter(Boolean);

  // Parse input words while detecting spacing anomalies (e.g. multiple consecutive spaces)
  // Match contiguous non-whitespace sequences along with the preceding whitespace
  const inputMatches = Array.from(normInput.matchAll(/(\s*)([^\s]+)/g));

  /*
   * Align the typed and target word sequences before scoring them. A positional
   * comparison makes one omitted/extra word shift every later word and wrongly
   * deduct marks for the rest of an otherwise correct passage.
   */
  const alignment: number[][] = Array.from(
    { length: inputMatches.length + 1 },
    () => new Array(targetWords.length + 1).fill(0),
  );

  for (let inputIndex = inputMatches.length - 1; inputIndex >= 0; inputIndex--) {
    for (let targetIndex = targetWords.length - 1; targetIndex >= 0; targetIndex--) {
      const typedWord = inputMatches[inputIndex][2];
      alignment[inputIndex][targetIndex] =
        typedWord === targetWords[targetIndex]
          ? alignment[inputIndex + 1][targetIndex + 1] + 1
          : Math.max(
              alignment[inputIndex + 1][targetIndex],
              alignment[inputIndex][targetIndex + 1],
            );
    }
  }

  const matchedTargetIndexes = new Map<number, number>();
  let inputIndex = 0;
  let targetIndex = 0;

  while (inputIndex < inputMatches.length && targetIndex < targetWords.length) {
    if (inputMatches[inputIndex][2] === targetWords[targetIndex]) {
      matchedTargetIndexes.set(inputIndex, targetIndex);
      inputIndex++;
      targetIndex++;
    } else if (
      alignment[inputIndex + 1][targetIndex] >=
      alignment[inputIndex][targetIndex + 1]
    ) {
      inputIndex++;
    } else {
      targetIndex++;
    }
  }

  const wordTokens: WordToken[] = [];
  let correctWords = 0;
  let errorWords = 0;

  for (let i = 0; i < inputMatches.length; i++) {
    const match = inputMatches[i];
    const leadingWhitespace = match[1];
    const typedWord = match[2];
    const matchedTargetIndex = matchedTargetIndexes.get(i);
    const expectedWord =
      matchedTargetIndex !== undefined
        ? targetWords[matchedTargetIndex]
        : targetWords[i] || '';

    // If it's not the very first word, standard spacing expects exactly one space delimiter.
    const hasIrregularSpacing = i > 0 && leadingWhitespace.length > 1;
    const isMatch =
      matchedTargetIndex !== undefined && !hasIrregularSpacing;

    if (isMatch) {
      correctWords++;
      wordTokens.push({
        word: typedWord,
        isCorrect: true,
        expected: expectedWord,
      });
    } else {
      errorWords++;
      wordTokens.push({
        word: typedWord,
        isCorrect: false,
        expected: expectedWord || '(extra word)',
        hasExtraSpacesBefore: hasIrregularSpacing,
      });
    }
  }

  const totalTypedWords = inputMatches.length;
  const evaluatedCount = correctWords + errorWords;
  const accuracy = evaluatedCount > 0
    ? Math.max(0, Math.min(100, Math.round((correctWords / evaluatedCount) * 1000) / 10))
    : 100;

  return {
    totalTypedWords,
    correctWords,
    errorWords,
    accuracy,
    wordTokens,
  };
}
