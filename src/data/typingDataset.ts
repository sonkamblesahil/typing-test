import { PredefinedTest, TestDuration } from '../types';

export const TARGET_WPMS = [
  20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120,
];

interface DatasetTest extends PredefinedTest {
  wordCount?: number;
}

let datasetPromise: Promise<DatasetTest[]> | undefined;

export function loadTypingDataset(): Promise<DatasetTest[]> {
  if (!datasetPromise) {
    datasetPromise = fetch('/typing_dataset.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Unable to load typing dataset (${response.status})`);
        return response.json() as Promise<DatasetTest[]>;
      })
      .then((tests) => tests.map((test, index) => ({ ...test, testNumber: index + 1 })));
  }

  return datasetPromise;
}

export async function loadTestsForDuration(durationSeconds: TestDuration): Promise<PredefinedTest[]> {
  const tests = await loadTypingDataset();
  return tests.filter((test) => test.durationSeconds === durationSeconds);
}