/** Turns a grammar code into words: "HVqp3ms" is "Verb · Qal · perfect · he". */
const PERSON: Record<string, string> = { '1': '1st person', '2': '2nd person', '3': '3rd person' };
const GENDER: Record<string, string> = { m: 'masculine', f: 'feminine', b: '', c: '' };
const NUMBER: Record<string, string> = { s: 'singular', p: 'plural', d: 'dual' };
const STATE: Record<string, string> = { c: '“of” form', a: '', d: 'the' };
const STEM_H: Record<string, string> = { q: 'Qal', N: 'Niphal', p: 'Piel', P: 'Pual', h: 'Hiphil', H: 'Hophal', t: 'Hithpael', o: 'Polel', O: 'Polal', r: 'Hithpolel', m: 'Poel', M: 'Poal', k: 'Palel', K: 'Pulal', Q: 'Qal passive', l: 'Pilpel', L: 'Polpal', f: 'Hithpalpel', D: 'Nithpael', j: 'Pealal', i: 'Pilel', u: 'Hothpaal', c: 'Tiphil', v: 'Hishtaphel', w: 'Nithpalel', y: 'Nithpoel', z: 'Hithpoel' };
const STEM_A: Record<string, string> = { q: 'Peal', Q: 'Peil', u: 'Hithpeel', p: 'Pael', P: 'Ithpaal', M: 'Hithpaal', a: 'Aphel', h: 'Haphel', s: 'Saphel', e: 'Shaphel', H: 'Hophal', i: 'Ithpeel', t: 'Hishtaphel', v: 'Ishtaphel', w: 'Hithaphel', o: 'Polel', z: 'Ithpoel', r: 'Hithpolel', f: 'Hithpalpel', b: 'Hephal', c: 'Tiphel', m: 'Poel', l: 'Palpel', L: 'Ithpalpel', O: 'Ithpolel', G: 'Ittaphal' };
const FORM: Record<string, string> = { p: 'perfect', q: 'perfect, “and will”', i: 'imperfect', w: 'imperfect, “and then”', u: 'imperfect, “and”', h: 'cohortative', j: 'jussive', v: 'imperative', r: 'participle', s: 'passive participle', a: 'infinitive absolute', c: 'infinitive' };
const KIND: Record<string, string> = { A: 'Adjective', C: 'Conjunction', D: 'Adverb', N: 'Noun', P: 'Pronoun', R: 'Preposition', S: 'Suffix', T: 'Particle', V: 'Verb' };
const join = (a: (string | undefined)[]) => a.filter(Boolean).join(' · ');

function hebrew(code: string): string {
  const lang = code[0], parts = code.slice(1).split('/');
  const c = [...parts].reverse().find((p) => /^[NVA]/.test(p)) ?? [...parts].reverse().find((p) => p[0] !== 'S') ?? parts[0];
  const kind = KIND[c[0]];
  if (!kind) return code;
  if (c[0] === 'V') {
    const stem = (lang === 'A' ? STEM_A : STEM_H)[c[1]], form = FORM[c[2]], rest = c.slice(3);
    if ('rs'.includes(c[2])) return join([kind, stem, form, GENDER[rest[0]], NUMBER[rest[1]]]);
    return join([kind, stem, form, PERSON[rest[0]], GENDER[rest[1]], NUMBER[rest[2]]]);
  }
  if (c[0] === 'N') return c[1] === 'p' ? 'Name' : join([kind, GENDER[c[2]], NUMBER[c[3]], STATE[c[4]] === 'the' ? '' : STATE[c[4]]]);
  if (c[0] === 'A') return join([c[1] === 'c' || c[1] === 'o' ? 'Number' : kind, GENDER[c[2]], NUMBER[c[3]]]);
  if (c[0] === 'T') return ({ d: 'Article (the)', o: 'Object marker', n: 'Negative', i: 'Question word', r: 'Relative word' } as Record<string, string>)[c[1]] ?? kind;
  return kind;
}
const G_KIND: Record<string, string> = { N: 'Noun', A: 'Adjective', T: 'Article', V: 'Verb', P: 'Personal pronoun', R: 'Relative pronoun', D: 'Demonstrative', C: 'Reciprocal pronoun', K: 'Correlative', I: 'Question word', X: 'Indefinite pronoun', Q: 'Correlative', F: 'Reflexive pronoun', S: 'Possessive', CONJ: 'Conjunction', PREP: 'Preposition', ADV: 'Adverb', PRT: 'Particle', COND: 'Conditional', INJ: 'Exclamation', ARAM: 'Aramaic word', HEB: 'Hebrew word' };
const TENSE: Record<string, string> = { P: 'present', I: 'imperfect', F: 'future', A: 'aorist', R: 'perfect', L: 'pluperfect' };
const VOICE: Record<string, string> = { A: 'active', M: 'middle', P: 'passive', E: 'middle or passive', D: 'middle form', O: 'passive form', N: 'middle form' };
const MOOD: Record<string, string> = { I: 'indicative', S: 'subjunctive', O: 'optative', M: 'imperative', N: 'infinitive', P: 'participle' };
const CASE: Record<string, string> = { N: 'nominative (subject)', G: 'genitive (of)', D: 'dative (to, for)', A: 'accusative (object)', V: 'vocative (address)' };
const NUM: Record<string, string> = { S: 'singular', P: 'plural' }, GEN: Record<string, string> = { M: 'masculine', F: 'feminine', N: 'neuter' };
function greek(code: string): string {
  const p = code.split('-'), kind = G_KIND[p[0]];
  if (!kind) return code;
  if (p[0] === 'V' && p[1]) {
    const t = p[1].replace(/^2/, ''), end = p[2] ?? '';
    const tail = MOOD[t[2]] === 'participle' ? [CASE[end[0]], NUM[end[1]], GEN[end[2]]] : [PERSON[end[0]], NUM[end[1]]];
    return join([kind, TENSE[t[0]], VOICE[t[1]], MOOD[t[2]], ...tail]);
  }
  if (p.includes('P') && p[0] === 'N') return 'Name';
  if (!p[1]) return kind;
  const e = p[1].replace(/^\d/, '');
  return join([kind, CASE[e[0]], NUM[e[1]], GEN[e[2]]]);
}
export const grammar = (code: string, strongs: string) => (!code ? '' : strongs[0] === 'G' ? greek(code) : hebrew(code));
