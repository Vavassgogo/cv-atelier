import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, link, buildCv, toPlainText } from '../src/core/latex.js';
import { sampleCv, newCv, applyCountry, applyTemplate } from '../src/core/model.js';
import { COUNTRIES, countryDefaults } from '../src/core/countries.js';
import { allTemplates, template, STYLES, FONTS, TRACKS, GROUPS, FIELDS, fieldsFor } from '../src/core/templates.js';
import { CV_STRINGS, fmtRange, fmtDate } from '../src/core/cvstrings.js';
import { checkCv } from '../src/core/ats.js';
import { extractKeywords, matchKeywords } from '../src/core/keywords.js';
import { buildLetter } from '../src/core/letter.js';

test('esc neutralises every LaTeX special character', () => {
  assert.equal(esc('50% of R&D_budget #1 {x} $5 ~ ^ \\'), '50\\% of R\\&D\\_budget \\#1 \\{x\\} \\$5 \\textasciitilde{} \\textasciicircum{} \\textbackslash{}');
  assert.equal(esc('**Bold** text'), '\\textbf{Bold} text');
  assert.equal(esc('line\none 🚀'), 'line one');
  assert.ok(!esc('\\input{/etc/passwd}').includes('\\input'));
});

test('link builds safe hyperlinks', () => {
  assert.equal(link('linkedin.com/in/a_b'), '\\href{https://linkedin.com/in/a\\_b}{linkedin.com/in/a\\_b}');
  assert.equal(link(''), '');
});

test('dates follow style and language', () => {
  assert.equal(fmtDate('2025-06', 'MMM YYYY', 'fr'), 'juin 2025');
  assert.equal(fmtDate('2025-06', 'MM/YYYY', 'de'), '06/2025');
  assert.equal(fmtRange({ start: '2025-06', current: true }, 'MMM YYYY', 'en-GB'), 'Jun 2025 – Present');
});

test('every template resolves to a valid, ATS-safe layout', () => {
  const all = allTemplates();
  assert.ok(all.length > 350);
  for (const t of all) {
    assert.ok(STYLES[t.style], t.id); assert.ok(FONTS[t.font], t.id); assert.ok(TRACKS[t.track], t.id);
    assert.ok(t.name.en && t.name.fr && t.tips.en.length === t.tips.fr.length && t.tips.en.length >= 3, t.id);
    assert.equal(template(t.id).id, t.id);
    const { tex } = buildCv(applyTemplate(sampleCv(), t.id));
    assert.match(tex, /\\begin\{document\}/); assert.ok(!/tabular|multicol|fontawesome|tikz/.test(tex), `${t.id} must stay ATS-safe`);
  }
});

test('fields are organised under Student (degrees) and Work (fields of work)', () => {
  assert.equal(new Set(FIELDS.map((f) => f.id)).size, FIELDS.length);
  for (const f of FIELDS) { assert.ok(GROUPS[f.group], f.id); assert.ok(f.name.en && f.name.fr, f.id); assert.ok('bsw'.includes(f.tracks), f.id); }
  assert.ok(fieldsFor('student').length >= 75 && fieldsFor('work').length >= 75);
  assert.ok(fieldsFor('student').every((f) => f.tracks !== 'w') && fieldsFor('work').every((f) => f.tracks !== 's'));
  assert.equal(template('engineering').id, 'student:mech:internship');          // ids saved by earlier versions still open
  assert.equal(template('work:philosophy:professional').field, 'general');      // degree-only subject is not offered as a field of work
  assert.ok(template('student:aero:internship').tips.en.some((x) => x.includes('CATIA')));
});

test('every country profile is complete and every CV language has all strings', () => {
  assert.equal(COUNTRIES.length, 30);
  const keys = Object.keys(CV_STRINGS['en-GB']);
  for (const [lang, s] of Object.entries(CV_STRINGS)) { for (const k of keys) assert.ok(s[k], `${lang}.${k}`); assert.equal(s.months.length, 12); }
  for (const c of COUNTRIES) {
    assert.ok(CV_STRINGS[c.lang], c.code); assert.ok(c.notes.en.length === c.notes.fr.length && c.notes.en.length, c.code);
    assert.ok(['a4', 'letter'].includes(c.paper)); assert.ok(countryDefaults(c.code).include);
  }
});

test('country rules change the document', () => {
  const us = applyCountry(sampleCv(), 'US'), de = applyCountry(sampleCv(), 'DE');
  de.personal.dob = '2003-04-12';
  assert.match(buildCv(us).tex, /letterpaper/); assert.match(buildCv(de).tex, /a4paper/);
  assert.match(buildCv(de).tex, /Geburtsdatum/); assert.match(buildCv(de).tex, /Berufserfahrung/);
  us.personal.dob = '2003-04-12';
  assert.ok(!buildCv(us).tex.includes('Date of birth'), 'US profile switches date of birth off');
});

test('checker flags real problems and passes a sound CV', () => {
  const good = checkCv(sampleCv(), { pages: 1 });
  assert.equal(good.counts.error, 0);
  const bad = newCv('work:general:professional', 'US');
  bad.personal.email = 'not-an-email'; bad.personal.photo = 'data:x'; bad.meta.include.photo = true;
  const r = checkCv(bad, { pages: 4 });
  const keys = r.findings.map((f) => f.key);
  for (const k of ['noName', 'badEmail', 'noEducation', 'photoAvoid', 'tooLong']) assert.ok(keys.includes(k), k);
  assert.ok(r.score < good.score);
});

test('keyword matching finds present and missing terms', () => {
  const ad = 'Graduate Design Engineer. You will use SolidWorks and ANSYS for finite element analysis. Experience of finite element analysis, GD&T and composite materials required. Knowledge of composite materials and Python is desirable. SolidWorks, Python.';
  const terms = extractKeywords(ad).map((k) => k.term);
  assert.ok(terms.includes('solidworks') && terms.includes('finite element analysis'));
  const m = matchKeywords(ad, toPlainText(sampleCv()));
  assert.ok(m.matched.some((k) => k.term === 'solidworks'));
  assert.ok(m.missing.some((k) => k.term.includes('composite')));
  assert.ok(m.coverage > 0 && m.coverage < 100);
});

test('cover letter follows national layout', () => {
  const fr = applyCountry(sampleCv(), 'FR'); fr.letter = { company: 'Exemple SA', subject: 'Candidature', body: 'Un.\n\nDeux.' };
  const tex = buildLetter(fr);
  assert.match(tex, /Objet :/); assert.match(tex, /Madame, Monsieur,/);
});
