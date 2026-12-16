// Text that appears INSIDE the generated CV (section headings, labels, month names),
// per CV language. Section headings use the wording ATS parsers recognise in each language.

export const CV_LANGS = {
  'en-GB': 'English (UK)', 'en-US': 'English (US)', fr: 'Français', de: 'Deutsch', es: 'Español',
  it: 'Italiano', pt: 'Português', nl: 'Nederlands', sv: 'Svenska', da: 'Dansk', nb: 'Norsk', pl: 'Polski',
};

const en = {
  summary: 'Profile', experience: 'Work Experience', education: 'Education', projects: 'Projects',
  skills: 'Skills', languages: 'Languages', certifications: 'Certifications', awards: 'Awards',
  publications: 'Publications', volunteering: 'Volunteering', interests: 'Interests', references: 'References',
  personal: 'Personal Details', present: 'Present', refsOnRequest: 'References available on request.',
  dob: 'Date of birth', birthplace: 'Place of birth', nationality: 'Nationality', marital: 'Marital status',
  gender: 'Gender', licence: 'Driving licence', workAuth: 'Work authorisation', notice: 'Notice period',
  address: 'Address', declaration: 'I hereby declare that the information given above is true and correct to the best of my knowledge.',
  declarationTitle: 'Declaration', cv: 'CV', coverLetter: 'Cover Letter', subject: 'Subject',
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  salutation: 'Dear Hiring Manager,', closing: 'Yours faithfully,', enclosure: 'Enclosure: CV',
};

export const CV_STRINGS = {
  'en-GB': en,
  'en-US': { ...en, summary: 'Summary', experience: 'Experience', licence: "Driver's license", workAuth: 'Work authorization',
    cv: 'Resume', closing: 'Sincerely,', enclosure: 'Enclosure: Resume' },
  fr: {
    summary: 'Profil', experience: 'Expériences professionnelles', education: 'Formation', projects: 'Projets',
    skills: 'Compétences', languages: 'Langues', certifications: 'Certifications', awards: 'Distinctions',
    publications: 'Publications', volunteering: 'Engagement associatif', interests: "Centres d'intérêt", references: 'Références',
    personal: 'Informations personnelles', present: "Aujourd'hui", refsOnRequest: 'Références disponibles sur demande.',
    dob: 'Date de naissance', birthplace: 'Lieu de naissance', nationality: 'Nationalité', marital: 'Situation familiale',
    gender: 'Sexe', licence: 'Permis de conduire', workAuth: 'Autorisation de travail', notice: 'Préavis',
    address: 'Adresse', declaration: "Je certifie sur l'honneur l'exactitude des informations ci-dessus.",
    declarationTitle: 'Déclaration', cv: 'CV', coverLetter: 'Lettre de motivation', subject: 'Objet',
    months: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    salutation: 'Madame, Monsieur,', closing: "Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.",
    enclosure: 'Pièce jointe : CV',
  },
  de: {
    summary: 'Profil', experience: 'Berufserfahrung', education: 'Ausbildung', projects: 'Projekte',
    skills: 'Kenntnisse', languages: 'Sprachkenntnisse', certifications: 'Zertifikate', awards: 'Auszeichnungen',
    publications: 'Publikationen', volunteering: 'Ehrenamtliches Engagement', interests: 'Interessen', references: 'Referenzen',
    personal: 'Persönliche Daten', present: 'heute', refsOnRequest: 'Referenzen auf Anfrage.',
    dob: 'Geburtsdatum', birthplace: 'Geburtsort', nationality: 'Staatsangehörigkeit', marital: 'Familienstand',
    gender: 'Geschlecht', licence: 'Führerschein', workAuth: 'Aufenthaltsstatus', notice: 'Kündigungsfrist',
    address: 'Anschrift', declaration: 'Ich versichere, dass die vorstehenden Angaben vollständig und wahrheitsgemäß sind.',
    declarationTitle: 'Erklärung', cv: 'Lebenslauf', coverLetter: 'Anschreiben', subject: 'Betreff',
    months: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'],
    salutation: 'Sehr geehrte Damen und Herren,', closing: 'Mit freundlichen Grüßen', enclosure: 'Anlagen: Lebenslauf, Zeugnisse',
  },
  es: {
    summary: 'Perfil profesional', experience: 'Experiencia profesional', education: 'Formación académica', projects: 'Proyectos',
    skills: 'Competencias', languages: 'Idiomas', certifications: 'Certificaciones', awards: 'Premios y reconocimientos',
    publications: 'Publicaciones', volunteering: 'Voluntariado', interests: 'Intereses', references: 'Referencias',
    personal: 'Datos personales', present: 'Actualidad', refsOnRequest: 'Referencias disponibles a petición.',
    dob: 'Fecha de nacimiento', birthplace: 'Lugar de nacimiento', nationality: 'Nacionalidad', marital: 'Estado civil',
    gender: 'Sexo', licence: 'Permiso de conducir', workAuth: 'Permiso de trabajo', notice: 'Plazo de preaviso',
    address: 'Dirección', declaration: 'Declaro que la información anterior es veraz y correcta.',
    declarationTitle: 'Declaración', cv: 'Currículum', coverLetter: 'Carta de presentación', subject: 'Asunto',
    months: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'],
    salutation: 'Estimado/a responsable de selección:', closing: 'Atentamente,', enclosure: 'Adjunto: currículum',
  },
  it: {
    summary: 'Profilo', experience: 'Esperienza professionale', education: 'Istruzione e formazione', projects: 'Progetti',
    skills: 'Competenze', languages: 'Lingue', certifications: 'Certificazioni', awards: 'Premi e riconoscimenti',
    publications: 'Pubblicazioni', volunteering: 'Volontariato', interests: 'Interessi', references: 'Referenze',
    personal: 'Dati personali', present: 'Presente', refsOnRequest: 'Referenze disponibili su richiesta.',
    dob: 'Data di nascita', birthplace: 'Luogo di nascita', nationality: 'Nazionalità', marital: 'Stato civile',
    gender: 'Sesso', licence: 'Patente di guida', workAuth: 'Permesso di lavoro', notice: 'Periodo di preavviso',
    address: 'Indirizzo', declaration: 'Dichiaro che le informazioni riportate sono veritiere e corrette.',
    declarationTitle: 'Dichiarazione', cv: 'Curriculum vitae', coverLetter: 'Lettera di presentazione', subject: 'Oggetto',
    months: ['gen.', 'feb.', 'mar.', 'apr.', 'mag.', 'giu.', 'lug.', 'ago.', 'set.', 'ott.', 'nov.', 'dic.'],
    salutation: 'Gentile Responsabile della selezione,', closing: 'Cordiali saluti,', enclosure: 'Allegato: curriculum vitae',
  },
  pt: {
    summary: 'Perfil', experience: 'Experiência profissional', education: 'Formação', projects: 'Projetos',
    skills: 'Competências', languages: 'Idiomas', certifications: 'Certificações', awards: 'Reconhecimentos',
    publications: 'Publicações', volunteering: 'Voluntariado', interests: 'Interesses', references: 'Referências',
    personal: 'Dados pessoais', present: 'Atual', refsOnRequest: 'Referências disponíveis a pedido.',
    dob: 'Data de nascimento', birthplace: 'Local de nascimento', nationality: 'Nacionalidade', marital: 'Estado civil',
    gender: 'Sexo', licence: 'Carta de condução', workAuth: 'Autorização de trabalho', notice: 'Aviso prévio',
    address: 'Endereço', declaration: 'Declaro que as informações acima são verdadeiras.',
    declarationTitle: 'Declaração', cv: 'Currículo', coverLetter: 'Carta de apresentação', subject: 'Assunto',
    months: ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'],
    salutation: 'Prezado(a) responsável pela seleção,', closing: 'Atenciosamente,', enclosure: 'Anexo: currículo',
  },
  nl: {
    summary: 'Profiel', experience: 'Werkervaring', education: 'Opleiding', projects: 'Projecten',
    skills: 'Vaardigheden', languages: 'Talen', certifications: 'Certificaten', awards: 'Onderscheidingen',
    publications: 'Publicaties', volunteering: 'Vrijwilligerswerk', interests: 'Interesses', references: 'Referenties',
    personal: 'Persoonlijke gegevens', present: 'heden', refsOnRequest: 'Referenties op aanvraag.',
    dob: 'Geboortedatum', birthplace: 'Geboorteplaats', nationality: 'Nationaliteit', marital: 'Burgerlijke staat',
    gender: 'Geslacht', licence: 'Rijbewijs', workAuth: 'Werkvergunning', notice: 'Opzegtermijn',
    address: 'Adres', declaration: 'Ik verklaar dat bovenstaande gegevens naar waarheid zijn ingevuld.',
    declarationTitle: 'Verklaring', cv: 'Curriculum vitae', coverLetter: 'Motivatiebrief', subject: 'Betreft',
    months: ['jan.', 'feb.', 'mrt.', 'apr.', 'mei', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'],
    salutation: 'Geachte heer/mevrouw,', closing: 'Met vriendelijke groet,', enclosure: 'Bijlage: curriculum vitae',
  },
  sv: {
    summary: 'Profil', experience: 'Arbetslivserfarenhet', education: 'Utbildning', projects: 'Projekt',
    skills: 'Kompetenser', languages: 'Språk', certifications: 'Certifieringar', awards: 'Utmärkelser',
    publications: 'Publikationer', volunteering: 'Ideellt arbete', interests: 'Intressen', references: 'Referenser',
    personal: 'Personuppgifter', present: 'pågående', refsOnRequest: 'Referenser lämnas på begäran.',
    dob: 'Födelsedatum', birthplace: 'Födelseort', nationality: 'Nationalitet', marital: 'Civilstånd',
    gender: 'Kön', licence: 'Körkort', workAuth: 'Arbetstillstånd', notice: 'Uppsägningstid',
    address: 'Adress', declaration: 'Jag intygar att uppgifterna ovan är korrekta.',
    declarationTitle: 'Intygande', cv: 'CV', coverLetter: 'Personligt brev', subject: 'Ärende',
    months: ['jan.', 'feb.', 'mars', 'apr.', 'maj', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'],
    salutation: 'Hej,', closing: 'Med vänliga hälsningar,', enclosure: 'Bilaga: CV',
  },
  da: {
    summary: 'Profil', experience: 'Erhvervserfaring', education: 'Uddannelse', projects: 'Projekter',
    skills: 'Kompetencer', languages: 'Sprog', certifications: 'Certificeringer', awards: 'Priser',
    publications: 'Publikationer', volunteering: 'Frivilligt arbejde', interests: 'Interesser', references: 'Referencer',
    personal: 'Personlige oplysninger', present: 'nu', refsOnRequest: 'Referencer oplyses på forespørgsel.',
    dob: 'Fødselsdato', birthplace: 'Fødested', nationality: 'Nationalitet', marital: 'Civilstand',
    gender: 'Køn', licence: 'Kørekort', workAuth: 'Arbejdstilladelse', notice: 'Opsigelsesvarsel',
    address: 'Adresse', declaration: 'Jeg bekræfter, at ovenstående oplysninger er korrekte.',
    declarationTitle: 'Erklæring', cv: 'CV', coverLetter: 'Ansøgning', subject: 'Vedr.',
    months: ['jan.', 'feb.', 'mar.', 'apr.', 'maj', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'],
    salutation: 'Kære ansættelsesudvalg,', closing: 'Med venlig hilsen', enclosure: 'Bilag: CV',
  },
  nb: {
    summary: 'Profil', experience: 'Arbeidserfaring', education: 'Utdanning', projects: 'Prosjekter',
    skills: 'Kompetanse', languages: 'Språk', certifications: 'Sertifiseringer', awards: 'Utmerkelser',
    publications: 'Publikasjoner', volunteering: 'Frivillig arbeid', interests: 'Interesser', references: 'Referanser',
    personal: 'Personalia', present: 'nå', refsOnRequest: 'Referanser oppgis på forespørsel.',
    dob: 'Fødselsdato', birthplace: 'Fødested', nationality: 'Nasjonalitet', marital: 'Sivilstatus',
    gender: 'Kjønn', licence: 'Førerkort', workAuth: 'Arbeidstillatelse', notice: 'Oppsigelsestid',
    address: 'Adresse', declaration: 'Jeg bekrefter at opplysningene ovenfor er korrekte.',
    declarationTitle: 'Erklæring', cv: 'CV', coverLetter: 'Søknadsbrev', subject: 'Vedr.',
    months: ['jan.', 'feb.', 'mars', 'apr.', 'mai', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'des.'],
    salutation: 'Hei,', closing: 'Med vennlig hilsen', enclosure: 'Vedlegg: CV',
  },
  pl: {
    summary: 'Profil zawodowy', experience: 'Doświadczenie zawodowe', education: 'Wykształcenie', projects: 'Projekty',
    skills: 'Umiejętności', languages: 'Języki', certifications: 'Certyfikaty', awards: 'Nagrody i wyróżnienia',
    publications: 'Publikacje', volunteering: 'Wolontariat', interests: 'Zainteresowania', references: 'Referencje',
    personal: 'Dane osobowe', present: 'obecnie', refsOnRequest: 'Referencje dostępne na życzenie.',
    dob: 'Data urodzenia', birthplace: 'Miejsce urodzenia', nationality: 'Obywatelstwo', marital: 'Stan cywilny',
    gender: 'Płeć', licence: 'Prawo jazdy', workAuth: 'Pozwolenie na pracę', notice: 'Okres wypowiedzenia',
    address: 'Adres', declaration: 'Oświadczam, że powyższe informacje są zgodne z prawdą.',
    declarationTitle: 'Oświadczenie', cv: 'CV', coverLetter: 'List motywacyjny', subject: 'Dotyczy',
    months: ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'],
    salutation: 'Szanowni Państwo,', closing: 'Z wyrazami szacunku', enclosure: 'Załącznik: CV',
  },
};

export const cvStr = (lang) => CV_STRINGS[lang] || CV_STRINGS['en-GB'];

// Customary data-processing consent clauses (optional; editable in the app).
export const CONSENT_CLAUSES = {
  IT: 'Autorizzo il trattamento dei miei dati personali ai sensi del Regolamento UE 2016/679 (GDPR) e del D.Lgs. 196/2003.',
  PL: 'Wyrażam zgodę na przetwarzanie moich danych osobowych w celu prowadzenia rekrutacji na aplikowane przeze mnie stanowisko.',
};

export const DATE_STYLES = { 'MMM YYYY': 'Jun 2025', 'MM/YYYY': '06/2025', 'MM.YYYY': '06.2025', 'YYYY': '2025' };

/** Format a 'YYYY-MM' (or 'YYYY') value for the CV. */
export function fmtDate(v, style, lang) {
  if (!v) return '';
  const m = /^(\d{4})(?:-(\d{2}))?/.exec(String(v));
  if (!m) return String(v);
  const [, y, mo] = m;
  if (!mo || style === 'YYYY') return y;
  if (style === 'MM/YYYY') return `${mo}/${y}`;
  if (style === 'MM.YYYY') return `${mo}.${y}`;
  return `${cvStr(lang).months[Number(mo) - 1]} ${y}`;
}

export function fmtRange(item, style, lang) {
  const a = fmtDate(item.start, style, lang);
  const b = item.current ? cvStr(lang).present : fmtDate(item.end, style, lang);
  if (a && b) return a === b ? a : `${a} – ${b}`;
  return a || b || '';
}

/** Format a full date 'YYYY-MM-DD' (date of birth, signature date) in the local convention. */
export function fmtFullDate(v, lang) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
  if (!m) return String(v || '');
  const [, y, mo, d] = m;
  if (lang === 'en-US') return `${cvStr(lang).months[Number(mo) - 1]} ${Number(d)}, ${y}`;
  if (lang === 'en-GB') return `${Number(d)} ${cvStr(lang).months[Number(mo) - 1]} ${y}`;
  if (['de', 'pl', 'nb', 'da', 'sv'].includes(lang)) return `${d}.${mo}.${y}`;
  return `${d}/${mo}/${y}`;
}
