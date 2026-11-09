import { MAX_TARGET_WPM, PredefinedTest, TestDuration } from '../types';

interface DatasetTest extends PredefinedTest {
  wordCount?: number;
}

const DATASET_CACHE_NAME = "typing-test-dataset-v1";
const DATASET_CACHE_STORE = "datasets";
const DATASET_CACHE_KEY = "processed-v7";
const DATASET_PATHS: Record<TestDuration, string> = {
  60: "/Typing_Stories_1_Minutes.json",
  180: "/Typing_Stories_3_Minutes.json",
  300: "/Typing_Stories_5_Minutes.json",
  420: "/Typing_Stories_7_Minutes.json",
};
const DATASET_DURATIONS = Object.keys(DATASET_PATHS).map(Number) as TestDuration[];
const datasetPromises = new Map<number, Promise<DatasetTest[]>>();
let allDatasetPromise: Promise<DatasetTest[]> | undefined;

const getDatasetPath = (durationSeconds: number): string | null => {
  return DATASET_PATHS[durationSeconds as TestDuration] ?? null;
};

const getDatasetPaths = (durationSeconds: number): string[] => {
  const path = getDatasetPath(durationSeconds);
  return path ? [path] : [];
};

const splitSentences = (text: string): string[] =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

const countWords = (text: string): number =>
  text.trim().split(/\s+/).filter(Boolean).length;

const sentenceKey = (sentence: string): string =>
  sentence
    .replace(/[^a-z0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const getDisplayTitle = (title: string): string =>
  title.replace(
    /\s+—\s+\d+\s+minutes?\s+at\s+\d+\s+WPM\s+Practice\s+\d+$/i,
    "",
  );

const storyKey = (test: DatasetTest): string =>
  test.id.match(/story_\d+$/)?.[0] ?? test.title;

const addWordsToTarget = (
  sentences: string[],
  targetWords: number,
  candidates: string[],
): string => {
  const selected = [...sentences];
  const used = new Set(selected.map(sentenceKey));
  let words = countWords(selected.join(" "));

  for (const candidate of candidates) {
    if (words >= targetWords || used.has(sentenceKey(candidate))) continue;

    const remaining = targetWords - words;
    const candidateWords = candidate.split(/\s+/).filter(Boolean);
    if (candidateWords.length <= remaining) {
      selected.push(candidate);
      used.add(sentenceKey(candidate));
      words += candidateWords.length;
      continue;
    }

    const partial = candidateWords.slice(0, remaining).join(" ");
    if (partial) {
      selected.push(
        `${partial.replace(/[,:;.!?]+$/, "")}.`,
      );
      words += remaining;
    }
    break;
  }

  const deduplicated: string[] = [];
  const finalKeys = new Set<string>();
  for (const sentence of selected) {
    if (!finalKeys.has(sentenceKey(sentence))) {
      deduplicated.push(sentence);
      finalKeys.add(sentenceKey(sentence));
    }
  }

  let finalWords = countWords(deduplicated.join(" "));
  for (const candidate of candidates) {
    if (finalWords >= targetWords || finalKeys.has(sentenceKey(candidate))) continue;

    const remaining = targetWords - finalWords;
    const candidateWords = candidate.split(/\s+/).filter(Boolean);
    const addition = candidateWords.slice(0, remaining).join(" ");
    if (!addition) continue;

    deduplicated.push(
      addition.length === candidate.length
        ? candidate
        : `${addition.replace(/[,:;.!?]+$/, "")}.`,
    );
    finalKeys.add(sentenceKey(candidate));
    finalWords += countWords(addition);
  }

  return deduplicated.join(" ");
};

/**
 * Some generated records contain an earlier block again when they outgrow
 * the available story acts. Keep the original story order, remove repeated
 * sentences, and fill the missing words from unused acts of the same story.
 */
const repairRepeatedPassages = (tests: DatasetTest[]): DatasetTest[] => {
  const storySentences = new Map<string, string[]>();

  for (const test of tests) {
    const key = storyKey(test);
    const existing = storySentences.get(key) ?? [];
    const seen = new Set(existing.map(sentenceKey));
    for (const sentence of splitSentences(test.text)) {
      if (!seen.has(sentenceKey(sentence))) {
        existing.push(sentence);
        seen.add(sentenceKey(sentence));
      }
    }
    storySentences.set(key, existing);
  }

  const allSentences = [...storySentences.values()].flat();

  return tests.map((test) => {
    const targetWords = test.wordCount ?? countWords(test.text);
    const originalSentences = splitSentences(test.text);
    const uniqueSentences: string[] = [];
    const seen = new Set<string>();

    for (const sentence of originalSentences) {
      if (!seen.has(sentenceKey(sentence))) {
        uniqueSentences.push(sentence);
        seen.add(sentenceKey(sentence));
      }
    }

    const candidates = [
      ...(storySentences.get(storyKey(test)) ?? []),
      ...allSentences,
    ];
    const repairedText = addWordsToTarget(uniqueSentences, targetWords, candidates);

    return repairedText === test.text ? test : { ...test, text: repairedText };
  });
};

/**
 * A speed variant should not just be a longer prefix of the same story.
 * Rotate the existing stories within each speed/duration set so neighboring
 * choices exercise different source material without inventing new content.
 */
const diversifyStoryVariants = (tests: DatasetTest[]): DatasetTest[] => {
  const durations = [...new Set(tests.map((test) => test.durationSeconds))].sort(
    (a, b) => a - b,
  );
  const wpms = [...new Set(tests.map((test) => test.targetWpm ?? 0))].sort(
    (a, b) => a - b,
  );
  const durationIndexes = new Map(durations.map((duration, index) => [duration, index]));
  const wpmIndexes = new Map(wpms.map((wpm, index) => [wpm, index]));
  const groups = new Map<string, DatasetTest[]>();

  for (const test of tests) {
    const key = `${test.durationSeconds}:${test.targetWpm ?? 0}`;
    const group = groups.get(key) ?? [];
    group.push(test);
    groups.set(key, group);
  }

  return tests.map((test) => {
    const key = `${test.durationSeconds}:${test.targetWpm ?? 0}`;
    const group = (groups.get(key) ?? []).sort((a, b) => {
      const aStory = Number(a.id.match(/story_(\d+)$/)?.[1] ?? 0);
      const bStory = Number(b.id.match(/story_(\d+)$/)?.[1] ?? 0);
      return aStory - bStory;
    });
    const storyIndex = group.findIndex((candidate) => candidate.id === test.id);
    if (storyIndex < 0 || group.length < 2) return test;

    const offset =
      (wpmIndexes.get(test.targetWpm ?? 0) ?? 0) +
      (durationIndexes.get(test.durationSeconds) ?? 0);
    const source = group[(storyIndex + offset) % group.length];

    return {
      ...test,
      title: source.title,
      category: source.category,
      difficulty: source.difficulty,
      text: source.text,
    };
  });
};

export function processTypingDataset(tests: DatasetTest[]): DatasetTest[] {
  return diversifyStoryVariants(
    repairRepeatedPassages(
      tests.map((test, index) => ({
        ...test,
        title: getDisplayTitle(test.title),
        testNumber: index + 1,
      })),
    ),
  );
}

const openDatasetCache = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DATASET_CACHE_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(DATASET_CACHE_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to open dataset cache"));
  });

const readCachedDataset = async (durationSeconds: number): Promise<DatasetTest[] | null> => {
  if (typeof indexedDB === "undefined") return null;

  const database = await openDatasetCache();
  return new Promise((resolve, reject) => {
    const request = database
      .transaction(DATASET_CACHE_STORE, "readonly")
      .objectStore(DATASET_CACHE_STORE)
      .get(`${DATASET_CACHE_KEY}:${durationSeconds}`);
    request.onsuccess = () => resolve((request.result as DatasetTest[] | undefined) ?? null);
    request.onerror = () => reject(request.error ?? new Error("Unable to read dataset cache"));
  });
};

const writeCachedDataset = async (tests: DatasetTest[], durationSeconds: number): Promise<void> => {
  if (typeof indexedDB === "undefined") return;

  const database = await openDatasetCache();
  await new Promise<void>((resolve, reject) => {
    const request = database
      .transaction(DATASET_CACHE_STORE, "readwrite")
      .objectStore(DATASET_CACHE_STORE)
      .put(tests, `${DATASET_CACHE_KEY}:${durationSeconds}`);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error("Unable to write dataset cache"));
  });
};

const processDatasetInWorker = (rawDataset: string): Promise<DatasetTest[]> =>
  new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("./typingDataset.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.onmessage = (event: MessageEvent<DatasetTest[] | { error: string }>) => {
      worker.terminate();
      if ("error" in event.data) {
        reject(new Error(event.data.error));
      } else {
        resolve(event.data);
      }
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message || "Unable to process typing dataset"));
    };
    worker.postMessage(rawDataset);
  });

const processDataset = async (tests: DatasetTest[]): Promise<DatasetTest[]> =>
  typeof Worker === "undefined"
    ? processTypingDataset(tests)
    : processDatasetInWorker(JSON.stringify(tests));

const fetchAndProcessDuration = async (durationSeconds: number): Promise<DatasetTest[]> => {
  const paths = getDatasetPaths(durationSeconds);
  if (paths.length === 0) return [];

  const sourceParts = await Promise.all(paths.map(async (path) => {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Unable to load typing dataset ${path} (${response.status})`);
    }
    return response.json() as Promise<DatasetTest[]>;
  }));
  const sourceTests = sourceParts.flat();
  const tests = await processDataset(sourceTests);

  try {
    await writeCachedDataset(tests, durationSeconds);
  } catch (error) {
    console.warn("Unable to cache typing dataset locally:", error);
  }
  return tests;
};

const fetchAndProcessDataset = async (): Promise<DatasetTest[]> => {
  const datasets = await Promise.all(DATASET_DURATIONS.map(async (durationSeconds) => {
    const paths = getDatasetPaths(durationSeconds);
    const parts = await Promise.all(paths.map(async (path) => {
      const response = await fetch(path, { cache: "no-cache" });
      if (!response.ok) {
        throw new Error(`Unable to load typing dataset ${path} (${response.status})`);
      }
      return response.json() as Promise<DatasetTest[]>;
    }));
    return parts.flat();
  }));
  return (await Promise.all(datasets.map(processDataset))).flat();
};

const loadDurationDataset = (durationSeconds: number): Promise<DatasetTest[]> => {
  let promise = datasetPromises.get(durationSeconds);
  if (!promise) {
    promise = (async () => {
      try {
        const cachedDataset = await readCachedDataset(durationSeconds);
        if (cachedDataset) {
          return cachedDataset.filter(
            (test) => (test.targetWpm ?? 0) <= MAX_TARGET_WPM,
          );
        }
      } catch (error) {
        console.warn("Unable to read the local typing dataset cache:", error);
      }

      const tests = await fetchAndProcessDuration(durationSeconds);
      return tests.filter((test) => (test.targetWpm ?? 0) <= MAX_TARGET_WPM);
    })();
    datasetPromises.set(durationSeconds, promise);
  }
  return promise;
};

export function loadTypingDataset(): Promise<DatasetTest[]> {
  if (!allDatasetPromise) {
    allDatasetPromise = Promise.all(DATASET_DURATIONS.map(loadDurationDataset)).then((datasets) => datasets.flat());
  }
  return allDatasetPromise;
}

export function loadTestsForDuration(durationSeconds: TestDuration): Promise<PredefinedTest[]> {
  return loadDurationDataset(durationSeconds);
}
