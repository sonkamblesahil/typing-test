import { readFileSync } from 'node:fs';

const d = [1, 2, 3].flatMap((part) =>
  JSON.parse(readFileSync(`./public/Typing_dataset_new_part${part}.json`, 'utf8')),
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
