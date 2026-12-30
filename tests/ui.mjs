// Clicks through the built app at phone size. Run: npm run build && npm run ui
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = 'tests/shots', W = +(process.env.W || 412), H = +(process.env.H || 891);
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join('dist', decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!fs.existsSync(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
const url = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, timezoneId: 'America/Chicago' });
const p = await ctx.newPage(), errors = [];
p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('requestfailed', (r) => errors.push(r.url()));
p.setDefaultTimeout(4000);
let n = 0;
const must = (ok, what) => { if (!ok) throw new Error(what); };
const see = (t) => p.getByText(t).first().waitFor();
const tap = (name, role = 'button') => p.getByRole(role, { name, exact: typeof name === 'string' }).first().click();
const shot = async (name) => {
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}-${name}${process.env.W ? `-${W}` : ''}.png` });
  must(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} scrolls sideways`);
};
const day = async (iso) => { await p.clock.setFixedTime(new Date(`${iso}T09:00:00-06:00`)); await p.reload(); };
try {
  await p.clock.setFixedTime(new Date('2027-01-01T09:00:00-06:00'));
  await p.goto(url); await see('Start today'); await shot('welcome');
  await tap('Start today'); await see('Genesis 1–3'); await see('Psalm 19'); await shot('today');
  await tap('Academic'); await see('Key word:'); await p.getByText('Background').scrollIntoViewIfNeeded(); await shot('today-academic');
  await tap('Begin Day 1'); await see('In the beginning'); await see('created'); await shot('read-academic');
  await tap(/createdH1254/); await see(/say “baw-raw'”/); await see('Qal · perfect'); await shot('word');
  await tap('Add to flashcards'); await see('In your flashcards'); await tap('Close');
  await tap(/^Verse 1:/); await see('Related passages'); await see('in beginning'); await shot('verse-hebrew');
  await p.getByRole('dialog').getByRole('button', { name: /^John 1:1/ }).first().click(); await see('In the beginning was the Word'); await tap('Close');
  await tap('KJV'); await see('In the beginning God created the heaven'); await shot('compare'); await tap('Off');
  await tap('Flip to Faith'); await see('Reflect'); must(!(await p.getByText('H1254').count()), 'Faith lens shows Strong’s numbers');
  await tap('Park a question'); await p.getByLabel('Your question').fill('How long were the days?'); await tap('Park question');
  await tap('Choose the Bible text'); await tap(/My paper CSB/); await tap('Close'); await see('Verses 1–'); await see('CSB on paper'); must(!(await p.getByText('God created').count()), 'paper mode shows the text'); await shot('paper');
  await tap('Choose the Bible text');
  await p.setInputFiles('input[type=file]', { name: 'mine.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ GEN: { h: {}, c: [['¶Made-up test words, verse one.', 'Verse two.']] } })) });
  await see('Added 1 book, 1 chapter.'); await tap('Close'); await see('Made-up test words'); must((await p.getByLabel('Choose the Bible text').innerText()) === 'CSB', 'badge');
  await tap('Choose the Bible text'); await tap(/On screen/); await tap('Close'); await see('God created');
  for (const c of ['Genesis 2', 'Genesis 3', 'Psalm 19']) { await tap('Mark complete'); await p.getByRole('button', { name: c, exact: true }).waitFor(); }
  await see('For the Chief Musician'); await shot('psalm');
  await tap('Mark complete'); await see('Today’s reading is done.');
  await p.getByPlaceholder('In your own words').fill('God speaks and makes room for life. [[John 1:14]]'); await tap('Save'); await shot('done');
  await tap('Study'); await see('to review'); await tap('Show answer'); await shot('cards'); await tap(/^Good/);
  await tap('Half hidden'); await shot('verse-drill'); await tap('From memory'); await p.getByLabel('Type the verse').fill('in the beginning god created the heavens and the earth'); await tap('Check'); await see('Word for word.');
  await tap('Notes'); await see('God speaks and makes room'); await shot('notes'); await tap('John 1:14'); await see('The Word became flesh'); await shot('linked-greek-chapter');
  await tap(/^Verse 14:/); await see('Word'); await shot('verse-greek'); await tap('Close'); await tap('Back to Today');
  await tap('Notes'); await tap('Hard questions'); await tap(/How long were the days/); await tap('Living with it'); await shot('question'); await tap('Close');
  // a backup goes out, comes back, and can be undone
  await tap('Today'); await tap('Settings'); await see('live only on this phone');
  const [dl] = await Promise.all([p.waitForEvent('download'), tap('Save a backup')]); await see('Backup made.');
  const saved = JSON.parse(fs.readFileSync(await dl.path(), 'utf8')); must(saved.data.entries.length === 1 && !JSON.stringify(saved).includes('Made-up test words'), 'backup contents');
  await p.getByLabel('Backup file').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"canon","version":1,"savedAt":"2027-01-01","data":{}}') }); await see('nothing was changed');
  saved.data.entries[0].markdownBody = 'From the backup';
  await p.getByLabel('Backup file').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(saved)) }); await see('4 chapters read, 1 note');
  await p.getByRole('button', { name: 'Replace with this backup' }).scrollIntoViewIfNeeded(); await shot('backup');
  await tap('Replace with this backup'); await see('Restored.'); await tap('Undo the last restore'); await see('Back to how it was.'); await tap('Close');
  await tap('Notes'); await tap('Journal'); await see('God speaks and makes room'); await tap('Today');
  // everything is still there after closing the app
  await p.reload(); await see('Today’s reading is done.');
  // the next day, then after four missed days
  await day('2027-01-02'); await see('Day 2 of 365'); await see('From your notes'); await shot('echo');
  await day('2027-01-07'); await see('Day 2 of 365'); await see('A Grace Day, used for'); must(!/behind|overdue|late\b/i.test(await p.locator('main').innerText()), 'guilt'); await shot('grace-absorbed');
  await tap('Settings'); await see('Text size'); await shot('settings'); await tap('Close');
  // on time, every seventh day is a rest
  await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('canon'); r.onsuccess = () => { const s = r.result.transaction('kv', 'readwrite').objectStore('kv'), g = s.get('progress'); g.onsuccess = () => { const o = g.result; for (let i = 1; i < 7; i++) o.completedOn[i] = `2027-01-0${i}`; s.put(o, 'progress').onsuccess = () => ok(); }; }; }));
  await p.reload(); await see('No new reading.'); await shot('grace');
  await tap(/^Read ahead/); await see('Reading ahead'); 
  // John 1 with all its notes
  await tap('Read'); await tap(/^Genesis|^Psalm|^John/); await tap('John'); await p.getByRole('button', { name: '1', exact: true }).last().click(); await see('The Word became flesh'); await tap('Flip to Academic');
  await p.getByText('How traditions read it').scrollIntoViewIfNeeded(); await shot('john-notes'); await tap('Eastern Orthodox'); await see('Paschal');
  must(!errors.length, errors.join('\n'));
  console.log(`ok, ${n} screens at ${W}x${H}`);
} catch (e) { await p.screenshot({ path: `${OUT}/failed.png` }); console.error(e.message.split('\n').slice(0, 6).join('\n'), e.stack.match(/ui.mjs:\d+:\d+/g), errors); process.exitCode = 1; }
await b.close(); srv.close();
