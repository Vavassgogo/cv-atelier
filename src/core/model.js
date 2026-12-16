// CV data model: section schemas, new-document factory, sample data.
import { template } from './templates.js';
import { countryDefaults } from './countries.js';

// field kinds: text | month | bullets (one per line) | long | check
export const SECTION_TYPES = {
  experience: { repeat: true, fields: [['title', 'text'], ['org', 'text'], ['location', 'text'], ['start', 'month'], ['end', 'month'], ['current', 'check'], ['bullets', 'bullets']] },
  education: { repeat: true, fields: [['degree', 'text'], ['institution', 'text'], ['location', 'text'], ['start', 'month'], ['end', 'month'], ['current', 'check'], ['grade', 'text'], ['bullets', 'bullets']] },
  projects: { repeat: true, fields: [['name', 'text'], ['context', 'text'], ['link', 'text'], ['start', 'month'], ['end', 'month'], ['bullets', 'bullets']] },
  volunteering: { repeat: true, fields: [['title', 'text'], ['org', 'text'], ['location', 'text'], ['start', 'month'], ['end', 'month'], ['current', 'check'], ['bullets', 'bullets']] },
  skills: { repeat: true, fields: [['label', 'text'], ['items', 'long']] },
  languages: { repeat: true, fields: [['language', 'text'], ['level', 'text']] },
  certifications: { repeat: true, fields: [['name', 'text'], ['issuer', 'text'], ['date', 'month']] },
  awards: { repeat: true, fields: [['name', 'text'], ['issuer', 'text'], ['date', 'month'], ['detail', 'text']] },
  publications: { repeat: true, fields: [['text', 'long']] },
  interests: { repeat: false, fields: [['text', 'long']] },
  references: { repeat: true, fields: [['name', 'text'], ['role', 'text'], ['org', 'text'], ['contact', 'text']] },
  custom: { repeat: true, fields: [['heading', 'text'], ['sub', 'text'], ['date', 'text'], ['bullets', 'bullets']] },
};

let seq = 0;
export const uid = () => `s${Date.now().toString(36)}${(seq++).toString(36)}`;

export function newSection(type) {
  return { id: uid(), type, title: '', visible: true, onRequest: false, items: SECTION_TYPES[type].repeat ? [] : [{}] };
}

export function newCv(templateId = 'student:general:internship', countryCode = 'GB') {
  const t = template(templateId);
  const d = countryDefaults(countryCode);
  return {
    version: 1,
    meta: { template: t.id, style: t.style, font: t.font, accent: '1F3A5F', fontSize: 10, margin: 'normal',
      country: countryCode, lang: d.lang, paper: d.paper, dateStyle: d.dateStyle, include: d.include, footer: { ...d.footer, place: '', consentText: '' } },
    personal: { firstName: '', lastName: '', headline: '', email: '', phone: '', city: '', address: '', linkedin: '', github: '', website: '',
      dob: '', birthplace: '', nationality: '', marital: '', gender: '', licence: '', workAuth: '', notice: '', photo: '' },
    summary: '',
    sections: t.sections.map((type) => ({ ...newSection(type), onRequest: type === 'references' && d.references !== 'list' })),
    letter: { recipient: '', company: '', address: '', subject: '', salutation: '', body: '', closing: '', date: '' },
    job: { text: '' },
  };
}

/** Re-order / add sections to follow a template without losing content. */
export function applyTemplate(cv, templateId) {
  const t = template(templateId);
  const byType = new Map(cv.sections.map((s) => [s.type, s]));
  const ordered = t.sections.map((type) => byType.get(type) || newSection(type));
  const rest = cv.sections.filter((s) => !t.sections.includes(s.type));
  cv.sections = [...ordered, ...rest];
  Object.assign(cv.meta, { template: t.id, style: t.style, font: t.font });
  return cv;
}

export function applyCountry(cv, code) {
  const d = countryDefaults(code);
  Object.assign(cv.meta, { country: code, lang: d.lang, paper: d.paper, dateStyle: d.dateStyle, include: d.include });
  Object.assign(cv.meta.footer, d.footer);
  const refs = cv.sections.find((s) => s.type === 'references');
  if (refs && !refs.items.some((i) => i.name)) refs.onRequest = d.references !== 'list';
  return cv;
}

export const isEmptyItem = (it) => !Object.entries(it || {}).some(([k, v]) => k !== 'current' && String(v || '').trim());
export const bulletsOf = (it) => String(it?.bullets || '').split('\n').map((b) => b.replace(/^\s*[-•*–]\s*/, '').trim()).filter(Boolean);
export const fullName = (cv) => `${cv.personal.firstName || ''} ${cv.personal.lastName || ''}`.trim();

export function sampleCv() {
  const cv = newCv('student:mech:graduate', 'GB');
  Object.assign(cv.personal, { firstName: 'Alex', lastName: 'Morgan', headline: 'Final-year Mechanical Engineering student',
    email: 'alex.morgan@example.com', phone: '+44 7700 900123', city: 'Glasgow, UK', linkedin: 'linkedin.com/in/alex-morgan-example' });
  cv.summary = 'Final-year BEng Mechanical Engineering student with hands-on design and test experience from a Formula Student team. Confident in SolidWorks and ANSYS; seeking a graduate design engineer role from summer 2027.';
  const sec = (type) => cv.sections.find((s) => s.type === type);
  sec('education').items = [{ degree: 'BEng (Hons) Mechanical Engineering', institution: 'University of Example', location: 'Glasgow', start: '2023-09', end: '2027-06', grade: 'Predicted 2:1',
    bullets: 'Relevant modules: Finite Element Analysis, Heat and Flow, Engineering Dynamics, Materials\nDissertation: CFD study of a compact plate heat exchanger' }];
  sec('experience').items = [{ title: 'Design Engineering Intern', org: 'Example Aerospace Ltd', location: 'Bristol', start: '2026-06', end: '2026-08',
    bullets: 'Redesigned a bracket in SolidWorks, cutting mass by 18% while meeting the 1.5 safety factor\nRan 12 linear static FEA studies in ANSYS and reported results to the stress team\nWrote a drawing-check procedure adopted by 4 engineers' }];
  sec('projects').items = [{ name: 'Formula Student: brake pedal box', context: 'University motorsport team', start: '2025-10', end: '2026-07',
    bullets: 'Led a team of 5 designing an adjustable aluminium pedal box\nValidated the design by FEA and a 2 kN bench test, saving 0.4 kg over the previous car' }];
  sec('skills').items = [{ label: 'CAD & analysis', items: 'SolidWorks, ANSYS Mechanical, MATLAB, GD&T' }, { label: 'Manufacturing', items: 'CNC milling, turning, 3D printing (FDM, SLA)' }, { label: 'Software', items: 'Python, Excel, LaTeX' }];
  sec('languages').items = [{ language: 'English', level: 'Native' }, { language: 'German', level: 'Intermediate (B1)' }];
  sec('interests').items = [{ text: 'Hill walking, club cricket, restoring a 1980s road bike' }];
  return cv;
}
