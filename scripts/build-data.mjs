// Turns the free source texts into the small files the app reads.
// Run: npm run data   (downloads into .sources/ the first time; the results are committed)
import fs from 'node:fs';
import path from 'node:path';

const SRC = process.env.CANON_SOURCES || '.sources';
const OUT = 'public/data';
const RAW = 'https://raw.githubusercontent.com';
const STEP = `${RAW}/STEPBible/STEPBible-Data/master/Translators%20Amalgamated%20OT%2BNT`;
const WEB = 'genesis exodus leviticus numbers deuteronomy joshua judges ruth 1samuel 2samuel 1kings 2kings 1chronicles 2chronicles ezra nehemiah esther job psalms proverbs ecclesiastes songofsolomon isaiah jeremiah lamentations ezekiel daniel hosea joel amos obadiah jonah micah nahum habakkuk zephaniah haggai zechariah malachi matthew mark luke john acts romans 1corinthians 2corinthians galatians ephesians philippians colossians 1thessalonians 2thessalonians 1timothy 2timothy titus philemon hebrews james 1peter 2peter 1john 2john 3john jude revelation'.split(' ');
const IDS = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const NAMES = 'Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Songs|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
// The cross-reference list uses its own short names, in the same order as the books above.
const XR = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(' ');

const files = {
  'kjv.json': `${RAW}/scrollmapper/bible_databases/master/formats/json/KJV.json`,
  'asv.json': `${RAW}/scrollmapper/bible_databases/master/formats/json/ASV.json`,
  'xr.txt': `${RAW}/scrollmapper/bible_databases/master/sources/extras/cross_references.txt`,
  'sh.js': `${RAW}/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js`,
  'sg.js': `${RAW}/openscriptures/strongs/master/greek/strongs-greek-dictionary.js`,
  'tagnt1.txt': `${STEP}/TAGNT%20Mat-Jhn%20-%20Translators%20Amalgamated%20Greek%20NT%20-%20STEPBible.org%20CC-BY.txt`,
  'tagnt2.txt': `${STEP}/TAGNT%20Act-Rev%20-%20Translators%20Amalgamated%20Greek%20NT%20-%20STEPBible.org%20CC-BY.txt`,
};
['Gen-Deu', 'Jos-Est', 'Job-Sng', 'Isa-Mal'].forEach((s, i) => {
  files[`tahot${i + 1}.txt`] = `${STEP}/TAHOT%20${s}%20-%20Translators%20Amalgamated%20Hebrew%20OT%20-%20STEPBible.org%20CC%20BY.txt`;
});
WEB.forEach((b) => { files[`web/${b}.json`] = `${RAW}/TehShrike/world-english-bible/master/json/${b}.json`; });

for (const [f, url] of Object.entries(files)) {
  const p = path.join(SRC, f);
  if (fs.existsSync(p)) continue;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  fs.writeFileSync(p, Buffer.from(await r.arrayBuffer()));
}
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const write = (f, o) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); };
const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}’'-]*/gu) || []).length;

// ---- translations. A verse is a string; "¶" starts a paragraph, "\n" is a poetry line break.
const manifest = [];
WEB.forEach((b, i) => {
  const c = [], h = {};
  let mark = '', head = null;
  for (const x of JSON.parse(read(`web/${b}.json`))) {
    // hidden spaces between closing quote marks
    if (x.value) x.value = x.value.replace(/\u00a0(?=[”’])|(?<=[“‘])\u00a0/g, '').replace(/\u00a0/g, ' ');
    if (x.type === 'paragraph start' || x.type === 'stanza start') mark = '¶';
    else if (x.type === 'line break') { if (mark !== '¶') mark = '\n'; }
    else if (x.type === 'header') head = x.value.trim();
    else if (x.verseNumber) {
      const ch = (c[x.chapterNumber - 1] ||= []), v = x.verseNumber - 1;
      if (head) { h[`${x.chapterNumber}:${x.verseNumber}`] = head; head = null; }
      const old = ch[v] || '';
      // a paragraph break in the middle of a verse becomes a new line
      ch[v] = old ? old.trimEnd() + (mark ? '\n' : ' ') + x.value.trim() : (mark === '¶' ? '¶' : '') + x.value.trim();
      mark = '';
    }
  }
  for (const ch of c) for (let v = 0; v < ch.length; v++) ch[v] ||= '';
  write(`translations/web/${IDS[i]}.json`, { h, c });
  manifest.push({ id: IDS[i], name: NAMES[i], testament: i < 39 ? 'OT' : 'NT', words: c.map((ch) => words(ch.join(' '))) });
});
for (const t of ['kjv', 'asv']) {
  JSON.parse(read(`${t}.json`)).books.forEach((b, i) => {
    const c = b.chapters.map((ch) => { const a = []; ch.verses.forEach((v) => { a[v.verse - 1] = v.text.replace(/\s+/g, ' ').trim(); }); return Array.from(a, (x) => x || ''); });
    write(`translations/${t}/${IDS[i]}.json`, { h: {}, c });
  });
}
fs.writeFileSync('src/data/manifest.json', JSON.stringify(manifest));

// ---- original words: [script, how to say it, gloss, Strong's, grammar code]
const orig = {}, count = {};
const row = /^(\w{3})\.(\d+)\.(\d+)\S*?#\d+=(\S+)\t/;
const sid = (s) => { const m = s.match(/([HG])0*(\d+)/); return m ? m[1] + m[2] : ''; };
for (const f of ['tahot1.txt', 'tahot2.txt', 'tahot3.txt', 'tahot4.txt', 'tagnt1.txt', 'tagnt2.txt']) {
  const greek = f.startsWith('tagnt');
  for (const l of read(f).split('\n')) {
    const m = l.match(row);
    if (!m) continue;
    const a = l.split('\t'), id = m[1].toUpperCase();
    if (!IDS.includes(id)) throw new Error('book ' + id);
    let w;
    if (greek) {
      // the words of the standard scholarly text (NA28); rows found only in other editions are left out
      if (!a[5].includes('NA28')) continue;
      const g = a[1].match(/^(.*?)\s*\(([^)]*)\)/), t = a[3].split('=');
      w = [(g ? g[1] : a[1]).replace(/[\[\]¶]/g, ''), g ? g[2] : '', a[2], sid(t[0]), (t[1] || '').trim()];
    } else {
      if (m[4] === 'X' || m[4] === 'V') continue; // words the Hebrew text itself doesn't have
      const main = (a[4].match(/\{([^}]*)\}/) || [, a[4]])[1];
      w = [a[1].replace(/[\/\\]/g, ''), a[2].replace(/[\/\\]/g, ''), a[3].replace(/[\/\\]\s*/g, ' ').replace(/\s+/g, ' ').trim(), sid(main), a[5].trim()];
    }
    if (w[3]) count[w[3]] = (count[w[3]] || 0) + 1;
    const v = +m[3];
    // verse 0 is a psalm's title: it goes in front of verse 1
    (((orig[id] ||= [])[m[2] - 1] ||= [])[Math.max(0, v - 1)] ||= []).push(w);
  }
}
// The WEB prints Romans 16:25-27 at 14:24-26, as many Greek manuscripts do.
for (const k of [0, 1, 2]) orig.ROM[13][23 + k] ||= orig.ROM[15][24 + k];
for (const id of IDS) write(`original/${id}.json`, orig[id].map((c) => Array.from(c, (v) => v || [])));

// ---- Strong's dictionary, with how often each word really occurs in the texts above
for (const [L, f] of [['H', 'sh.js'], ['G', 'sg.js']]) {
  const s = read(f), d = JSON.parse(s.slice(s.indexOf('{', s.indexOf('Dictionary =')), s.lastIndexOf('}') + 1));
  const o = {};
  for (const [k, e] of Object.entries(d)) {
    o[k] = [e.lemma, e.xlit || e.translit || '', e.pron || '', (e.strongs_def || '').trim(), (e.kjv_def || '').trim(), (e.derivation || '').trim(), count[k] || 0];
  }
  write(`lexicon/${L}.json`, o);
}

// ---- related passages: the best-voted five for each verse
const xr = {};
for (const l of read('xr.txt').split('\n').slice(1)) {
  const [a, b, n] = l.split('\t');
  if (!b || +n < 3) continue;
  const p = a.split('.'), i = XR.indexOf(p[0]);
  if (i < 0) throw new Error('xref ' + a);
  const [q, r] = b.split('-').map((x) => x && x.split('.'));
  const j = XR.indexOf(q[0]);
  if (j < 0) throw new Error('xref ' + b);
  let t = `${IDS[j]} ${q[1]}:${q[2]}`;
  if (r && r[0] === q[0]) t += r[1] === q[1] ? `-${r[2]}` : `-${r[1]}:${r[2]}`;
  ((xr[IDS[i]] ||= {})[`${p[1]}:${p[2]}`] ||= []).push([+n, t]);
}
for (const [id, o] of Object.entries(xr)) {
  for (const k in o) o[k] = o[k].sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)).slice(0, 5).map((x) => x[1]);
  write(`crossrefs/${id}.json`, o);
}
console.log('books', manifest.length, 'chapters', manifest.reduce((n, b) => n + b.words.length, 0), 'words', manifest.reduce((n, b) => n + b.words.reduce((x, y) => x + y, 0), 0));
