import fs from 'node:fs';
import { coverageProblems } from '../src/engines/planBuilder';
const plan = JSON.parse(fs.readFileSync('public/data/plans/hybrid_chronological_365.json', 'utf8'));
const bad = coverageProblems(plan);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('66 books, 1,189 chapters, each read exactly once.');
