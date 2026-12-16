// CV checker: content, structure, country fit and machine readability.
// Each finding: { level: 'error' | 'warn' | 'info' | 'ok', key, vars }. Text lives in the UI dictionaries.
import { country } from './countries.js';
import { template } from './templates.js';
import { bulletsOf, isEmptyItem, fullName } from './model.js';
import { sectionHasContent, toPlainText } from './latex.js';

const VERBS = {
  en: 'achieved analysed analyzed automated built calibrated coached collaborated commissioned completed conducted configured coordinated created cut decreased delivered designed developed diagnosed directed drafted drove engineered established evaluated executed expanded fabricated forecast founded generated grew identified implemented improved increased initiated installed integrated introduced investigated launched led machined managed manufactured mentored modelled modeled negotiated operated optimised optimized organised organized oversaw performed piloted planned prepared presented produced programmed proposed prototyped published ran raised rebuilt recommended redesigned reduced refactored researched resolved restructured reviewed saved scheduled secured served shipped simplified simulated sold solved specified streamlined supervised supported taught tested trained translated validated verified won wrote'.split(' '),
  fr: 'accompagné accru amélioré analysé animé assuré augmenté automatisé conçu conduit construit contribué coordonné créé défini déployé développé dirigé encadré effectué élaboré établi étudié évalué fabriqué formé géré identifié implémenté initié installé intégré lancé mené mesuré mis modélisé négocié optimisé organisé participé piloté planifié préparé présenté produit programmé proposé réalisé recherché rédigé réduit résolu simulé supervisé testé usiné validé vendu vérifié'.split(' '),
};
const WEAK = { en: ['responsible for', 'duties included', 'helped with', 'worked on', 'assisted with', 'tasked with', 'in charge of', 'participated in'],
  fr: ['responsable de', 'chargé de', 'chargée de', 'en charge de', 'missions :', 'tâches :', 'aide à', 'participation à'] };
const BUZZ = { en: ['hard-working', 'hardworking', 'team player', 'detail-oriented', 'self-motivated', 'go-getter', 'results-driven', 'dynamic', 'passionate', 'synergy', 'think outside the box', 'fast learner', 'proactive'],
  fr: ['dynamique', 'motivé', 'motivée', 'rigoureux', 'rigoureuse', 'passionné', 'passionnée', "esprit d'équipe", 'polyvalent', 'polyvalente', 'autonome', 'force de proposition'] };
const PRONOUN = { en: /\b(I|my|me|myself)\b/, fr: /\b(je|j'|mon|ma|mes)\b/i };
const STANDARD = /^(profile|summary|work experience|experience|professional experience|employment|education|projects|skills|technical skills|key skills|languages|certifications|awards|publications|volunteering|interests|references|research|teaching|leadership|activities|training|personal details)$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean);
const langKey = (lang) => (lang === 'fr' ? 'fr' : 'en');

/**
 * @param cv the CV
 * @param compiled optional { pages, text } from the compiled PDF (text = what a parser extracts)
 */
export function checkCv(cv, compiled = {}) {
  const out = [];
  const add = (group, level, key, vars = {}) => out.push({ group, level, key, vars });
  const p = cv.personal, c = country(cv.meta.country), t = template(cv.meta.template), lk = langKey(cv.meta.lang);
  const inc = cv.meta.include || {};
  const live = cv.sections.filter(sectionHasContent);
  const has = (type) => live.some((s) => s.type === type);
  const entries = live.filter((s) => ['experience', 'projects', 'volunteering', 'custom'].includes(s.type)).flatMap((s) => s.items.filter((i) => !isEmptyItem(i)));
  const bullets = entries.flatMap(bulletsOf);

  // --- Contact ---
  if (!fullName(cv)) add('contact', 'error', 'noName');
  if (!p.email) add('contact', 'error', 'noEmail');
  else if (!EMAIL.test(p.email.trim())) add('contact', 'error', 'badEmail');
  else if (/xx|cool|baby|sexy|killer|420|69$/i.test(p.email.split('@')[0])) add('contact', 'warn', 'casualEmail');
  if (!p.phone) add('contact', 'warn', 'noPhone');
  else if (!/^\+/.test(p.phone.trim())) add('contact', 'info', 'phoneNoCode');
  if (!p.city) add('contact', 'warn', 'noCity');
  if (!p.linkedin) add('contact', 'info', 'noLinkedin');
  if (!p.headline) add('contact', 'info', 'noHeadline');

  // --- Structure ---
  if (!has('education')) add('structure', 'error', 'noEducation');
  if (!has('experience') && !has('projects') && !has('volunteering')) add('structure', 'error', 'noExperience');
  if (!has('skills')) add('structure', 'warn', 'noSkills');
  const sw = words(cv.summary).length;
  if (!sw) add('structure', t.stage === 'academic' ? 'info' : 'warn', 'noSummary');
  else if (sw > 80) add('structure', 'warn', 'longSummary', { n: sw });
  else if (sw < 15) add('structure', 'info', 'shortSummary', { n: sw });
  for (const s of live) if ((s.title || '').trim() && !STANDARD.test(s.title.trim()) && lk === 'en') add('structure', 'warn', 'oddHeading', { title: s.title.trim() });
  for (const s of live.filter((x) => ['experience', 'education', 'volunteering'].includes(x.type))) {
    const its = s.items.filter((i) => !isEmptyItem(i));
    for (const it of its) {
      const label = it.title || it.degree || it.org || it.institution || '?';
      if (!it.start && !it.end && !it.current) add('structure', 'error', 'noDates', { item: label });
      else if (it.start && it.end && !it.current && it.end < it.start) add('structure', 'error', 'datesReversed', { item: label });
      if (s.type !== 'education' && !it.org) add('structure', 'warn', 'noOrg', { item: label });
    }
    const keyOf = (i) => (i.current ? '9999-99' : i.end || i.start || '');
    if (its.some((it, n) => n > 0 && keyOf(it) > keyOf(its[n - 1]))) add('structure', 'warn', 'notReverseChrono', { section: s.type });
  }
  const exp = live.filter((s) => s.type === 'experience').flatMap((s) => s.items.filter((i) => !isEmptyItem(i) && i.start)).sort((a, b) => (a.start < b.start ? -1 : 1));
  const months = (v) => Number(v.slice(0, 4)) * 12 + Number(v.slice(5, 7) || 1);
  for (let i = 1; i < exp.length; i++) {
    const prev = exp[i - 1];
    if (prev.current || !prev.end) continue;
    const gap = months(exp[i].start) - months(prev.end);
    if (gap > 6 && t.stage !== 'student') add('structure', 'info', 'gap', { n: gap, from: prev.end, to: exp[i].start });
  }

  // --- Writing ---
  if (entries.length && !bullets.length) add('writing', 'error', 'noBullets');
  if (bullets.length) {
    const first = (b) => words(b)[0].toLowerCase().replace(/[^\p{L}]/gu, '');
    const verbShare = bullets.filter((b) => VERBS[lk].includes(first(b))).length / bullets.length;
    const numShare = bullets.filter((b) => /\d/.test(b)).length / bullets.length;
    if (verbShare < 0.6) add('writing', 'warn', 'fewVerbs', { pct: Math.round(verbShare * 100) });
    else add('writing', 'ok', 'verbsOk', { pct: Math.round(verbShare * 100) });
    if (numShare < 0.3) add('writing', 'warn', 'fewNumbers', { pct: Math.round(numShare * 100) });
    else add('writing', 'ok', 'numbersOk', { pct: Math.round(numShare * 100) });
    const long = bullets.filter((b) => words(b).length > 32);
    if (long.length) add('writing', 'warn', 'longBullets', { n: long.length, ex: `${long[0].slice(0, 60)}…` });
    const all = bullets.join('\n').toLowerCase();
    const weak = WEAK[lk].filter((w) => all.includes(w));
    if (weak.length) add('writing', 'warn', 'weakPhrases', { list: weak.join(', ') });
    if (bullets.some((b) => PRONOUN[lk].test(b))) add('writing', 'warn', 'pronouns');
    const starts = bullets.map(first), rep = [...new Set(starts.filter((v, i) => v && starts.indexOf(v) !== i && starts.filter((x) => x === v).length >= 3))];
    if (rep.length) add('writing', 'info', 'repeatedVerb', { list: rep.join(', ') });
  }
  for (const it of live.filter((s) => s.type === 'experience').flatMap((s) => s.items.filter((i) => !isEmptyItem(i)))) {
    const n = bulletsOf(it).length;
    if (n === 1 || n > 7) add('writing', 'info', n === 1 ? 'tooFewBullets' : 'tooManyBullets', { item: it.title || it.org, n });
  }
  const text = toPlainText(cv), lower = text.toLowerCase();
  const whole = (w) => new RegExp(`(?<![\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u');
  const buzz = BUZZ[lk].filter((w) => whole(w).test(lower));
  if (buzz.length) add('writing', 'info', 'buzzwords', { list: buzz.join(', ') });
  if (/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(JSON.stringify(cv.personal) + cv.summary + JSON.stringify(cv.sections))) add('writing', 'warn', 'emoji');
  const skillCount = live.filter((s) => s.type === 'skills').flatMap((s) => s.items).flatMap((i) => String(i.items || '').split(/[,;]/)).filter((x) => x.trim()).length;
  if (has('skills') && skillCount < 5) add('writing', 'info', 'fewSkills', { n: skillCount });
  if (skillCount > 40) add('writing', 'info', 'manySkills', { n: skillCount });
  if (/\b(microsoft office|ms office|word|internet)\b/i.test(live.filter((s) => s.type === 'skills').map((s) => JSON.stringify(s.items)).join(' ')) && t.stage !== 'student') add('writing', 'info', 'basicSkills');

  // --- Country fit ---
  const cn = c.name.en;
  if (inc.photo && p.photo && c.photo === 'avoid') add('country', 'error', 'photoAvoid', { country: cn });
  if ((!inc.photo || !p.photo) && c.photo === 'expected') add('country', 'warn', 'photoExpected', { country: cn });
  if (inc.photo && p.photo) add('country', 'info', 'photoAts');
  for (const k of ['dob', 'nationality', 'marital', 'gender']) {
    if (inc[k] && p[k] && c.fields[k] === 'avoid') add('country', 'error', 'fieldAvoid', { field: k, country: cn });
    if ((!inc[k] || !p[k]) && c.fields[k] === 'expected') add('country', 'warn', 'fieldExpected', { field: k, country: cn });
  }
  if ((!inc.workAuth || !p.workAuth) && c.fields.workAuth === 'expected') add('country', 'warn', 'fieldExpected', { field: 'workAuth', country: cn });
  if (cv.meta.paper !== c.paper) add('country', 'warn', 'paper', { country: cn, paper: c.paper === 'letter' ? 'US Letter' : 'A4' });
  if (c.footer?.signature && !cv.meta.footer?.signature) add('country', 'info', 'signature', { country: cn });
  if (c.footer?.declaration && !cv.meta.footer?.declaration) add('country', 'info', 'declaration', { country: cn });
  if (c.footer?.consent && !cv.meta.footer?.consent) add('country', 'info', 'consent', { country: cn });
  if (c.references === 'list' && !has('references')) add('country', 'info', 'referees', { country: cn });
  if (compiled.pages) {
    const max = t.stage === 'academic' ? 99 : t.stage === 'student' ? c.pages[0] : c.pages[1];
    if (compiled.pages > max) add('country', 'error', 'tooLong', { pages: compiled.pages, max, country: cn });
    else add('country', 'ok', 'lengthOk', { pages: compiled.pages, max, country: cn });
  }

  // --- Machine readability (needs the compiled PDF text) ---
  if (compiled.text) {
    const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const pdf = norm(compiled.text);
    const must = [fullName(cv), p.email, p.phone, ...bullets.slice(0, 6)].filter(Boolean);
    const missing = must.filter((m) => !pdf.includes(norm(m).slice(0, 40)));
    if (missing.length) add('machine', 'error', 'extractMissing', { ex: missing[0].slice(0, 50) });
    else add('machine', 'ok', 'extractOk');
    if (/[ﬀ-ﬆ]/.test(compiled.text)) add('machine', 'error', 'ligatures');
    if (/[-�]/.test(compiled.text)) add('machine', 'error', 'badGlyphs');
    add('machine', 'ok', 'singleColumn');
  }

  const penalty = out.reduce((n, f) => n + (f.level === 'error' ? 10 : f.level === 'warn' ? 4 : f.level === 'info' ? 1 : 0), 0);
  return { score: Math.max(0, 100 - penalty), findings: out,
    counts: { error: out.filter((f) => f.level === 'error').length, warn: out.filter((f) => f.level === 'warn').length, info: out.filter((f) => f.level === 'info').length } };
}
