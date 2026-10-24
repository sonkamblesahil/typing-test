import { readFileSync } from 'node:fs';

const d = [1, 2, 3].flatMap((part) =>
  JSON.parse(readFileSync(`./public/Typing_dataset_new_part${part}.json`, 'utf8')),
);
const titles = new Set(d.map((t) => t.title.replace(/ — Story \d+$/, '')));
const cats = new Set(d.map((t) => t.category));
const texts = new Set(d.map((t) => t.text));
const durs = [...new Set(d.map((t) => t.durationSeconds))].sort((a, b) => a - b);
const wpms = [...new Set(d.map((t) => t.targetWpm))].sort((a, b) => a - b);
const byDur = {};
d.forEach((t) => {
  byDur[t.durationSeconds] = (byDur[t.durationSeconds] || 0) + 1;
});
const maxStory = Math.max(
  ...d.map((t) => {
    const m = String(t.id).match(/story_(\d+)/);
    return m ? Number(m[1]) : 0;
  }),
);
const shortDupes = {};
d.filter((t) => t.durationSeconds === 60).forEach((t) => {
  shortDupes[t.text] = (shortDupes[t.text] || 0) + 1;
});
const topDupes = Object.entries(shortDupes)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5)
  .map(([text, count]) => ({ count, preview: text.slice(0, 80) }));

console.log(
  JSON.stringify(
    {
      count: d.length,
      uniqueTitles: titles.size,
      uniqueTexts: texts.size,
      cats: [...cats],
      durations: durs,
      wpms,
      byDur,
      maxStory,
      sampleTitles: [...titles].slice(0, 40),
      topDupes,
    },
    null,
    2,
  ),
);
