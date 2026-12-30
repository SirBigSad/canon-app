import fs from 'node:fs';
import { buildPlan, coverageProblems } from '../src/engines/planBuilder';
const cache: Record<string, { c: string[][] }> = {};
const plan = buildPlan((id, c, v) => (cache[id] ??= JSON.parse(fs.readFileSync(`public/data/translations/web/${id}.json`, 'utf8'))).c[c - 1][v - 1]);
const bad = coverageProblems(plan);
if (bad.length) { console.error(bad.slice(0, 20).join('\n')); process.exit(1); }
fs.mkdirSync('public/data/plans', { recursive: true });
fs.writeFileSync('public/data/plans/hybrid_chronological_365.json', JSON.stringify(plan));
const packs = fs.readdirSync('public/data/curriculum').flatMap((f) => { const m = f.match(/^day_(\d+)\.json$/); return m ? [+m[1]] : []; }).sort((a, b) => a - b);
fs.writeFileSync('public/data/curriculum/index.json', JSON.stringify(packs));
if (process.argv.includes('--print')) for (const d of plan.days) console.log(d.dayNumber, d.title, '|', d.anchorRefs.map((r) => r.bookId + r.chapter).join(), '|', d.estimatedMinutes, '|', d.memorizationTarget?.verseRef);
