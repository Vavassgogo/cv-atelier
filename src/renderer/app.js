// CV Atelier interface. Plain DOM, no framework: state -> render functions.
import { t, setUiLang, uiLang, fieldLabel } from './i18n.js';
import { STYLES, FONTS, ACCENTS, TRACKS, GROUPS, FIXED, template, fieldsFor, goalsFor } from '../core/templates.js';
import { COUNTRIES, REGIONS, country } from '../core/countries.js';
import { CV_LANGS, DATE_STYLES, CONSENT_CLAUSES, cvStr } from '../core/cvstrings.js';
import { SECTION_TYPES, newCv, newSection, sampleCv, applyTemplate, applyCountry, fullName, isEmptyItem } from '../core/model.js';
import { buildCv, toPlainText } from '../core/latex.js';
import { buildLetter, letterDefaults, letterStats } from '../core/letter.js';
import { checkCv } from '../core/ats.js';
import { matchKeywords } from '../core/keywords.js';
import { renderPdf, applyZoom } from './preview.js';

const api = window.api;
const $ = (id) => document.getElementById(id);
const STEPS = ['template', 'country', 'details', 'content', 'design', null, 'check', 'match', 'letter'];
const DRAFT_KEY = 'cv-atelier-draft', LANG_KEY = 'cv-atelier-ui-lang';

const state = { cv: newCv(), step: 'template', filePath: null, dirty: false, tplTrack: null, tplQuery: '', ctyQuery: '', view: 'cv', zoom: 1,
  compiled: { cv: null, letter: null }, status: 'idle', error: null, progress: '', result: null, open: new Set() };

/** Tiny hyperscript helper. */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !k.includes('-')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
const L = (o) => o[uiLang()] || o.en;
const ICONS = {
  new: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M12 12v6 M9 15h6', open: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  save: 'M5 3h11l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z M8 3v5h7V3 M8 21v-7h8v7', export: 'M12 15V3 M8 7l4-4 4 4 M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6',
  chev: 'M9 6l6 6-6 6', down: 'M6 9l6 6 6-6', up: 'M12 19V5 M6 11l6-6 6 6', arrowdown: 'M12 5v14 M6 13l6 6 6-6', x: 'M6 6l12 12 M18 6L6 18', plus: 'M12 5v14 M5 12h14',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', eyeoff: 'M3 3l18 18 M10.6 5.1A9.8 9.8 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9 M6.5 6.6C3.7 8.5 2 12 2 12s4 7 10 7a9.6 9.6 0 0 0 4.3-1',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4', zoomin: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4 M11 8v6 M8 11h6', zoomout: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4 M8 11h6',
  fit: 'M4 9V5h4 M20 9V5h-4 M4 15v4h4 M20 15v4h-4', doc: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h4', history: 'M3 12a9 9 0 1 0 3-6.7 M3 4v5h5 M12 8v4l3 2',
};
const icon = (name) => { const el = h('span', { class: 'ic', 'aria-hidden': 'true' }); el.innerHTML = `<svg viewBox="0 0 24 24"><path d="${ICONS[name]}"/></svg>`; return el; };
const iconBtn = (name, label, onclick, extra = {}) => h('button', { class: `icon ${extra.cls || ''}`, type: 'button', title: label, 'aria-label': label, disabled: extra.disabled, onclick }, icon(name));
const pill = (level) => h('span', { class: `pill ${level}` }, t(`lvl.${level}`));
const btn = (label, onclick, cls = '', ic = null) => h('button', { class: `btn ${cls}`, type: 'button', onclick }, ic ? icon(ic) : '', label);
const seg = (options, value, onpick) => h('div', { class: 'seg' }, options.map(([v, label]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => onpick(v) }, label)));

function toast(msg, action) {
  const el = $('toast');
  el.replaceChildren(msg, action ? h('button', { onclick: action.run }, action.label) : '');
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 4500);
}

// ---------- change tracking, autosave, compile ----------
let saveTimer, compileTimer, compileSeq = 0;
function changed({ rerender = false, compile = true } = {}) {
  if (!state.dirty) { state.dirty = true; api.setDirty(true); }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state.cv)); } catch { /* storage full: file save still works */ } }, 600);
  if (compile) scheduleCompile();
  runCheck();
  renderTop();
  if (rerender) renderPanel();
}
function scheduleCompile(delay = 900) {
  clearTimeout(compileTimer);
  state.status = 'busy';
  renderStatus();
  compileTimer = setTimeout(compileNow, delay);
}
function currentJob(which) {
  if (which === 'letter') return { name: 'letter', tex: buildLetter(state.cv) };
  const { tex, hasPhoto } = buildCv(state.cv);
  return { name: 'cv', tex, photo: hasPhoto ? state.cv.personal.photo : '' };
}
async function compileNow() {
  const seq = ++compileSeq, which = state.view;
  state.status = 'busy'; state.progress = '';
  renderStatus();
  let r;
  try { r = await api.compile(currentJob(which)); } catch (e) { r = { ok: false, reason: 'latex', log: String(e) }; }
  if (seq !== compileSeq || r.reason === 'superseded') return;
  if (!r.ok) { state.status = 'fail'; state.error = r; renderPreviewBody(); renderStatus(); return; }
  const bytes = new Uint8Array(r.pdf);
  state.error = null;
  renderPreviewBody();
  try {
    const info = await renderPdf(bytes.slice(), $('pv-pages'), state.zoom);
    if (seq !== compileSeq) return;
    state.compiled[which] = { bytes, ...info };
    state.status = 'ready';
  } catch (e) { state.status = 'fail'; state.error = { reason: 'latex', log: String(e) }; renderPreviewBody(); }
  renderStatus();
  if (which === 'cv') { runCheck(); if (state.step === 'check') renderPanel(); }
}
function runCheck() {
  const c = state.compiled.cv;
  state.result = checkCv(state.cv, c ? { pages: c.pages, text: c.text } : {});
  renderRail();
}

// ---------- top bar ----------
const exportName = (kind = cvStr(state.cv.meta.lang).cv) => `${fullName(state.cv).replace(/\s+/g, '_') || 'My'}_${kind.replace(/\s+/g, '_')}`.normalize('NFD').replace(/[̀-ͯ]/g, '');
function renderTop() {
  const name = state.filePath ? state.filePath.split(/[\\/]/).pop() : t('top.untitled');
  const list = h('div', { class: 'menu-list', hidden: true },
    h('button', { onclick: () => doExport('tex') }, t('top.exportTex')),
    h('button', { onclick: () => doExport('txt') }, t('top.exportTxt')),
    h('button', { onclick: () => doExport('letter') }, t('top.exportLetter')));
  const more = h('button', { class: 'btn', type: 'button', title: t('top.more'), 'aria-label': t('top.more'), onclick: (e) => { e.stopPropagation(); list.hidden = !list.hidden; } }, icon('down'));
  const mark = h('span', { class: 'mark' });
  mark.innerHTML = '<svg viewBox="0 0 14 14"><path d="M2 3h6M2 6.5h10M2 10h7" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';
  $('topbar').replaceChildren(
    h('div', { class: 'brand' }, mark, 'CV Atelier'),
    h('div', { class: 'docname' }, h('b', {}, name), state.dirty ? h('span', { class: 'pill warn', style: 'margin-left:8px' }, t('top.unsaved')) : ''),
    btn(t('top.new'), () => confirmNew(), 'ghost', 'new'), btn(t('top.open'), () => openProject(), 'ghost', 'open'), btn(t('top.save'), () => saveProject(false), 'ghost', 'save'),
    h('span', { class: 'vsep' }), btn(t('top.export'), () => doExport('pdf'), 'primary', 'export'), h('div', { class: 'menu' }, more, list), h('span', { class: 'vsep' }),
    seg([['en', 'EN'], ['fr', 'FR']], uiLang(), (v) => { setUiLang(v); localStorage.setItem(LANG_KEY, v); document.documentElement.lang = v; renderAll(); }));
}
document.addEventListener('click', () => document.querySelectorAll('.menu-list').forEach((m) => { m.hidden = true; }));

// ---------- rail ----------
function renderRail() {
  let n = 0;
  $('rail').replaceChildren(h('div', { class: 'rail-label' }, t('rail.build')), ...STEPS.map((s) => {
    if (!s) return h('div', { class: 'rail-label' }, t('rail.review'));
    n += 1;
    const errs = s === 'check' && state.result ? state.result.counts.error : 0;
    return h('button', { class: 'step', type: 'button', title: t(`step.${s}`), 'aria-current': s === state.step ? 'step' : null, onclick: () => goStep(s) },
      h('span', { class: 'n' }, n), h('span', { class: 'l' }, t(`step.${s}`)),
      s === 'check' && state.result ? h('span', { class: `badge ${errs ? '' : 'good'}` }, errs || '✓') : '');
  }));
  renderScore();
}
function goStep(s) {
  state.step = s;
  const view = s === 'letter' ? 'letter' : 'cv';
  if (view !== state.view) { state.view = view; renderPreview(); scheduleCompile(50); }
  renderRail(); renderPanel();
  $('panel').scrollTop = 0;
}

// ---------- form helpers ----------
function field(label, obj, key, o = {}) {
  const common = { value: obj[key] ?? '', placeholder: o.placeholder || '', oninput: (e) => { obj[key] = e.target.value; o.after?.(e.target.value); changed({ compile: o.compile !== false }); } };
  let input;
  if (o.kind === 'area') input = h('textarea', { ...common, rows: o.rows || 4, spellcheck: true });
  else if (o.kind === 'select') input = h('select', { onchange: (e) => { obj[key] = e.target.value; changed({ rerender: !!o.rerender }); } }, o.options.map(([v, lab]) => h('option', { value: v, selected: v === String(obj[key]) }, lab)));
  else input = h('input', { ...common, type: o.type || 'text', spellcheck: o.type ? false : true });
  return h('label', { class: `field ${o.full ? 'full' : ''}` }, h('span', { class: 'row' }, label, o.badge || ''), input, o.hint ? h('span', { class: 'hint' }, o.hint) : '');
}
const check = (label, obj, key, o = {}) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!obj[key], onchange: (e) => { obj[key] = e.target.checked; changed({ rerender: !!o.rerender }); } }), label);
const head = (title, lead) => h('header', {}, h('h1', {}, title), h('p', { class: 'lead' }, lead));

const thumb = (style, font) => h('img', { src: `assets/thumbs/${style}-${font}.png`, alt: '', loading: 'lazy' });
const layoutLine = (x) => t('tpl.layoutLine', { style: L(STYLES[x.style]), font: FONTS[x.font].label.split(' (')[0] });
const tplCard = (x, cur, wide = false) => h('button', { class: `tpl ${wide ? 'wide' : ''}`, type: 'button', 'aria-pressed': String(x.id === cur.id), onclick: () => { applyTemplate(state.cv, x.id); changed({ rerender: true }); } },
  thumb(x.style, x.font), h('div', {}, h('b', {}, L(x.name)), h('span', {}, L(x.desc)), h('small', {}, layoutLine(x))));

// ---------- step: template ----------
function panelTemplate() {
  const cur = template(state.cv.meta.template);
  const track = state.tplTrack || cur.track;
  const tabs = h('div', { class: 'tracks', role: 'tablist' }, Object.keys(TRACKS).map((k) => h('button', { type: 'button', role: 'tab', 'aria-pressed': String(k === track), onclick: () => { state.tplTrack = k; state.tplQuery = ''; renderPanel(); } }, L(TRACKS[k]))));
  const tips = h('div', { class: 'callout' }, h('h3', {}, `${t('tpl.tips')}: ${cur.fieldName ? `${L(cur.fieldName)}, ` : ''}${L(cur.name).toLowerCase()}`), h('ul', {}, L(cur.tips).map((x) => h('li', {}, x))),
    h('p', { class: 'caveat' }, `${t('tpl.order')}: ${cur.sections.map((x) => t(`sec.${x}`)).join(' → ')}`));
  if (!TRACKS[track].sub) {
    return [head(t('tpl.title'), t('tpl.lead')), tabs, h('div', { class: 'goal-grid' }, FIXED.filter((x) => x.track === track).map((x) => tplCard(x, cur))), cur.track === track ? tips : ''];
  }
  const fields = fieldsFor(track), active = cur.track === track ? cur.field : null;
  const items = h('div', { class: 'items' });
  const fill = () => {
    const q = state.tplQuery.trim().toLowerCase();
    const shown = fields.filter((f) => !q || `${f.name.en} ${f.name.fr} ${f.tools}`.toLowerCase().includes(q));
    items.replaceChildren(...(shown.length ? Object.keys(GROUPS).flatMap((g) => {
      const fs = shown.filter((f) => f.group === g);
      return fs.length ? [h('h3', {}, L(GROUPS[g])), ...fs.map((f) => h('button', { class: 'fitem', type: 'button', 'aria-pressed': String(f.id === active),
        onclick: () => { const goal = goalsFor(track, f.id).find((x) => x.id === cur.goal) || goalsFor(track, f.id)[0]; applyTemplate(state.cv, `${track}:${f.id}:${goal.id}`); changed({ rerender: true }); } }, L(f.name)))] : [];
    }) : [h('p', { class: 'empty' }, t('tpl.noField'))]));
  };
  fill();
  const list = h('div', { class: 'fieldlist' }, h('header', {}, h('h2', {}, L(TRACKS[track].sub), h('span', {}, t('tpl.fieldCount', { n: fields.length }))),
    h('div', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: t('tpl.searchField'), value: state.tplQuery, oninput: (e) => { state.tplQuery = e.target.value; fill(); } }))), items);
  const right = active
    ? h('div', {}, h('h2', {}, L(cur.fieldName)), h('p', { class: 'lead', style: 'margin-top:2px' }, t('tpl.goal')),
      h('div', { class: 'goal-list' }, goalsFor(track, active).map((g) => tplCard(template(`${track}:${active}:${g.id}`), cur, true))), tips)
    : h('div', { class: 'callout' }, t('tpl.pickField', { what: L(TRACKS[track].sub).toLowerCase() }));
  return [head(t('tpl.title'), t('tpl.lead')), tabs, h('div', { class: 'picker' }, list, right)];
}

// ---------- step: country ----------
function panelCountry() {
  const cv = state.cv, c = country(cv.meta.country), q = state.ctyQuery.toLowerCase();
  const list = h('div', { class: 'fieldlist' }, h('header', {}, h('div', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: t('cty.search'), value: state.ctyQuery, oninput: (e) => { state.ctyQuery = e.target.value; fill(); } }))), h('div', { class: 'items' }));
  const fill = () => {
    const qq = state.ctyQuery.toLowerCase();
    list.lastChild.replaceChildren(...Object.keys(REGIONS).flatMap((r) => {
      const items = COUNTRIES.filter((x) => x.region === r && (`${x.name.en} ${x.name.fr} ${x.code}`.toLowerCase().includes(qq)));
      return items.length ? [h('h3', {}, L(REGIONS[r])), ...items.map((x) => h('button', { class: 'fitem', type: 'button', 'aria-pressed': String(x.code === c.code),
        onclick: () => { applyCountry(cv, x.code); changed({ rerender: true }); } }, L(x.name)))] : [];
    }));
  };
  fill(); void q;
  const g = (label, value) => h('div', {}, h('dt', {}, label), h('dd', {}, value));
  const f = cv.meta.footer;
  return [head(t('cty.title'), t('cty.lead')), h('div', { class: 'cty-layout' }, list, h('div', {},
    h('div', { class: 'card' }, h('h2', {}, L(c.name)), h('dl', { class: 'glance' },
      g(t('cty.doc'), c.doc), g(t('cty.paper'), c.paper === 'letter' ? 'US Letter' : 'A4'), g(t('cty.photo'), pill(c.photo)), g(t('cty.dob'), pill(c.fields.dob)),
      g(t('cty.nationality'), pill(c.fields.nationality)), g(t('cty.marital'), pill(c.fields.marital)), g(t('cty.workAuth'), pill(c.fields.workAuth)), g(t('cty.refs'), t(`refs.${c.references}`))),
      h('p', { class: 'caveat' }, `${t('cty.length')}: ${t('cty.pages', { a: c.pages[0], b: c.pages[1] })}.`)),
    h('div', { class: 'card' }, h('h2', {}, t('cty.notes')), h('ul', { class: 'notes' }, L(c.notes).map((x) => h('li', {}, x))), h('p', { class: 'caveat' }, t('cty.caveat'))),
    h('div', { class: 'card' }, h('h2', {}, t('cty.settings')), h('div', { class: 'grid three' },
      field(t('cty.lang'), cv.meta, 'lang', { kind: 'select', options: Object.entries(CV_LANGS) }),
      field(t('cty.dateStyle'), cv.meta, 'dateStyle', { kind: 'select', options: Object.entries(DATE_STYLES) }),
      field(t('des.paper'), cv.meta, 'paper', { kind: 'select', options: [['a4', 'A4'], ['letter', 'US Letter']] })),
      h('div', { style: 'margin-top:14px;display:grid;gap:8px' },
        check(t('cty.signature'), f, 'signature', { rerender: true }), check(t('cty.declaration'), f, 'declaration', { rerender: true }),
        f.signature || f.declaration ? field(t('cty.place'), f, 'place') : '',
        check(t('cty.consent'), f, 'consent', { rerender: true }),
        f.consent ? field(t('cty.consentText'), f, 'consentText', { kind: 'area', rows: 2, placeholder: CONSENT_CLAUSES[c.code] || '' }) : ''))))];
}

// ---------- step: details ----------
async function choosePhoto() {
  const r = await api.pickPhoto();
  if (!r) return;
  if (r.error) { toast(t('msg.photoLarge')); return; }
  const img = new Image();
  img.onload = () => {
    const k = Math.min(1, 700 / Math.max(img.width, img.height)), cvs = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    cvs.getContext('2d').drawImage(img, 0, 0, cvs.width, cvs.height);
    state.cv.personal.photo = cvs.toDataURL('image/jpeg', 0.9);
    state.cv.meta.include.photo = true;
    changed({ rerender: true });
  };
  img.src = r.dataUrl;
}
function panelDetails() {
  const cv = state.cv, p = cv.personal, c = country(cv.meta.country), inc = cv.meta.include;
  const f = (key, o = {}) => field(t(`f.${key}`), p, key, { ...o, hint: o.hint ? t(`f.${key}.hint`) : '' });
  const sensitive = (key, o = {}) => h('div', {}, field(t(`f.${key}`), p, key, { badge: pill(c.fields[key]), ...o }), h('div', { style: 'margin-top:4px' }, check(t('det.include'), inc, key)));
  return [head(t('det.title'), t('det.lead')),
    h('div', { class: 'card' }, h('h2', {}, t('det.identity')), h('div', { class: 'grid' }, f('firstName'), f('lastName'), f('headline', { full: true, hint: true }),
      f('email', { type: 'email' }), f('phone', { type: 'tel', hint: true }), f('city'), c.address === 'full' ? f('address') : '')),
    h('div', { class: 'card' }, h('h2', {}, t('det.links')), h('div', { class: 'grid three' }, f('linkedin', { placeholder: 'linkedin.com/in/…' }), f('github', { placeholder: 'github.com/…' }), f('website'))),
    h('div', { class: 'card' }, h('h2', {}, t('det.personal')), h('p', { class: 'sub' }, t('det.personalLead', { country: L(c.name) })),
      h('div', { class: 'grid' }, sensitive('dob', { type: 'date' }), sensitive('birthplace'), sensitive('nationality'), sensitive('workAuth'), sensitive('marital'), sensitive('gender'), sensitive('licence'), f('notice'))),
    h('div', { class: 'card' }, h('h2', { class: 'row' }, t('det.photo'), pill(c.photo)), h('p', { class: 'sub', style: 'margin-top:4px' }, t('det.photoHint')),
      h('div', { class: 'row' }, p.photo ? h('img', { src: p.photo, alt: '', style: 'width:64px;height:80px;object-fit:cover;border-radius:4px;border:1px solid var(--line-strong)' }) : '',
        btn(t('det.choosePhoto'), choosePhoto), p.photo ? btn(t('det.removePhoto'), () => { p.photo = ''; changed({ rerender: true }); }, 'danger') : '', p.photo ? check(t('det.include'), inc, 'photo') : ''))];
}

// ---------- step: content ----------
const move = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; changed({ rerender: true }); };
function itemEditor(sec, it, i) {
  const fields = SECTION_TYPES[sec.type].fields;
  const inputs = fields.map(([key, kind]) => {
    const label = fieldLabel(sec.type, key), hint = fieldLabel(sec.type, key, '.hint');
    if (kind === 'check') return h('div', { style: 'align-self:end;padding-bottom:8px' }, check(label, it, key, { rerender: true }));
    if (kind === 'month') return key === 'end' && it.current ? '' : field(label, it, key, { type: 'month' });
    if (kind === 'bullets') return field(label, it, key, { kind: 'area', rows: 4, full: true, hint });
    if (kind === 'long') return field(label, it, key, { kind: 'area', rows: 2, full: true, hint });
    return field(label, it, key, { hint, placeholder: '' });
  });
  if (!SECTION_TYPES[sec.type].repeat) return h('div', { class: 'grid' }, inputs);
  const title = it.title || it.degree || it.name || it.label || it.language || it.heading || t('con.entry', { n: i + 1 });
  return h('div', { class: 'item' }, h('div', { class: 'item-head' }, h('span', {}, title), h('span', { class: 'spacer' }),
    iconBtn('up', t('con.up'), () => move(sec.items, i, -1), { disabled: i === 0 }), iconBtn('arrowdown', t('con.down'), () => move(sec.items, i, 1), { disabled: i === sec.items.length - 1 }),
    iconBtn('x', t('con.remove'), () => { sec.items.splice(i, 1); changed({ rerender: true }); }, { cls: 'del' })),
  h('div', { class: 'grid' }, inputs));
}
function sectionEditor(sec, i) {
  const cv = state.cv, def = SECTION_TYPES[sec.type], n = sec.items.filter((x) => !isEmptyItem(x)).length;
  const isOpen = state.open.has(sec.id);
  const d = h('details', { class: `card section ${sec.visible === false ? 'hidden-sec' : ''}`, open: isOpen, ontoggle: (e) => { if (e.target.open) state.open.add(sec.id); else state.open.delete(sec.id); } },
    h('summary', {}, h('span', { class: 'chev' }, icon('chev')), h('h2', {}, sec.title || t(`sec.${sec.type}`)), h('span', { class: 'count' }, def.repeat ? n : ''), h('span', { class: 'spacer' }),
      iconBtn('up', t('con.up'), (e) => { e.preventDefault(); move(cv.sections, i, -1); }, { disabled: i === 0 }), iconBtn('arrowdown', t('con.down'), (e) => { e.preventDefault(); move(cv.sections, i, 1); }, { disabled: i === cv.sections.length - 1 }),
      iconBtn(sec.visible === false ? 'eyeoff' : 'eye', sec.visible === false ? t('con.show') : t('con.hide'), (e) => { e.preventDefault(); sec.visible = sec.visible === false; changed({ rerender: true }); }),
      iconBtn('x', t('con.remove'), (e) => { e.preventDefault(); if (n === 0 || window.confirm(t('con.confirmRemove'))) { cv.sections.splice(i, 1); changed({ rerender: true }); } }, { cls: 'del' })));
  const body = h('div', { class: 'section-body' });
  if (sec.type === 'references') body.append(h('div', { style: 'margin-bottom:10px' }, check(t('con.refsOnRequest'), sec, 'onRequest', { rerender: true })));
  if (!(sec.type === 'references' && sec.onRequest)) {
    body.append(...sec.items.map((it, k) => itemEditor(sec, it, k)));
    if (def.repeat) body.append(h('div', { class: 'addrow' }, btn(t('con.add'), () => { sec.items.push({}); state.open.add(sec.id); changed({ rerender: true, compile: false }); }, 'small', 'plus'),
      h('span', { class: 'spacer' }), h('label', { class: 'field', style: 'flex:0 1 280px' }, h('input', { value: sec.title || '', placeholder: t('con.customTitle'), oninput: (e) => { sec.title = e.target.value; changed(); } }))));
  }
  d.append(body);
  return d;
}
function panelContent() {
  const cv = state.cv, tips = template(cv.meta.template);
  const wc = h('span', { class: 'hint' }, t('con.words', { n: cv.summary.trim() ? cv.summary.trim().split(/\s+/).length : 0 }));
  const add = h('select', { onchange: (e) => { if (!e.target.value) return; const s = newSection(e.target.value); if (SECTION_TYPES[s.type].repeat) s.items.push({}); cv.sections.push(s); state.open.add(s.id); changed({ rerender: true, compile: false }); } },
    h('option', { value: '' }, `+ ${t('con.addSection')}`), Object.keys(SECTION_TYPES).map((k) => h('option', { value: k }, t(`sec.${k}`))));
  return [head(t('con.title'), t('con.lead')),
    h('div', { class: 'callout', style: 'margin-bottom:12px' }, h('h3', {}, `${t('tpl.tips')}: ${tips.fieldName ? `${L(tips.fieldName)}, ` : ''}${L(tips.name).toLowerCase()}`), h('ul', {}, L(tips.tips).map((x) => h('li', {}, x)))),
    h('div', { class: 'card' }, h('h2', {}, t('con.summary')), field('', cv, 'summary', { kind: 'area', rows: 4, hint: t('con.summary.hint'), after: (v) => { wc.textContent = t('con.words', { n: v.trim() ? v.trim().split(/\s+/).length : 0 }); } }), wc),
    cv.sections.map(sectionEditor),
    h('label', { class: 'field', style: 'max-width:260px' }, add)];
}

// ---------- step: design ----------
function panelDesign() {
  const m = state.cv.meta, set = (k, v) => { m[k] = v; changed({ rerender: true }); };
  return [head(t('des.title'), t('des.lead')),
    h('div', { class: 'card' }, h('h2', {}, t('des.layout')), h('div', { class: 'style-grid' }, Object.entries(STYLES).map(([id, s]) =>
      h('button', { class: 'tpl', type: 'button', 'aria-pressed': String(m.style === id), onclick: () => set('style', id) }, thumb(id, FONTS[m.font] ? m.font : 'heros'), h('div', {}, h('b', {}, L(s)), h('span', {}, L(s.desc))))))),
    h('div', { class: 'card' }, h('div', { class: 'grid' },
      h('label', { class: 'field' }, t('des.font'), h('select', { onchange: (e) => set('font', e.target.value) },
        [[true, t('des.sans')], [false, t('des.serif')]].map(([sans, lab]) => h('optgroup', { label: lab }, Object.entries(FONTS).filter(([, f]) => f.sans === sans).map(([id, f]) => h('option', { value: id, selected: m.font === id }, f.label)))))),
      h('div', { class: 'field' }, h('span', { class: 'field' }, t('des.accent')), h('div', { class: 'swatches' }, Object.entries(ACCENTS).map(([name, hex]) =>
        h('button', { class: 'swatch', type: 'button', title: name, 'aria-label': name, 'aria-pressed': String(m.accent === hex), style: `background:#${hex}`, onclick: () => set('accent', hex) })))),
      h('div', { class: 'field' }, h('span', { class: 'field' }, t('des.size')), seg([[10, '10 pt'], [11, '11 pt'], [12, '12 pt']], Number(m.fontSize), (v) => set('fontSize', v))),
      h('div', { class: 'field' }, h('span', { class: 'field' }, t('des.margin')), seg([['narrow', t('des.narrow')], ['normal', t('des.normal')], ['wide', t('des.wide')]], m.margin, (v) => set('margin', v))),
      h('div', { class: 'field' }, h('span', { class: 'field' }, t('des.paper')), seg([['a4', 'A4'], ['letter', 'US Letter']], m.paper, (v) => set('paper', v)))))];
}

// ---------- step: check ----------
function panelCheck() {
  const r = state.result, c = country(state.cv.meta.country), comp = state.compiled.cv;
  const circ = 2 * Math.PI * 36, col = r.score >= 85 ? '#1b7a4b' : r.score >= 65 ? '#d9960f' : '#b3261e';
  const ring = h('div', { class: 'ring' });
  ring.innerHTML = `<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" fill="none" stroke="#e6e9ee" stroke-width="8"/><circle cx="42" cy="42" r="36" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(circ * r.score) / 100} ${circ}" transform="rotate(-90 42 42)"/><text x="42" y="50" text-anchor="middle">${r.score}</text></svg>`;
  const fieldName = (k) => t(`f.${k}`);
  const groups = ['contact', 'structure', 'writing', 'country', 'machine'].map((g) => {
    const fs = r.findings.filter((x) => x.group === g).sort((a, b) => 'error warn info ok'.split(' ').indexOf(a.level) - 'error warn info ok'.split(' ').indexOf(b.level));
    return h('div', { class: 'card' }, h('h2', {}, t(`chk.g.${g}`)),
      fs.length ? fs.map((x) => h('div', { class: `finding ${x.level}` }, h('i', {}, { error: '!', warn: '!', info: 'i', ok: '✓' }[x.level]),
        h('span', {}, t(`chk.${x.key}`, { ...x.vars, field: x.vars.field ? fieldName(x.vars.field) : undefined, country: x.vars.country ? L(c.name) : undefined }))))
        : h('p', { class: 'sub', style: 'margin:0' }, g === 'machine' ? t('chk.machineWait') : t('chk.none')));
  });
  return [head(t('chk.title'), t('chk.lead', { country: L(c.name) })),
    h('div', { class: 'card scorebox' }, ring, h('div', {}, h('h2', {}, t('chk.score')), h('div', { class: 'tally' },
      h('span', { class: 'pill avoid' }, t('chk.errors', { n: r.counts.error })), h('span', { class: 'pill warn' }, t('chk.warns', { n: r.counts.warn })), h('span', { class: 'pill common' }, t('chk.infos', { n: r.counts.info }))))),
    groups,
    comp?.text ? h('div', { class: 'card' }, h('h2', {}, t('chk.atsView')), h('p', { class: 'sub', style: 'margin:0' }, t('chk.atsLead')), h('pre', { class: 'extract' }, comp.text)) : ''];
}

// ---------- step: job match ----------
function panelMatch() {
  const cv = state.cv, out = h('div', {});
  const draw = () => {
    if (!cv.job.text.trim()) { out.replaceChildren(h('p', { class: 'sub' }, t('mat.empty'))); return; }
    const m = matchKeywords(cv.job.text, toPlainText(cv));
    out.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'row' }, h('h2', {}, t('mat.coverage')), h('span', { class: 'spacer' }), h('b', {}, `${m.coverage}%`)), h('div', { class: 'bar', style: 'margin-top:8px' }, h('div', { style: `width:${m.coverage}%` }))),
      h('div', { class: 'cols' }, h('div', { class: 'card' }, h('h2', {}, `${t('mat.missing')} (${m.missing.length})`), h('div', { class: 'kw miss' }, m.missing.map((k) => h('span', {}, k.term)))),
        h('div', { class: 'card' }, h('h2', {}, `${t('mat.matched')} (${m.matched.length})`), h('div', { class: 'kw hit' }, m.matched.map((k) => h('span', {}, k.term))))),
      h('div', { class: 'callout' }, t('mat.advice')));
  };
  draw();
  return [head(t('mat.title'), t('mat.lead')), h('div', { class: 'card' }, field(t('mat.paste'), cv.job, 'text', { kind: 'area', rows: 9, compile: false, after: draw })), out];
}

// ---------- step: cover letter ----------
function panelLetter() {
  const cv = state.cv, d = letterDefaults(cv), stats = h('span', { class: 'hint' });
  const upd = () => { const s = letterStats(cv); stats.textContent = t('let.stats', { w: s.words, p: s.paragraphs }); };
  upd();
  const f = (key, o = {}) => field(t(`let.${key}`), cv.letter, key, o);
  return [head(t('let.title'), t('let.lead')),
    h('div', { class: 'card' }, h('div', { class: 'grid' }, f('recipient'), f('company'), f('address', { kind: 'area', rows: 2, full: true }), f('subject', { full: true }), f('date', { type: 'date', placeholder: d.date }), f('salutation', { placeholder: d.salutation, hint: t('let.default') }))),
    h('div', { class: 'card' }, f('body', { kind: 'area', rows: 14, hint: t('let.body.hint'), after: upd }), stats, h('div', { style: 'margin-top:12px' }, f('closing', { placeholder: d.closing, hint: t('let.default') })))];
}

const PANELS = { template: panelTemplate, country: panelCountry, details: panelDetails, content: panelContent, design: panelDesign, check: panelCheck, match: panelMatch, letter: panelLetter };
function renderPanel() {
  const p = $('panel'), y = p.scrollTop;
  p.replaceChildren(...PANELS[state.step]().flat(Infinity).filter(Boolean));
  p.scrollTop = y;
}

// ---------- preview pane ----------
function setZoom(z) {
  state.zoom = Math.min(2.5, Math.max(0.5, Math.round(z * 10) / 10));
  applyZoom($('pv-pages'), state.zoom);
  const el = $('pv-zoom');
  if (el) el.textContent = `${Math.round(state.zoom * 100)}%`;
}
function renderPreview() {
  $('preview').replaceChildren(
    h('div', { class: 'pv-bar' }, seg([['cv', t('pre.cv')], ['letter', t('pre.letter')]], state.view, (v) => { state.view = v; renderPreview(); scheduleCompile(50); }),
      iconBtn('zoomout', t('pre.zoomOut'), () => setZoom(state.zoom - 0.1)), h('span', { class: 'pv-zoom', id: 'pv-zoom' }, `${Math.round(state.zoom * 100)}%`), iconBtn('zoomin', t('pre.zoomIn'), () => setZoom(state.zoom + 0.1)), iconBtn('fit', t('pre.fit'), () => setZoom(1)),
      h('div', { class: 'pv-status', id: 'pv-status' }), h('button', { class: 'pv-score', id: 'pv-score', type: 'button', onclick: () => goStep('check') })),
    h('div', { class: 'pv-pages', id: 'pv-pages' }, h('div', { class: 'pv-msg' }, t('pre.empty'))));
  renderStatus(); renderScore();
}
function renderScore() {
  const el = $('pv-score'), r = state.result;
  if (!el || !r) return;
  el.className = `pv-score ${r.score >= 85 ? '' : r.score >= 65 ? 'mid' : 'low'}`;
  el.title = t('chk.score');
  el.replaceChildren(h('i', {}), t('pre.check', { n: r.score }));
}
function renderStatus() {
  const el = $('pv-status');
  if (!el) return;
  const c = state.compiled[state.view];
  el.className = `pv-status ${state.status === 'busy' ? 'busy' : state.status === 'fail' ? 'fail' : ''}`;
  el.replaceChildren(h('span', { class: 'led' }), state.status === 'busy' ? (state.progress ? t('pre.first') : t('pre.building')) : state.status === 'ready' && c ? t('pre.pages', { n: c.pages }) : '');
}
function renderPreviewBody() {
  if (!state.error) return;
  const key = { offline: 'pre.err.offline', 'no-engine': 'pre.err.noengine' }[state.error.reason] || 'pre.err.latex';
  $('pv-pages').replaceChildren(h('div', { class: 'pv-msg' }, h('p', {}, t(key)), state.error.reason === 'latex' && state.error.log ? h('pre', {}, state.error.log) : '', h('p', { style: 'margin-top:12px' }, btn(t('pre.retry'), () => scheduleCompile(10)))));
}

// ---------- files ----------
function hydrate(raw) {
  const base = newCv(raw?.meta?.template, raw?.meta?.country);
  const cv = { ...base, ...raw, meta: { ...base.meta, ...raw.meta, include: { ...base.meta.include, ...raw.meta?.include }, footer: { ...base.meta.footer, ...raw.meta?.footer } },
    personal: { ...base.personal, ...raw.personal }, letter: { ...base.letter, ...raw.letter }, job: { ...base.job, ...raw.job } };
  cv.sections = (Array.isArray(raw.sections) ? raw.sections : base.sections).filter((s) => SECTION_TYPES[s?.type]).map((s) => ({ ...newSection(s.type), ...s, items: Array.isArray(s.items) ? s.items : [] }));
  cv.summary = String(raw.summary || '');
  return cv;
}
function load(cv, filePath = null, dirty = false) {
  Object.assign(state, { cv, filePath, dirty, compiled: { cv: null, letter: null }, result: null, open: new Set(cv.sections.filter((s) => s.items.some((i) => !isEmptyItem(i))).slice(0, 2).map((s) => s.id)) });
  api.setDirty(dirty);
  runCheck(); renderAll(); scheduleCompile(50);
}
async function saveProject(saveAs) {
  const target = await api.saveProject({ json: JSON.stringify(state.cv, null, 1), filePath: saveAs ? null : state.filePath, name: exportName() });
  if (!target) return;
  state.filePath = target; state.dirty = false; api.setDirty(false);
  renderTop(); toast(t('msg.saved'));
}
async function openProject(given) {
  const r = await api.openProject(given || null);
  if (!r) return;
  try { load(hydrate(JSON.parse(r.json)), r.filePath); state.step = 'content'; renderAll(); } catch { toast(t('msg.openFailed')); }
}
function confirmNew() { if (!state.dirty || window.confirm(t('msg.confirmNew'))) { localStorage.removeItem(DRAFT_KEY); welcome(); } }
async function doExport(kind) {
  const cv = state.cv;
  let payload;
  if (kind === 'pdf') {
    if (state.view !== 'cv' || state.status !== 'ready' || !state.compiled.cv) {
      const r = await api.compile(currentJob('cv'));
      if (!r.ok) { toast(t('msg.needPdf')); return; }
      payload = { name: exportName(), ext: 'pdf', data: r.pdf };
    } else payload = { name: exportName(), ext: 'pdf', data: state.compiled.cv.bytes };
  } else if (kind === 'letter') {
    const r = await api.compile(currentJob('letter'));
    if (!r.ok) { toast(t('msg.needPdf')); return; }
    payload = { name: exportName(cvStr(cv.meta.lang).coverLetter), ext: 'pdf', data: r.pdf };
  } else if (kind === 'tex') {
    const { tex, hasPhoto } = buildCv(cv);
    payload = { name: exportName(), ext: 'tex', data: tex, photo: hasPhoto ? cv.personal.photo : '' };
  } else payload = { name: exportName(), ext: 'txt', data: toPlainText(cv) };
  const target = await api.exportFile(payload);
  if (target) toast(t('msg.exported'), { label: t('msg.showFile'), run: () => api.showFile(target) });
}

// ---------- welcome ----------
function welcome() {
  const draft = localStorage.getItem(DRAFT_KEY);
  const close = () => { $('modal').hidden = true; };
  const start = (cv, step, dirty = false) => { close(); state.step = step; state.tplTrack = null; load(cv, null, dirty); };
  const tile = (ic, label, run, main) => h('button', { class: `start ${main ? 'main' : ''}`, type: 'button', onclick: run }, icon(ic), label);
  $('modal').replaceChildren(h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'intro' }, h('h1', {}, t('welcome.title')), h('p', {}, t('welcome.body'))),
    h('div', { class: 'starts' },
      draft ? tile('history', t('welcome.resume'), () => { try { start(hydrate(JSON.parse(draft)), 'content', true); } catch { start(newCv(), 'template'); } }, true) : '',
      tile('new', t('welcome.blank'), () => start(newCv(), 'template'), !draft), tile('doc', t('welcome.sample'), () => start(sampleCv(), 'content')),
      tile('open', t('welcome.open'), async () => { const r = await api.openProject(null); if (!r) return; try { const cv = hydrate(JSON.parse(r.json)); close(); state.step = 'content'; load(cv, r.filePath); } catch { toast(t('msg.openFailed')); } }))));
  $('modal').hidden = false;
}

function renderAll() { renderTop(); renderRail(); renderPanel(); renderPreview(); if (state.error) renderPreviewBody(); }

// ---------- boot ----------
setUiLang(localStorage.getItem(LANG_KEY) || ((navigator.language || '').startsWith('fr') ? 'fr' : 'en'));
document.documentElement.lang = uiLang();
api.on('menu', (cmd) => ({ new: confirmNew, open: () => openProject(), save: () => saveProject(false), saveAs: () => saveProject(true), exportPdf: () => doExport('pdf'), exportTex: () => doExport('tex') }[cmd]?.()));
api.on('open-file', (file) => { $('modal').hidden = true; openProject(file); });
api.on('engine:progress', (line) => { state.progress = line; renderStatus(); });
runCheck(); renderAll(); welcome();
window.__cvAtelier = { state, load, sampleCv, goStep }; // test hook
