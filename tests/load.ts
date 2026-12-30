import fs from 'node:fs';
export const json = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}`, 'utf8'));
