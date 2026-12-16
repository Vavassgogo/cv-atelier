// Job-advert keyword match. Runs locally; nothing is sent anywhere.
const STOP = new Set((
  'a about above across after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each either etc for from further had has have having he her here hers him his how i if in into is it its just may me might more most must my no nor not of off on once only or other our out over own per same she should so some such than that the their them then there these they this those through to too under until up us very was we were what when where which while who whom why will with within without would you your yours ' +
  'ability able applicant applicants apply candidate candidates company role roles position job team teams work working experience experienced required requirements requirement responsibilities responsibility including include includes strong excellent good great well new join looking seeking ideal preferred plus years year knowledge skills skill opportunity opportunities based across ensure provide support day environment please within ' +
  'le la les un une des du de d l et ou mais donc car ni que qui quoi dont où à au aux en dans sur sous par pour avec sans chez vers entre est sont être été avoir a ont il elle ils elles nous vous je tu on ce cet cette ces se sa son ses leur leurs notre nos votre vos plus moins très bien tout tous toute toutes comme ainsi afin lors selon ' +
  'poste profil mission missions entreprise équipe équipes candidat candidature recherchons recherche rejoindre expérience compétences compétence connaissance connaissances maîtrise capacité bon bonne vous êtes serez avez sein niveau minimum souhaité souhaitée requis requise'
).split(/\s+/));

const tokens = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/[’']/g, "'").match(/[\p{L}\p{N}][\p{L}\p{N}+#./&-]*[\p{L}\p{N}+#]|[\p{L}\p{N}]/gu) || [];
const stem = (w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/u, '') : w);
const usable = (w) => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w);

/** Rank candidate keywords of a job advert: repeated terms, repeated phrases, and tool / acronym names. */
export function extractKeywords(jobText, limit = 40) {
  const raw = String(jobText || '').replace(/[’]/g, "'");
  const uni = new Map(), bi = new Map(), tri = new Map(), tech = new Set();
  const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  for (const sen of raw.split(/[\n;:!?()•·\u2022]+|\.(?=\s|$)/)) {
    const orig = sen.match(/[\p{L}\p{N}][\p{L}\p{N}+#./&-]*[\p{L}\p{N}+#]|[\p{L}\p{N}]/gu) || [];
    const tk = orig.map((w) => w.toLowerCase());
    tk.forEach((w, i) => {
      if (!usable(w)) return;
      inc(uni, w);
      // Acronyms, mixed case, digits or symbols, and capitalised words inside a sentence: tools, standards, proper nouns.
      if (/[A-Z].*[A-Z]|\d|[+#&/]/.test(orig[i]) || (i > 0 && /^[A-Z]/.test(orig[i]))) tech.add(w);
      if (i + 1 < tk.length && usable(tk[i + 1])) {
        inc(bi, `${w} ${tk[i + 1]}`);
        if (i + 2 < tk.length && usable(tk[i + 2])) inc(tri, `${w} ${tk[i + 1]} ${tk[i + 2]}`);
      }
    });
  }
  const tris = [...tri].filter(([, n]) => n >= 2);
  const bis = [...bi].filter(([k, n]) => n >= 2 && !tris.some(([t, tn]) => t.includes(k) && tn >= n));
  const phrases = [...tris, ...bis];
  const unis = [...uni].filter(([k, n]) => (n >= 2 || tech.has(k)) && !phrases.some(([ph, pn]) => ph.split(' ').includes(k) && pn >= n));
  return [...phrases, ...unis]
    .map(([term, n]) => ({ term, weight: Math.round((n * Math.sqrt(term.split(' ').length) + (term.split(' ').some((w) => tech.has(w)) ? 1.5 : 0)) * 10) / 10 }))
    .sort((x, y) => y.weight - x.weight).slice(0, limit);
}

/** Compare advert keywords with the CV text. */
export function matchKeywords(jobText, cvText, limit = 40) {
  const kws = extractKeywords(jobText, limit);
  const cvTokens = tokens(cvText), cvStems = new Set(cvTokens.map(stem)), cvJoined = ` ${cvTokens.map(stem).join(' ')} `;
  const found = (term) => (term.includes(' ') ? cvJoined.includes(` ${term.split(' ').map(stem).join(' ')} `) : cvStems.has(stem(term)));
  const matched = [], missing = [];
  for (const k of kws) (found(k.term) ? matched : missing).push(k);
  const total = kws.reduce((n, k) => n + k.weight, 0) || 1;
  const coverage = Math.round((matched.reduce((n, k) => n + k.weight, 0) / total) * 100);
  return { matched, missing, coverage, total: kws.length };
}
