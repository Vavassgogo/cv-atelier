// LaTeX generator. Output is one self-contained .tex file (XeLaTeX / LuaLaTeX / Tectonic).
// ATS rules enforced by construction: single column, no tables, no icons, real text only,
// no hyphenation, no f-ligatures, dates on the same line as the entry they belong to.
import { cvStr, fmtRange, fmtDate, fmtFullDate, CONSENT_CLAUSES } from './cvstrings.js';
import { country } from './countries.js';
import { bulletsOf, isEmptyItem, fullName } from './model.js';

const MAP = { '\\': '\\textbackslash{}', '&': '\\&', '%': '\\%', '$': '\\$', '#': '\\#', '_': '\\_', '{': '\\{', '}': '\\}',
  '~': '\\textasciitilde{}', '^': '\\textasciicircum{}', '<': '\\textless{}', '>': '\\textgreater{}', '|': '\\textbar{}' };
// Emoji and pictographs do not survive text extraction: strip them.
const PICTO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{E000}-\u{F8FF}]/gu;

/** Escape user text for LaTeX. **bold** is the only markup understood. */
export function esc(s) {
  const t = String(s ?? '').replace(PICTO, '').replace(/[\u0000-\u0008\u000B-\u001F]/g, '').replace(/\s*\n\s*/g, ' ').trim()
    .replace(/[\\&%$#_{}~^<>|]/g, (c) => MAP[c]);
  return t.replace(/\*\*(.+?)\*\*/g, '\\textbf{$1}');
}

const escUrl = (u) => String(u).replace(/[\s{}\\^]/g, '').replace(/[%#&_]/g, (c) => `\\${c}`).replace(/~/g, '\\string~');
export function link(raw) {
  const v = String(raw || '').trim();
  if (!v) return '';
  const url = /^[a-z]+:/i.test(v) ? v : `https://${v}`;
  const shown = v.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  return `\\href{${escUrl(url)}}{${esc(shown)}}`;
}

const FONT_TEX = {
  heros: '\\setmainfont{texgyreheros}[Extension=.otf,UprightFont=*-regular,BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]',
  termes: '\\setmainfont{texgyretermes}[Extension=.otf,UprightFont=*-regular,BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]',
  pagella: '\\setmainfont{texgyrepagella}[Extension=.otf,UprightFont=*-regular,BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]',
  carlito: '\\setmainfont{Carlito}[Extension=.ttf,UprightFont=*-Regular,BoldFont=*-Bold,ItalicFont=*-Italic,BoldItalicFont=*-BoldItalic]',
  inter: '\\setmainfont{Inter}[Extension=.otf,UprightFont=*-Regular,BoldFont=*-Bold,ItalicFont=*-Italic,BoldItalicFont=*-BoldItalic]',
  opensans: '\\setmainfont{OpenSans}[Extension=.ttf,UprightFont=*-Regular,BoldFont=*-Bold,ItalicFont=*-Italic,BoldItalicFont=*-BoldItalic]',
  fira: '\\setmainfont{FiraSans}[Extension=.otf,UprightFont=*-Regular,BoldFont=*-Bold,ItalicFont=*-Italic,BoldItalicFont=*-BoldItalic]',
  garamond: '\\setmainfont{EBGaramond}[Extension=.otf,UprightFont=*-Regular,BoldFont=*-Bold,ItalicFont=*-Italic,BoldItalicFont=*-BoldItalic]',
  // Loaded explicitly so the ligature setting above applies (the pre-loaded default keeps its ff ligature).
  lm: '\\setmainfont{lmroman10}[Extension=.otf,UprightFont=*-regular,BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]',
};
const MARGINS = { narrow: '1.3cm', normal: '1.8cm', wide: '2.3cm' };

// Per-style macro sets. Every style defines the same commands so the body is style-independent:
//   \cvsection{title}  \cvhead{left}{right}  \cvsub{left}{right}  \cvline{left}{right}  \cvkv{label}{value}  cvitems (list)
const RULED = (extra = '') => `\\newcommand{\\cvsection}[1]{\\par\\addvspace{\\cvsecgap}\\pagebreak[2]{\\color{accent}${extra}##SIZE##\\bfseries ##CASE##{#1}}\\par\\nobreak\\vspace{2pt}{\\color{accent}\\hrule height 0.6pt}\\nobreak\\vspace{5pt}}`;
const FLOW = `
\\newcommand{\\cvhead}[2]{\\par\\addvspace{\\cvitemgap}\\noindent\\textbf{#1}\\hfill\\mbox{#2}\\par\\nobreak}
\\newcommand{\\cvsub}[2]{\\noindent\\textit{#1}\\hfill\\mbox{\\textit{#2}}\\par\\nobreak}
\\newcommand{\\cvline}[2]{\\par\\noindent\\hangindent=1.3em\\hangafter=1 #1\\hfill\\mbox{#2}\\par}
\\newcommand{\\cvkv}[2]{\\par\\noindent\\hangindent=1.3em\\hangafter=1 \\textbf{#1:} #2\\par\\vspace{1.5pt}}
\\newlist{cvitems}{itemize}{1}
\\setlist[cvitems]{label=\\textbullet,leftmargin=1.3em,itemsep=\\cvbulletgap,topsep=2pt,parsep=0pt,partopsep=0pt}`;
const STYLE_TEX = {
  classic: { gaps: ['10pt', '5pt', '1.5pt'], macros: RULED().replace('##SIZE##', '\\large').replace('##CASE##', '\\MakeUppercase') + FLOW, header: 'center' },
  modern: { gaps: ['10pt', '5pt', '1.5pt'], macros: RULED().replace('##SIZE##', '\\large').replace('##CASE##', '') + FLOW, header: 'left' },
  compact: { gaps: ['6pt', '3pt', '0pt'], macros: RULED().replace('##SIZE##', '\\normalsize').replace('##CASE##', '\\MakeUppercase') + FLOW, header: 'center' },
  academic: { gaps: ['12pt', '6pt', '2pt'], macros: `\\newcommand{\\cvsection}[1]{\\par\\addvspace{\\cvsecgap}\\pagebreak[2]{\\color{accent}\\large\\bfseries #1}\\par\\nobreak\\vspace{4pt}}` + FLOW, header: 'left' },
  executive: { gaps: ['13pt', '6pt', '2pt'], macros: RULED('\\addfontfeatures{LetterSpace=6}').replace('##SIZE##', '\\normalsize').replace('##CASE##', '\\MakeUppercase') + FLOW, header: 'center' },
  tabular: { gaps: ['11pt', '5pt', '1.5pt'], header: 'left', macros: RULED().replace('##SIZE##', '\\large').replace('##CASE##', '') + `
\\newlength{\\cvdw}\\setlength{\\cvdw}{3.4cm}
\\newcommand{\\cvhead}[2]{\\par\\addvspace{\\cvitemgap}\\noindent\\hangindent=\\cvdw\\hangafter=1 \\makebox[\\cvdw][l]{#2}\\textbf{#1}\\par\\nobreak}
\\newcommand{\\cvsub}[2]{{\\leftskip=\\cvdw\\noindent\\textit{#1}\\hfill\\mbox{\\textit{#2}}\\par}\\nobreak}
\\newcommand{\\cvline}[2]{\\par\\noindent\\hangindent=\\cvdw\\hangafter=1 \\makebox[\\cvdw][l]{#2}#1\\par}
\\newcommand{\\cvkv}[2]{\\par\\noindent\\hangindent=\\cvdw\\hangafter=1 \\setbox0=\\hbox{\\textbf{#1}\\enspace}\\ifdim\\wd0<\\cvdw\\makebox[\\cvdw][l]{\\box0}\\else\\box0\\fi #2\\par\\vspace{1.5pt}}
\\newlist{cvitems}{itemize}{1}
\\setlist[cvitems]{label=\\textbullet,leftmargin=\\dimexpr\\cvdw+1.3em\\relax,itemsep=\\cvbulletgap,topsep=2pt,parsep=0pt,partopsep=0pt}` },
};

const hex = (v) => (/^[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v).toUpperCase() : '1F3A5F');

export function preamble(meta, pdf = {}) {
  const st = STYLE_TEX[meta.style] || STYLE_TEX.modern;
  const size = [10, 11, 12].includes(Number(meta.fontSize)) ? Number(meta.fontSize) : 10;
  const paper = meta.paper === 'letter' ? 'letterpaper' : 'a4paper';
  return `% !TEX program = xelatex
% Generated by CV Atelier. Compile with XeLaTeX, LuaLaTeX or Tectonic (Overleaf: Menu > Compiler > XeLaTeX).
\\documentclass[${size}pt,${paper}]{article}
\\usepackage[${paper},margin=${MARGINS[meta.margin] || MARGINS.normal}]{geometry}
\\usepackage{fontspec}
% No ligatures and no TeX quote substitution: the PDF text layer then holds exactly the characters typed,
% which is what keyword matching in an ATS needs (fi/ff glyphs and curly quotes otherwise change the text).
\\defaultfontfeatures{Ligatures={NoCommon}}
${FONT_TEX[meta.font] || FONT_TEX.heros}
\\usepackage{xcolor}
\\definecolor{accent}{HTML}{${hex(meta.accent)}}
\\usepackage{enumitem}
\\usepackage{graphicx}
\\usepackage[hidelinks]{hyperref}
\\hypersetup{pdftitle={${pdf.title || ''}},pdfauthor={${pdf.author || ''}},pdfsubject={${pdf.subject || ''}},pdfkeywords={${pdf.keywords || ''}}}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}\\setlength{\\parskip}{0pt}
% Ragged right and no hyphenation: a word split across lines is a keyword an ATS cannot match.
\\raggedright\\hyphenpenalty=10000\\exhyphenpenalty=10000
\\newlength{\\cvsecgap}\\setlength{\\cvsecgap}{${st.gaps[0]}}
\\newlength{\\cvitemgap}\\setlength{\\cvitemgap}{${st.gaps[1]}}
\\newlength{\\cvbulletgap}\\setlength{\\cvbulletgap}{${st.gaps[2]}}
${st.macros.trim()}
`;
}

const SEP = '\\enspace\\textbar\\hspace{0.5em}';
const joinBoxes = (parts) => parts.filter(Boolean).map((p) => `\\mbox{${p}}`).join(SEP);
const visibleLen = (texStr) => texStr.replace(/\\href\{[^}]*\}/g, '').replace(/\\[a-zA-Z]+|[{}\\]/g, '').length;
/** Split header items into lines that fit the text width, so nothing runs under the photo or off the page. */
function contactLines(parts, meta, hasPhoto) {
  const budget = Math.round((meta.paper === 'letter' ? 104 : 100) * (10 / (Number(meta.fontSize) || 10)) * ({ narrow: 1.08, wide: 0.92 }[meta.margin] || 1) * (hasPhoto ? 0.78 : 1));
  const lines = [[]];
  let used = 0;
  for (const part of parts.filter(Boolean)) {
    const n = visibleLen(part) + 3;
    if (used + n > budget && lines.at(-1).length) { lines.push([]); used = 0; }
    lines.at(-1).push(part); used += n;
  }
  return lines.filter((l) => l.length).map(joinBoxes);
}
const items = (list) => (list.length ? `\\begin{cvitems}\n${list.map((b) => `  \\item ${esc(b)}`).join('\n')}\n\\end{cvitems}\n` : '');
const joinEsc = (parts, sep = ', ') => parts.map((p) => String(p || '').trim()).filter(Boolean).map(esc).join(sep);

/** Personal details that are filled in AND switched on for this CV: [[label, value], ...]. */
export function personalDetails(cv) {
  const S = cvStr(cv.meta.lang), p = cv.personal, inc = cv.meta.include || {};
  const out = [];
  const add = (key, label, val) => { if (inc[key] && String(val || '').trim()) out.push([label, String(val).trim()]); };
  add('dob', S.dob, fmtFullDate(p.dob, cv.meta.lang));
  add('birthplace', S.birthplace, p.birthplace);
  add('nationality', S.nationality, p.nationality);
  add('marital', S.marital, p.marital);
  add('gender', S.gender, p.gender);
  add('workAuth', S.workAuth, p.workAuth);
  if (String(p.notice || '').trim()) out.push([S.notice, p.notice.trim()]);
  add('licence', S.licence, p.licence);
  return out;
}

function header(cv, st, hasPhoto) {
  const p = cv.personal, c = country(cv.meta.country);
  const where = c.address === 'full' && p.address ? joinEsc([p.address, p.city]) : esc(p.city);
  const contact = contactLines([p.email && `\\href{mailto:${escUrl(p.email)}}{${esc(p.email)}}`, esc(p.phone), where, link(p.linkedin), link(p.github), link(p.website)], cv.meta, hasPhoto);
  const details = c.personalSection ? [] : contactLines(personalDetails(cv).map(([l, v]) => `${esc(l)}: ${esc(v)}`), cv.meta, hasPhoto);
  const centred = st.header === 'center' && !hasPhoto;
  const lines = [`{\\Huge\\bfseries\\color{accent} ${esc(fullName(cv)) || '~'}}\\par`];
  if (p.headline) lines.push(`\\vspace{4pt}{\\large ${esc(p.headline)}}\\par`);
  contact.forEach((ln, i) => lines.push(`\\vspace{${i ? 2 : 5}pt}${ln}\\par`));
  details.forEach((ln) => lines.push(`\\vspace{2pt}${ln}\\par`));
  const block = lines.join('\n');
  if (hasPhoto) {
    return `\\begin{minipage}[c]{\\dimexpr\\linewidth-3.2cm\\relax}\\raggedright\n${block}\n\\end{minipage}\\hfill\n\\begin{minipage}[c]{2.8cm}\\raggedleft\\includegraphics[width=2.8cm]{photo}\\end{minipage}\\par\n`;
  }
  return centred ? `\\begin{center}\n${block}\n\\end{center}\n\\vspace{-6pt}\n` : `${block}\n`;
}

function sectionBody(sec, cv) {
  const { lang, dateStyle } = cv.meta, S = cvStr(lang);
  const list = sec.items.filter((it) => !isEmptyItem(it));
  const range = (it) => esc(fmtRange(it, dateStyle, lang));
  const date = (v) => esc(fmtDate(v, dateStyle, lang));
  switch (sec.type) {
    case 'experience': case 'volunteering':
      return list.map((it) => `\\cvhead{${esc(it.title) || esc(it.org)}}{${range(it)}}\n${it.title && (it.org || it.location) ? `\\cvsub{${esc(it.org)}}{${esc(it.location)}}\n` : ''}${items(bulletsOf(it))}`).join('');
    case 'education':
      return list.map((it) => `\\cvhead{${esc(it.degree) || esc(it.institution)}}{${range(it)}}\n${it.degree && (it.institution || it.location) ? `\\cvsub{${esc(it.institution)}}{${esc(it.location)}}\n` : ''}${items([...(it.grade ? [it.grade] : []), ...bulletsOf(it)])}`).join('');
    case 'projects':
      return list.map((it) => `\\cvhead{${esc(it.name)}}{${range(it)}}\n${it.context || it.link ? `\\cvsub{${[esc(it.context), link(it.link)].filter(Boolean).join(SEP)}}{}\n` : ''}${items(bulletsOf(it))}`).join('');
    case 'skills':
      return list.map((it) => (it.label ? `\\cvkv{${esc(it.label)}}{${esc(it.items)}}\n` : `${esc(it.items)}\\par\n`)).join('');
    case 'languages':
      return `${list.map((it) => esc(it.language) + (it.level ? ` (${esc(it.level)})` : '')).join('; ')}\\par\n`;
    case 'certifications':
      return list.map((it) => `\\cvline{${joinEsc([it.name, it.issuer])}}{${date(it.date)}}\n`).join('');
    case 'awards':
      return list.map((it) => `\\cvline{${joinEsc([it.name, it.issuer, it.detail])}}{${date(it.date)}}\n`).join('');
    case 'publications':
      return cv.meta.style === 'academic'
        ? `\\begin{enumerate}[leftmargin=1.6em,itemsep=2pt,topsep=2pt,parsep=0pt]\n${list.map((it) => `  \\item ${esc(it.text)}`).join('\n')}\n\\end{enumerate}\n`
        : items(list.map((it) => it.text));
    case 'interests':
      return `${esc(list[0]?.text)}\\par\n`;
    case 'references':
      if (sec.onRequest || !list.length) return `${esc(S.refsOnRequest)}\\par\n`;
      return list.map((it) => `\\cvline{${[it.name && `\\textbf{${esc(it.name)}}`, esc(it.role), esc(it.org)].filter(Boolean).join(', ')}}{${esc(it.contact)}}\n`).join('');
    default:
      return list.map((it) => `\\cvhead{${esc(it.heading)}}{${esc(it.date)}}\n${it.sub ? `\\cvsub{${esc(it.sub)}}{}\n` : ''}${items(bulletsOf(it))}`).join('');
  }
}

export const sectionTitle = (sec, lang) => (sec.title || '').trim() || cvStr(lang)[sec.type] || sec.type;
export const sectionHasContent = (sec) => sec.visible !== false && (sec.items.some((it) => !isEmptyItem(it)) || (sec.type === 'references' && sec.onRequest));

function footer(cv) {
  const f = cv.meta.footer || {}, S = cvStr(cv.meta.lang), out = [];
  const today = new Date().toISOString().slice(0, 10);
  const placeDate = [esc(f.place), esc(fmtFullDate(today, cv.meta.lang))].filter(Boolean).join(', ');
  if (f.declaration) out.push(`\\cvsection{${esc(S.declarationTitle)}}\n${esc(S.declaration)}\\par\n`);
  if (f.signature || f.declaration) out.push(`\\par\\vspace{16pt}\\noindent ${placeDate}\\par\\vspace{26pt}\\noindent ${esc(fullName(cv))}\\par\n`);
  const consent = (f.consentText || '').trim() || CONSENT_CLAUSES[cv.meta.country] || '';
  if (f.consent && consent) out.push(`\\par\\vfill{\\footnotesize ${esc(consent)}\\par}\n`);
  return out.join('');
}

/** Build the complete CV. Returns { tex, hasPhoto }. */
export function buildCv(cv) {
  const st = STYLE_TEX[cv.meta.style] || STYLE_TEX.modern;
  const S = cvStr(cv.meta.lang), c = country(cv.meta.country);
  const hasPhoto = !!(cv.meta.include?.photo && cv.personal.photo);
  const skills = cv.sections.filter((s) => s.type === 'skills').flatMap((s) => s.items.map((i) => i.items)).join(', ');
  const plain = (s) => String(s || '').replace(/[\\{}%#&$^~_]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
  let body = header(cv, st, hasPhoto);
  if (c.personalSection) {
    const det = personalDetails(cv);
    if (det.length) body += `\\cvsection{${esc(S.personal)}}\n${det.map(([l, v]) => `\\cvkv{${esc(l)}}{${esc(v)}}\n`).join('')}`;
  }
  if ((cv.summary || '').trim()) {
    body += cv.meta.style === 'executive'
      ? `\\vspace{6pt}\\begin{center}\\begin{minipage}{0.9\\linewidth}\\centering\\itshape ${esc(cv.summary)}\\end{minipage}\\end{center}\n`
      : `\\cvsection{${esc(S.summary)}}\n${esc(cv.summary)}\\par\n`;
  }
  for (const sec of cv.sections) {
    if (sectionHasContent(sec)) body += `\\cvsection{${esc(sectionTitle(sec, cv.meta.lang))}}\n${sectionBody(sec, cv)}`;
  }
  body += footer(cv);
  const tex = `${preamble(cv.meta, { title: plain(`${fullName(cv)} - ${c.doc}`), author: plain(fullName(cv)), subject: plain(cv.personal.headline), keywords: plain(skills) })}
\\begin{document}
${body}\\end{document}
`;
  return { tex, hasPhoto };
}

/** Plain-text rendering in reading order: used for keyword matching and for pasting into web forms. */
export function toPlainText(cv) {
  const { lang, dateStyle } = cv.meta, S = cvStr(lang), p = cv.personal, L = [];
  L.push(fullName(cv), p.headline, [p.email, p.phone, p.city, p.linkedin, p.github, p.website].filter(Boolean).join(' | '));
  const det = personalDetails(cv);
  if (det.length) L.push(det.map(([l, v]) => `${l}: ${v}`).join(' | '));
  if ((cv.summary || '').trim()) L.push('', S.summary.toUpperCase(), cv.summary.trim());
  for (const sec of cv.sections) {
    if (!sectionHasContent(sec)) continue;
    L.push('', sectionTitle(sec, lang).toUpperCase());
    if (sec.type === 'references' && sec.onRequest) { L.push(S.refsOnRequest); continue; }
    for (const it of sec.items.filter((i) => !isEmptyItem(i))) {
      const head = [it.title || it.degree || it.name || it.heading || it.label || it.language, it.org || it.institution || it.issuer || it.context || it.role, it.location].filter(Boolean).join(', ');
      const when = it.start || it.end || it.current ? fmtRange(it, dateStyle, lang) : fmtDate(it.date, dateStyle, lang);
      const tail = [it.items, it.level, it.grade, it.detail, it.text, it.sub, it.link, it.contact].filter(Boolean).join(' | ');
      L.push([head, when].filter(Boolean).join(' | ') + (tail ? `${head || when ? ': ' : ''}${tail}` : ''));
      for (const b of bulletsOf(it)) L.push(`- ${b}`);
    }
  }
  return L.filter((x) => x !== undefined && x !== null && x !== false).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
