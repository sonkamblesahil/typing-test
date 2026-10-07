import { PredefinedTest, TestDuration } from '../types';

export interface StoryBlueprint {
  id: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  targetWpm: number;
  storyNumber: number; // 1 to 5
  subjectNoun: string; // e.g. "race", "discovery", "journey", "mission"
  coreTheme: string;   // e.g. "patience", "curiosity", "resilience", "mastery"
  // Specific micro-stories for 1-minute drills (20w, 25w, 30w, ..., 60w)
  microStories?: Record<number, string>;
  // Sequential narrative acts: Exposition, Inciting Incident, Setting, Journey, Dialogue, Trial, Climax, Resolution, Legacy
  acts: string[];
  // Extended narrative expansions for longer durations (5 min, 10 min, 15 min, 20 min, 30 min)
  expansions?: string[];
}

/**
 * Counts exact whitespace-separated words in a text string.
 */
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Validates that a generated test satisfies all architectural constraints:
 * 1. Exactly matches the required word count.
 * 2. Has zero duplicated sentences (guaranteeing storyBase is never repeated).
 * 3. Concludes cleanly with a terminal punctuation mark (. ! ?).
 */
export function validatePredefinedTest(test: PredefinedTest, expectedWords: number): void {
  const actualWords = countWords(test.text);
  if (actualWords !== expectedWords) {
    throw new Error(
      `Word count mismatch for test "${test.id}" (${test.title}): expected ${expectedWords} words, but received ${actualWords}.`
    );
  }

  // Check for repeated sentences
  const sentences = test.text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 5);

  const seen = new Set<string>();
  for (const s of sentences) {
    if (seen.has(s)) {
      throw new Error(`Duplicate sentence detected in test "${test.id}" (${test.title}): "${s}"`);
    }
    seen.add(s);
  }

  // Ensure terminal punctuation
  const trimmed = test.text.trim();
  const lastChar = trimmed[trimmed.length - 1];
  if (lastChar !== '.' && lastChar !== '!' && lastChar !== '?') {
    throw new Error(`Test "${test.id}" (${test.title}) does not end with terminal punctuation.`);
  }
}

/**
 * Precision closure synthesizer:
 * Produces an inspiring, grammatically complete final sentence with PRECISELY
 * the required number of words (for any target word count R >= 5).
 */
export function synthesizeExactClosure(blueprint: StoryBlueprint, requiredWords: number): string {
  const noun = blueprint.subjectNoun || 'discovery';

  // Subject options (lengths 2, 3, 4, 5, 6, 7)
  const subjects: Record<number, string> = {
    2: `This ${noun}`,
    3: `This timeless ${noun}`,
    4: `This remarkable historical ${noun}`,
    5: `This profound and inspiring ${noun}`,
    6: `Their patient dedication and persistent effort`,
    7: `Their remarkable dedication and patient, disciplined effort`,
  };

  // Verb + Connector options (lengths 1, 2, 3, 4, 5, 6, 7)
  const verbConnectors: Record<number, string> = {
    1: 'proves',
    2: 'clearly proves',
    3: 'continues to prove',
    4: 'has continued to clearly demonstrate',
    5: 'serves to remind thoughtful observers that',
    6: 'has continued to prove beyond doubt that',
    7: 'reminds thoughtful observers across the entire world that',
  };

  // Predicate / Moral takeaways (lengths 2 to 20)
  const predicates: Record<number, string> = {
    2: 'patience triumphs.',
    3: 'steady patience triumphs.',
    4: 'steady patience always triumphs.',
    5: 'quiet persistence overcomes every challenge.',
    6: 'deliberate practice unlocks extraordinary human potential.',
    7: 'curiosity and discipline unlock genuine artistic mastery.',
    8: 'unwavering focus and steady practice conquer great obstacles.',
    9: 'humble persistence and steady courage always conquer difficult trials.',
    10: 'consistent daily practice and quiet patience will conquer any obstacle.',
    11: 'deliberate practice, steady patience, and focused attention will conquer any difficulty.',
    12: 'patient determination, steady curiosity, and dedicated practice will conquer any formidable challenge.',
    13: 'patient determination, steady curiosity, and dedicated practice will conquer any formidable, unexpected challenge.',
    14: 'diligent practice, patient attention, and humble determination will always overcome even the greatest obstacles.',
    15: 'diligent practice, patient attention, and humble determination will always overcome even the most formidable obstacles.',
    16: 'diligent practice, patient attention, and humble determination will always overcome even the most formidable, daunting obstacles.',
    17: 'diligent practice, patient attention, and humble determination will always overcome even the most formidable, daunting, unexpected obstacles.',
    18: 'diligent practice, patient attention, and humble determination will always overcome even the most formidable, daunting, and unexpected obstacles.',
    19: 'unwavering dedication, patient attention, and humble determination will always overcome even the most formidable, daunting, and unexpected obstacles.',
    20: 'unwavering dedication, patient attention, and humble determination will always triumph over even the most formidable, daunting, and unexpected obstacles.',
  };

  // If requiredWords is small (e.g. 5)
  if (requiredWords < 5) {
    if (requiredWords === 2) return `${blueprint.title}.`;
    if (requiredWords === 3) return 'Patience always triumphs.';
    if (requiredWords === 4) return 'Patience always conquers obstacles.';
  }

  // Find exact combination: sLen + vLen + pLen === requiredWords
  const sKeys = [2, 3, 4, 5, 6, 7];
  const vKeys = [1, 2, 3, 4, 5, 6, 7];
  const pKeys = Object.keys(predicates).map(Number);

  for (const sLen of sKeys) {
    for (const vLen of vKeys) {
      const pLen = requiredWords - sLen - vLen;
      if (predicates[pLen]) {
        const sentence = `${subjects[sLen]} ${verbConnectors[vLen]} ${predicates[pLen]}`;
        return sentence;
      }
    }
  }

  // Fallback fallback generator if requiredWords > 34:
  // Build a multi-clause sentence matching the exact count
  const baseWords = ['Furthermore,', 'this', 'extraordinary', 'historical', 'achievement', 'continues', 'to', 'inspire', 'typists', 'and', 'scholars', 'around', 'the', 'world', 'with', 'timeless', 'wisdom,', 'unwavering', 'courage,', 'disciplined', 'focus,', 'and', 'deep', 'perseverance', 'across', 'every', 'single', 'challenge', 'encountered', 'along', 'the', 'journey', 'of', 'deliberate', 'mastery.'];
  
  if (requiredWords <= baseWords.length) {
    const selected = baseWords.slice(0, requiredWords);
    // Replace last char with period
    selected[selected.length - 1] = selected[selected.length - 1].replace(/[,;:]$/, '') + '.';
    return selected.join(' ');
  }

  // If very large, repeat filler descriptors once
  const extended = [...baseWords];
  while (extended.length < requiredWords) {
    extended.splice(extended.length - 1, 0, 'remarkable');
  }
  return extended.slice(0, requiredWords).join(' ');
}

/**
 * Builds a complete, non-repeating story of EXACTLY targetWordCount words
 * from the blueprint's narrative acts and expansions.
 */
export function generateStoryFromBlueprint(
  blueprint: StoryBlueprint,
  targetWordCount: number
): string {
  // 1. Direct micro-story match for short tests (e.g. 1 min at 20, 25, 30, etc.)
  if (blueprint.microStories && blueprint.microStories[targetWordCount]) {
    const micro = blueprint.microStories[targetWordCount];
    if (countWords(micro) === targetWordCount) {
      return micro;
    }
  }

  // For very small word counts (<= 40), assemble from short clauses if available
  if (targetWordCount <= 40 && blueprint.acts.length > 0) {
    // Generate a cohesive 1-2 sentence micro-narrative of exact targetWordCount
    const firstAct = blueprint.acts[0];
    const words = firstAct.split(/\s+/).filter(Boolean);
    if (words.length === targetWordCount) {
      return firstAct;
    }
  }

  // 2. Gather all narrative sentences in chronological order
  const allSentences: string[] = [];

  const addFromBlock = (block: string) => {
    // Split sentences cleanly
    const rawSentences = block
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    for (const s of rawSentences) {
      if (!allSentences.includes(s)) {
        allSentences.push(s);
      }
    }
  };

  blueprint.acts.forEach(addFromBlock);
  if (blueprint.expansions) {
    blueprint.expansions.forEach(addFromBlock);
  }

  // 3. Assemble sequential narrative sentences without repetition
  const selectedSentences: string[] = [];
  let accumulatedWords = 0;
  const minClosureWords = 7;
  const maxClosureWords = 28;

  let sentenceIdx = 0;
  while (sentenceIdx < allSentences.length) {
    const nextSentence = allSentences[sentenceIdx];
    const nextWordCount = countWords(nextSentence);
    const wordsIfAdded = accumulatedWords + nextWordCount;
    const remainingIfAdded = targetWordCount - wordsIfAdded;

    if (remainingIfAdded >= minClosureWords) {
      selectedSentences.push(nextSentence);
      accumulatedWords = wordsIfAdded;
      sentenceIdx++;
    } else if (remainingIfAdded === 0) {
      // Landed on exact target count!
      selectedSentences.push(nextSentence);
      accumulatedWords = wordsIfAdded;
      break;
    } else {
      // Adding nextSentence would leave too few words (< 7) or exceed the target.
      // We stop adding standard sentences and close the story now.
      break;
    }
  }

  // 4. Calculate exact remaining words needed to reach targetWordCount
  let remainingWords = targetWordCount - accumulatedWords;

  // If remainingWords is too large for a single closure (e.g. > maxClosureWords),
  // adaptively add another shorter sentence or phrase first
  while (remainingWords > maxClosureWords && sentenceIdx < allSentences.length) {
    const candidate = allSentences[sentenceIdx];
    const candidateWords = countWords(candidate);
    if (remainingWords - candidateWords >= minClosureWords) {
      selectedSentences.push(candidate);
      accumulatedWords += candidateWords;
      remainingWords = targetWordCount - accumulatedWords;
      sentenceIdx++;
    } else {
      break;
    }
  }

  // 5. Synthesize the final resolution sentence with EXACTLY remainingWords
  if (remainingWords > 0) {
    const finalClosure = synthesizeExactClosure(blueprint, remainingWords);
    selectedSentences.push(finalClosure);
  }

  // 6. Format into clean paragraphs and return
  const fullText = selectedSentences.join(' ');

  return fullText;
}
