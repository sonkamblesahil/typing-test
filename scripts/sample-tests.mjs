import { readFileSync } from 'node:fs';

const datasetFiles = [
  'Typing_Stories_200_per_Speed_1_Minutes.json',
  'Typing_Stories_200_per_Speed_5_Minutes.json',
  'Typing_Stories_200_per_Speed_7_Minutes.json',
  'Typing_Stories_200_per_Speed_10_Minutes.json',
  'Typing_Stories_200_per_Speed_15_Minutes.json',
  'Typing_Stories_200_per_Speed_20_Minutes.json',
  'Typing_Stories_200_per_Speed_25_Minutes.json',
  'Typing_Stories_200_per_Speed_30_Minutes_part1.json',
  'Typing_Stories_200_per_Speed_30_Minutes_part2.json',
  'Typing_Stories_200_per_Speed_30_Minutes_part3.json',
];
const d = datasetFiles.flatMap((file) =>
  JSON.parse(readFileSync(`./public/${file}`, 'utf8')),
);
const pick = (id) => d.find((t) => t.id === id);

const samples = [
  pick('dur_60_wpm_40_story_1'),
  pick('dur_300_wpm_40_story_1'),
  pick('dur_1800_wpm_40_story_1'),
];

for (const t of samples) {
  if (!t) continue;
  const words = t.text.trim().split(/\s+/).length;
  console.log('\n====', t.id, t.title, 'words=', words, '====');
  console.log(t.text.slice(0, 900));
  console.log('...END...', t.text.slice(-250));
}
