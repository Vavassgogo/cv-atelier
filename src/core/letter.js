// Cover letter in the same typeface as the CV, laid out to national convention.
import { preamble, esc, link } from './latex.js';
import { cvStr, fmtFullDate } from './cvstrings.js';
import { fullName } from './model.js';

/** Layout family by CV language: French (sender left, recipient right, "Objet"), German (DIN-style), block (English and others). */
export const letterLayout = (lang) => (lang === 'fr' ? 'fr' : lang === 'de' ? 'de' : 'block');

export function letterDefaults(cv) {
  const S = cvStr(cv.meta.lang);
  return { salutation: S.salutation, closing: S.closing, date: new Date().toISOString().slice(0, 10) };
}

export function buildLetter(cv) {
  const L = { ...letterDefaults(cv), ...Object.fromEntries(Object.entries(cv.letter || {}).filter(([, v]) => String(v || '').trim())) };
  const S = cvStr(cv.meta.lang), p = cv.personal, lang = cv.meta.lang, layout = letterLayout(lang);
  const lines = (s) => String(s || '').split('\n').map((x) => esc(x)).filter(Boolean).join('\\\\\n');
  const sender = [`\\textbf{${esc(fullName(cv))}}`, esc(p.address), esc(p.city), esc(p.phone), p.email && `\\href{mailto:${String(p.email).replace(/[\\{}%#\s]/g, '')}}{${esc(p.email)}}`, link(p.linkedin)].filter(Boolean).join('\\\\\n');
  const recipient = [esc(L.recipient), L.company && `\\textbf{${esc(L.company)}}`, lines(L.address)].filter(Boolean).join('\\\\\n');
  const date = [esc((cv.meta.footer?.place || p.city || '').split(',')[0]), esc(fmtFullDate(L.date, lang))].filter(Boolean).join(', ');
  const paras = String(L.body || '').split(/\n\s*\n/).map((x) => esc(x)).filter(Boolean).join('\\par\\vspace{8pt}\n');
  const subject = L.subject ? (layout === 'de' ? `\\textbf{${esc(L.subject)}}` : `\\textbf{${esc(S.subject)}${lang === 'fr' ? ' :' : ':'}} ${esc(L.subject)}`) : '';
  let head;
  if (layout === 'fr') {
    head = `${sender}\\par\\vspace{14pt}\n\\hfill\\begin{minipage}[t]{0.45\\linewidth}\\raggedright\n${recipient || '~'}\\par\\vspace{10pt}\n${date}\n\\end{minipage}\\par\\vspace{22pt}\n`;
  } else if (layout === 'de') {
    head = `${sender}\\par\\vspace{26pt}\n${recipient || '~'}\\par\\vspace{18pt}\n\\hfill ${date}\\par\\vspace{18pt}\n`;
  } else {
    head = `${sender}\\par\\vspace{14pt}\n${date}\\par\\vspace{14pt}\n${recipient ? `${recipient}\\par\\vspace{14pt}\n` : ''}`;
  }
  const body = `${head}${subject ? `${subject}\\par\\vspace{12pt}\n` : ''}${esc(L.salutation)}\\par\\vspace{8pt}
${paras}\\par\\vspace{12pt}
${esc(L.closing)}\\par\\vspace{30pt}
${esc(fullName(cv))}\\par\\vspace{14pt}
{\\small ${esc(S.enclosure)}}\\par
`;
  const meta = { ...cv.meta, margin: 'wide', fontSize: Math.max(11, Number(cv.meta.fontSize) || 11) };
  const plain = (s) => String(s || '').replace(/[\\{}%#&$^~_]/g, ' ').trim();
  return `${preamble(meta, { title: plain(`${fullName(cv)} - ${S.coverLetter}`), author: plain(fullName(cv)) })}
\\setlength{\\parskip}{0pt}
\\begin{document}
${body}\\end{document}
`;
}

/** Word count guidance: most career services ask for one page, three to four paragraphs. */
export function letterStats(cv) {
  const body = String(cv.letter?.body || '');
  return { words: body.trim() ? body.trim().split(/\s+/).length : 0, paragraphs: body.split(/\n\s*\n/).filter((x) => x.trim()).length };
}
