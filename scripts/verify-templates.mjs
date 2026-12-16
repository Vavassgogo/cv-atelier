// Compiles every template, every country profile and every font x layout pair with the bundled engine,
// then extracts the PDF text (pdftotext) and checks it the way an ATS would receive it.
// Usage: node scripts/verify-templates.mjs [outDir]     Requires: fetched Tectonic, poppler-utils.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sampleCv, applyTemplate, applyCountry, fullName, bulletsOf } from '../src/core/model.js';
import { buildCv } from '../src/core/latex.js';
import { buildLetter } from '../src/core/letter.js';
import { allTemplates, STYLES, FONTS } from '../src/core/templates.js';
import { COUNTRIES } from '../src/core/countries.js';
import { checkCv } from '../src/core/ats.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const osName = { win32: 'win', darwin: 'mac', linux: 'linux' }[process.platform];
const engine = path.join(root, 'resources', 'bin', `${osName}-${process.arch}`, process.platform === 'win32' ? 'tectonic.exe' : 'tectonic');
const out = path.resolve(process.argv[2] || 'verify-out');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const PHOTO = `data:image/jpeg;base64,${fs.readFileSync(path.join(root, 'tests', 'fixtures', 'photo.jpg')).toString('base64')}`;
const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ');
let fail = 0, n = 0;

function run(name, cv, tex) {
  n += 1;
  const dir = path.join(out, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'cv.tex'), tex);
  fs.writeFileSync(path.join(dir, 'photo.jpg'), Buffer.from(PHOTO.split(',')[1], 'base64'));
  const problems = [];
  try {
    execFileSync(engine, ['--chatter', 'minimal', 'cv.tex'], { cwd: dir, stdio: 'pipe' });
    const text = execFileSync('pdftotext', [path.join(dir, 'cv.pdf'), '-'], { encoding: 'utf8' });
    const pages = Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [path.join(dir, 'cv.pdf')], { encoding: 'utf8' }))[1]);
    const flat = norm(text);
    const bullets = cv.sections.flatMap((s) => s.items).flatMap(bulletsOf);
    for (const must of [fullName(cv), cv.personal.email, cv.personal.phone, ...bullets]) if (!flat.includes(norm(must).slice(0, 45))) problems.push(`missing "${must.slice(0, 40)}"`);
    if (/[ﬀ-ﬆ]/.test(text)) problems.push('ligature glyphs in text layer');
    if (/[-�]/.test(text)) problems.push('unmapped glyphs in text layer');
    const order = ['education', 'experience'].map((k) => flat.indexOf(norm(cv.sections.find((s) => s.type === k).items[0].bullets.split('\n')[0]).slice(0, 30)));
    const expected = cv.sections.findIndex((s) => s.type === 'education') < cv.sections.findIndex((s) => s.type === 'experience');
    if ((order[0] < order[1]) !== expected) problems.push('reading order differs from section order');
    const errs = checkCv(cv, { pages, text }).findings.filter((f) => f.group === 'machine' && f.level === 'error');
    if (errs.length) problems.push(`checker: ${errs.map((e) => e.key)}`);
    if (!problems.length) fs.rmSync(dir, { recursive: true, force: true });
  } catch (e) { problems.push(`compile failed: ${String(e.stderr || e).split('\n').filter((l) => /error/i.test(l)).slice(0, 3).join(' | ')}`); }
  if (problems.length) { fail += 1; console.log(`FAIL ${name}: ${problems.join('; ')}`); }
}

// Characters that fonts most often mis-map in the PDF text layer: hyphen, apostrophe, f-ligatures, symbols.
const TORTURE = "Fixed a drawing-check office waffle fjord: it's C++/C# R&D, 50% a_b";
const base = sampleCv;
const sample = () => { const cv = base(); cv.sections.find((s) => s.type === 'experience').items[0].bullets += `\n${TORTURE}`; return cv; };
const full = () => { const cv = sample(); Object.assign(cv.personal, { photo: PHOTO, dob: '2003-04-12', birthplace: 'Leeds', nationality: 'British', marital: 'Single', gender: 'Male', licence: 'B', workAuth: 'Graduate visa', notice: '1 month', address: '1 Example Street' }); cv.meta.footer.place = 'Glasgow'; return cv; };
// Templates that share layout, typeface and section order produce the same LaTeX: compile one of each.
const seen = new Set();
for (const t of allTemplates()) { const sig = `${t.style}|${t.font}|${t.sections}`; if (seen.has(sig)) continue; seen.add(sig); const cv = applyTemplate(sample(), t.id); run(`template-${t.id.replace(/:/g, '-')}`, cv, buildCv(cv).tex); }
console.log(`${allTemplates().length} templates resolve to ${seen.size} distinct layouts`);
for (const c of COUNTRIES) {
  const cv = applyCountry(full(), c.code);
  Object.keys(cv.meta.include).forEach((k) => { cv.meta.include[k] = true; });
  Object.assign(cv.meta.footer, { signature: true, declaration: true, consent: true, consentText: 'Consent clause ąęłńóśźż äöüß éèêç ñ øå.' });
  run(`country-${c.code}`, cv, buildCv(cv).tex);
}
for (const s of Object.keys(STYLES)) for (const f of Object.keys(FONTS)) { const cv = full(); Object.assign(cv.meta, { style: s, font: f, fontSize: 11, margin: 'narrow' }); cv.meta.include.photo = true; run(`style-${s}-${f}`, cv, buildCv(cv).tex); }
for (const code of ['GB', 'FR', 'DE']) { const cv = applyCountry(sampleCv(), code); cv.letter = { recipient: 'Dr A. Smith', company: 'Example & Co', address: '1 Street\nCity', subject: 'Application: ref #42', body: 'First paragraph, 100% mine.\n\nSecond paragraph.' };
  n += 1; const dir = path.join(out, `letter-${code}`); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'cv.tex'), buildLetter(cv));
  try { execFileSync(engine, ['--chatter', 'minimal', 'cv.tex'], { cwd: dir, stdio: 'pipe' }); fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { fail += 1; console.log(`FAIL letter-${code}: ${String(e.stderr).slice(0, 300)}`); } }
console.log(`${n - fail}/${n} documents compiled and passed text-extraction checks`);
process.exit(fail ? 1 : 0);
