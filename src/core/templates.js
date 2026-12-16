// Template catalogue. A template = a single-column, ATS-safe LaTeX layout (style + font)
// plus the section order and writing guidance suited to one kind of applicant.

export const STYLES = {
  classic: { en: 'Classic', fr: 'Classique', desc: { en: 'Centred header, ruled headings', fr: 'En-tête centré, titres soulignés' } },
  modern: { en: 'Modern', fr: 'Moderne', desc: { en: 'Left-aligned, accent colour', fr: 'Aligné à gauche, couleur d’accent' } },
  compact: { en: 'Compact', fr: 'Compact', desc: { en: 'Dense one-page layout', fr: 'Mise en page dense, une page' } },
  academic: { en: 'Academic', fr: 'Académique', desc: { en: 'Long-form, numbered publications', fr: 'Format long, publications numérotées' } },
  executive: { en: 'Executive', fr: 'Direction', desc: { en: 'Spacious, prominent summary', fr: 'Aéré, profil mis en avant' } },
  tabular: { en: 'Tabular', fr: 'Tabulaire', desc: { en: 'Dates in a left column (DACH)', fr: 'Dates en colonne de gauche (DACH)' } },
};

export const FONTS = {
  heros: { label: 'TeX Gyre Heros (Helvetica / Arial type)', sans: true },
  carlito: { label: 'Carlito (Calibri metrics)', sans: true },
  inter: { label: 'Inter', sans: true },
  opensans: { label: 'Open Sans', sans: true },
  fira: { label: 'Fira Sans', sans: true },
  termes: { label: 'TeX Gyre Termes (Times type)', sans: false },
  pagella: { label: 'TeX Gyre Pagella (Palatino type)', sans: false },
  garamond: { label: 'EB Garamond', sans: false },
  lm: { label: 'Latin Modern (LaTeX default)', sans: false },
};

export const ACCENTS = { navy: '1F3A5F', black: '111111', slate: '37474F', burgundy: '6D1F2F', forest: '1E4D3A', teal: '0B5563' };

// ---------------------------------------------------------------------------------------------
// Template taxonomy:  track (Student | Work | Academic | Regional)  ->  field (degree subject or
// field of work)  ->  goal (internship, graduate, professional, senior, career change).
// A template is resolved from those three parts; its layout, section order and advice are composed
// from the goal, the field's family ("archetype") and the field's own tools and metrics.
// ---------------------------------------------------------------------------------------------
export const TRACKS = {
  student: { en: 'Student', fr: 'Étudiant', sub: { en: 'Degree subject', fr: 'Discipline du diplôme' } },
  work: { en: 'Work', fr: 'Emploi', sub: { en: 'Field of work', fr: "Domaine d'activité" } },
  academic: { en: 'Academic and research', fr: 'Académique et recherche' },
  regional: { en: 'Regional formats', fr: 'Formats régionaux' },
};

export const GROUPS = {
  gen: { en: 'General', fr: 'Général' },
  eng: { en: 'Engineering and technology', fr: 'Ingénierie et technologie' },
  comp: { en: 'Computing and data', fr: 'Informatique et données' },
  sci: { en: 'Mathematics and physical sciences', fr: 'Mathématiques et sciences physiques' },
  life: { en: 'Life and environmental sciences', fr: "Sciences de la vie et de l'environnement" },
  health: { en: 'Medicine and health', fr: 'Médecine et santé' },
  biz: { en: 'Business and economics', fr: 'Commerce, gestion et économie' },
  law: { en: 'Law and government', fr: 'Droit et administration publique' },
  soc: { en: 'Social sciences and education', fr: 'Sciences sociales et éducation' },
  hum: { en: 'Arts and humanities', fr: 'Lettres et sciences humaines' },
  crea: { en: 'Design, media and built environment', fr: 'Design, médias et architecture' },
  serv: { en: 'Sales, service and operations', fr: 'Vente, services et exploitation' },
};

// id | group | archetype | tracks (b = both, s = degree only, w = work only) | English | French | tools and methods | metrics EN | metrics FR
const FIELD_ROWS = `
general|gen|general|b|General (any subject)|Général (toute discipline)|||
mech|eng|engineering|b|Mechanical engineering|Génie mécanique|SolidWorks, ANSYS, MATLAB, GD&T, FEA, CFD|mass, stiffness, cycle time, cost, tolerance|masse, rigidité, temps de cycle, coût, tolérance
aero|eng|engineering|b|Aerospace engineering|Génie aéronautique et spatial|CATIA, ANSYS Fluent, MATLAB/Simulink, composites, EASA CS-25|drag, weight, fuel burn, margin of safety|traînée, masse, consommation, marge de sécurité
auto|eng|engineering|b|Automotive and motorsport engineering|Génie automobile et sport automobile|CATIA, Simulink, vehicle dynamics, DFMEA, data acquisition|lap time, weight, efficiency, durability hours|temps au tour, masse, rendement, heures d'endurance
civil|eng|engineering|b|Civil and structural engineering|Génie civil et structures|AutoCAD, Revit, Eurocodes, ETABS, site supervision|span, load, programme weeks, budget|portée, charge, semaines de planning, budget
elec|eng|engineering|b|Electrical and electronic engineering|Génie électrique et électronique|MATLAB/Simulink, Altium Designer, PLC, VHDL, power systems|efficiency, power, signal-to-noise ratio, unit cost|rendement, puissance, rapport signal/bruit, coût unitaire
chemeng|eng|engineering|b|Chemical and process engineering|Génie chimique et des procédés|Aspen HYSYS, P&ID, HAZOP, mass and energy balances|yield, throughput, energy use, downtime|rendement, débit, consommation d'énergie, arrêts
materials|eng|engineering|b|Materials science and metallurgy|Science des matériaux et métallurgie|SEM, XRD, tensile testing, metallography, heat treatment|strength, hardness, fatigue life, defect rate|résistance, dureté, tenue en fatigue, taux de défauts
biomed|eng|engineering|b|Biomedical engineering|Génie biomédical|SolidWorks, MATLAB, ISO 13485, medical imaging, biomaterials|accuracy, test cycles, device cost, patients|précision, cycles d'essai, coût du dispositif, patients
manuf|eng|engineering|b|Industrial and manufacturing engineering|Génie industriel et production|Lean, Six Sigma, CNC, SPC, SAP|OEE, scrap rate, lead time, savings|TRS, taux de rebut, délai, économies
marine|eng|engineering|b|Marine engineering and naval architecture|Génie maritime et architecture navale|Maxsurf, NAPA, hydrodynamics, class rules, AutoCAD|resistance, displacement, stability margin, fuel use|résistance, déplacement, marge de stabilité, consommation
energy|eng|engineering|b|Energy and renewable engineering|Génie énergétique et énergies renouvelables|PVsyst, HOMER, power systems, LCA, grid integration|kWh, capacity factor, CO2 saved, payback period|kWh, facteur de charge, CO2 évité, temps de retour
robotics|eng|engineering|b|Mechatronics and robotics|Mécatronique et robotique|ROS, Simulink, embedded C, PLC, sensors and actuators|accuracy, cycle time, latency, uptime|précision, temps de cycle, latence, disponibilité
enveng|eng|engineering|b|Environmental engineering|Génie de l'environnement|GIS, EIA, water treatment, hydraulic modelling|flow treated, emissions cut, compliance, cost|débit traité, émissions réduites, conformité, coût
mining|eng|engineering|b|Mining and petroleum engineering|Génie minier et pétrolier|Petrel, reservoir simulation, drilling, HSE|recovery, production rate, downtime, safety record|taux de récupération, production, arrêts, bilan sécurité
proddesign|eng|engineering|b|Product design engineering|Conception de produits|SolidWorks, KeyShot, prototyping, DFM, user research|part count, unit cost, iterations, user tests|nombre de pièces, coût unitaire, itérations, tests utilisateurs
cs|comp|computing|b|Computer science|Informatique|Python, Java, C++, Git, algorithms and data structures|runtime, users, test coverage|temps d'exécution, utilisateurs, couverture de tests
software|comp|computing|b|Software engineering|Génie logiciel|TypeScript, React, Docker, CI/CD, automated testing|latency, deployment frequency, coverage, users|latence, fréquence de déploiement, couverture, utilisateurs
data|comp|computing|b|Data science and artificial intelligence|Science des données et intelligence artificielle|Python, SQL, PyTorch, scikit-learn, Tableau|accuracy, dataset size, runtime, revenue effect|précision, taille des données, temps de calcul, effet sur le chiffre d'affaires
cyber|comp|computing|b|Cybersecurity|Cybersécurité|SIEM, penetration testing, ISO 27001, networking, Linux|incidents, response time, vulnerabilities fixed, audit results|incidents, délai de réponse, vulnérabilités corrigées, résultats d'audit
it|comp|computing|b|Information systems and IT|Systèmes d'information|Azure, Windows Server, ITIL, networking, SQL|uptime, tickets resolved, users supported, cost|disponibilité, tickets résolus, utilisateurs, coût
games|comp|computing|b|Games development|Développement de jeux vidéo|Unity, Unreal Engine, C#, C++, Blender|frame rate, downloads, build size, playtests|images par seconde, téléchargements, taille du build, tests de jeu
maths|sci|science|b|Mathematics|Mathématiques|MATLAB, Python, R, LaTeX, mathematical modelling|error bound, runtime, dataset size|borne d'erreur, temps de calcul, taille des données
stats|sci|science|b|Statistics and actuarial science|Statistique et actuariat|R, SAS, Python, regression, actuarial exams|sample size, error, exams passed, forecast accuracy|taille d'échantillon, erreur, examens validés, précision des prévisions
physics|sci|science|b|Physics|Physique|Python, MATLAB, LabVIEW, instrumentation, data analysis|uncertainty, resolution, dataset size|incertitude, résolution, volume de données
chemistry|sci|science|b|Chemistry|Chimie|HPLC, NMR, GC-MS, synthesis, COSHH|yield, purity, samples analysed|rendement, pureté, échantillons analysés
earth|sci|science|b|Earth sciences and geology|Sciences de la Terre et géologie|GIS, field mapping, Petrel, geochemistry, remote sensing|area mapped, samples, field days|surface cartographiée, échantillons, jours de terrain
biology|life|science|b|Biology|Biologie|PCR, cell culture, microscopy, R, GLP|samples, replicates, significance|échantillons, réplicats, significativité
biochem|life|science|b|Biochemistry and molecular biology|Biochimie et biologie moléculaire|Western blot, protein purification, qPCR, ELISA, spectroscopy|yield, purity, assays run|rendement, pureté, essais réalisés
biotech|life|science|b|Biotechnology|Biotechnologies|bioreactors, CRISPR, GMP, downstream processing|titre, yield, batch size|titre, rendement, taille de lot
neuro|life|science|b|Neuroscience|Neurosciences|EEG, fMRI, MATLAB, Python, histology|participants, recordings, effect size|participants, enregistrements, taille d'effet
envsci|life|science|b|Environmental science and ecology|Sciences de l'environnement et écologie|GIS, field sampling, R, EIA, remote sensing|sites surveyed, species, area|sites étudiés, espèces, surface
agri|life|science|b|Agriculture and food science|Agronomie et sciences des aliments|HACCP, crop trials, soil analysis, GIS, food safety|yield per hectare, trial plots, waste reduced|rendement à l'hectare, parcelles d'essai, pertes réduites
medicine|health|health|b|Medicine|Médecine|clinical rotations, audit, BLS and ALS, electives, research|patients seen, audits, procedures|patients vus, audits, gestes réalisés
nursing|health|health|b|Nursing and midwifery|Soins infirmiers et maïeutique|clinical placements, medication administration, care planning, BLS|caseload, placement hours, beds|patients pris en charge, heures de stage, lits
pharmacy|health|health|b|Pharmacy|Pharmacie|dispensing, clinical pharmacy, pharmacovigilance, GMP|items dispensed, interventions, error rate|ordonnances délivrées, interventions, taux d'erreur
dentistry|health|health|b|Dentistry|Odontologie|clinical procedures, radiography, treatment planning|patients treated, procedures|patients traités, actes
physio|health|health|b|Physiotherapy and allied health|Kinésithérapie et professions paramédicales|assessment, rehabilitation, placements, professional registration|caseload, placement hours, outcomes|patients suivis, heures de stage, résultats
pubhealth|health|health|b|Public health|Santé publique|epidemiology, Stata, R, health promotion, surveillance|population covered, uptake, cases|population couverte, taux de participation, cas
psychology|health|science|b|Psychology|Psychologie|SPSS, R, research methods, ethics approval, psychometric assessment|participants, effect size, sessions|participants, taille d'effet, séances
sport|health|health|b|Sport and exercise science|Sciences du sport|strength and conditioning, VO2 testing, GPS analysis, coaching qualifications|athletes coached, performance gain, sessions|sportifs encadrés, gain de performance, séances
vet|health|health|b|Veterinary medicine|Médecine vétérinaire|clinical placements, surgery, diagnostics, herd health|cases, procedures, placement weeks|cas, actes, semaines de stage
business|biz|business|b|Business and management|Gestion et management|Excel, project management, stakeholder management, KPIs, CRM|revenue, cost, team size, deadline|chiffre d'affaires, coût, taille d'équipe, délai
finance|biz|business|b|Finance and banking|Finance et banque|Excel modelling, DCF valuation, Bloomberg, financial statements, CFA|deal size, return, portfolio value|taille de l'opération, rendement, valeur du portefeuille
accounting|biz|business|b|Accounting|Comptabilité|IFRS, audit, reconciliations, Sage, Xero|accounts handled, errors found, days to close|comptes traités, erreurs détectées, délai de clôture
economics|biz|business|b|Economics|Économie|Stata, R, econometrics, policy analysis, Excel|sample size, forecast error, policy effect|taille d'échantillon, erreur de prévision, effet de la mesure
marketing|biz|business|b|Marketing|Marketing|Google Analytics, SEO, CRM, campaign management, social media|conversion rate, reach, budget, return on investment|taux de conversion, audience, budget, retour sur investissement
hr|biz|business|b|Human resources|Ressources humaines|HRIS, recruitment, employment law, learning and development|hires, time to hire, retention, headcount|recrutements, délai de recrutement, fidélisation, effectif
supply|biz|business|b|Supply chain and logistics|Chaîne logistique|SAP, demand forecasting, procurement, inventory control, Incoterms|stock turns, on-time delivery, savings|rotation des stocks, livraisons à l'heure, économies
hospitality|biz|service|b|Hospitality and tourism|Hôtellerie et tourisme|Opera PMS, revenue management, events, food and beverage|covers, occupancy, guest rating, revenue|couverts, taux d'occupation, note clients, chiffre d'affaires
realestate|biz|business|b|Real estate and surveying|Immobilier|valuation, Argus, lease analysis, market research|portfolio value, floor area, yield|valeur du portefeuille, surface, rendement
intbusiness|biz|business|s|International business|Commerce international|market analysis, Excel, export procedures, negotiation, languages|markets, revenue, languages|marchés, chiffre d'affaires, langues
consulting|biz|business|w|Consulting|Conseil|problem structuring, Excel, PowerPoint, client workshops, market sizing|client savings, project value, team size|économies client, valeur du projet, taille d'équipe
projectmgmt|biz|business|w|Project management|Gestion de projet|PRINCE2, Agile, MS Project, risk registers, stakeholder reporting|budget, schedule, team size, scope|budget, planning, taille d'équipe, périmètre
law|law|law|b|Law|Droit|Westlaw, LexisNexis, drafting, mooting, due diligence|matters, deal value, pro bono hours|dossiers, valeur des opérations, heures pro bono
politics|law|social|b|Politics and international relations|Science politique et relations internationales|policy analysis, briefings, research, languages|reports, events organised, audience|rapports, événements organisés, public
pubadmin|law|social|b|Public administration and policy|Administration et politiques publiques|policy drafting, budgeting, consultation, regulation|budget, population served, responses|budget, population concernée, réponses
criminology|law|social|b|Criminology|Criminologie|research methods, SPSS, casework, safeguarding|cases, interviews, sample size|dossiers, entretiens, taille d'échantillon
sociology|soc|social|s|Sociology|Sociologie|SPSS, NVivo, survey design, interviews|respondents, interviews, sample size|répondants, entretiens, taille d'échantillon
anthropology|soc|social|s|Anthropology|Anthropologie|ethnography, fieldwork, NVivo, languages|months in the field, interviews|mois de terrain, entretiens
geography|soc|science|b|Geography|Géographie|ArcGIS, QGIS, remote sensing, fieldwork, R|area mapped, datasets, field days|surface cartographiée, jeux de données, jours de terrain
socialwork|soc|social|b|Social work|Travail social|casework, safeguarding, assessments, placements|caseload, placement days, referrals|personnes suivies, jours de stage, orientations
education|soc|social|b|Education and teaching|Éducation et enseignement|lesson planning, classroom management, curriculum design, safeguarding|class size, attainment gain, lessons taught|effectif de classe, progression des élèves, cours dispensés
development|soc|social|b|International development|Développement international|monitoring and evaluation, project management, grant writing, fieldwork, languages|beneficiaries, funding raised, countries|bénéficiaires, fonds levés, pays
nonprofit|soc|social|w|Charity and non-profit|Associations et ONG|fundraising, volunteer management, grant writing, CRM|funds raised, volunteers, beneficiaries|fonds collectés, bénévoles, bénéficiaires
history|hum|humanities|s|History|Histoire|archival research, source analysis, academic writing, languages|sources consulted, words written, audience|sources consultées, volume rédigé, public
philosophy|hum|humanities|s|Philosophy|Philosophie|argumentation, logic, ethics, academic writing|essays, seminar groups led|travaux écrits, séminaires animés
english|hum|humanities|s|English and literature|Lettres et littérature|editing, close reading, publishing, content management systems|articles, readership, word count|articles, lectorat, volume rédigé
languages|hum|humanities|b|Modern languages and translation|Langues et traduction|translation, Trados, interpreting, CEFR levels, year abroad|words translated, languages, clients|mots traduits, langues, clients
linguistics|hum|humanities|s|Linguistics|Linguistique|phonetics, corpus analysis, Praat, Python, fieldwork|corpus size, participants|taille du corpus, participants
classics|hum|humanities|s|Classics and archaeology|Lettres classiques et archéologie|excavation, Latin and Greek, GIS, cataloguing|finds recorded, weeks on site|objets enregistrés, semaines de fouille
theology|hum|humanities|s|Theology and religious studies|Théologie et sciences des religions|textual analysis, ancient languages, pastoral work, academic writing|groups led, events, word count|groupes animés, événements, volume rédigé
publishing|hum|humanities|w|Publishing and editing|Édition|copy-editing, proofreading, InDesign, content management, rights|titles, word count, deadlines met|titres, volume, délais tenus
architecture|crea|creative|b|Architecture|Architecture|Revit, AutoCAD, Rhino, SketchUp, Adobe Creative Cloud|floor area, budget, project stage|surface, budget, phase du projet
planning|crea|social|b|Urban planning|Urbanisme|GIS, planning policy, public consultation, AutoCAD|site area, dwellings, consultation responses|surface du site, logements, réponses à la concertation
construction|crea|engineering|b|Construction management and quantity surveying|Conduite de travaux et économie de la construction|CostX, NRM, JCT and NEC contracts, MS Project, site management|contract value, programme, savings|montant du marché, planning, économies
graphic|crea|creative|b|Graphic design|Design graphique|Illustrator, InDesign, Photoshop, Figma, typography, branding|campaigns, clients, deadlines|campagnes, clients, délais
ux|crea|creative|b|UX and interaction design|Design UX et d'interaction|Figma, user research, prototyping, usability testing, design systems|task success, conversion, users tested|réussite des tâches, conversion, utilisateurs testés
fineart|crea|creative|s|Fine art|Arts plastiques|exhibitions, commissions, media and techniques, residencies|shows, works sold, visitors|expositions, œuvres vendues, visiteurs
fashion|crea|creative|b|Fashion and textiles|Mode et textile|pattern cutting, CLO 3D, Illustrator, sourcing, trend research|pieces, collections, cost per garment|pièces, collections, coût par vêtement
film|crea|creative|b|Film and media production|Cinéma et production audiovisuelle|Premiere Pro, DaVinci Resolve, After Effects, camera operation|productions, running time, views|productions, durée, vues
journalism|crea|humanities|b|Journalism and communications|Journalisme et communication|reporting, interviewing, content management systems, media law, SEO|articles, readership, deadlines|articles, audience, délais
music|crea|creative|b|Music and performing arts|Musique et arts du spectacle|performance, repertoire, Sibelius, Logic Pro, teaching|performances, audience, students|représentations, public, élèves
sales|serv|service|w|Sales and business development|Vente et développement commercial|Salesforce, prospecting, negotiation, account management|quota attainment, revenue, new accounts|atteinte des objectifs, chiffre d'affaires, nouveaux comptes
customerservice|serv|service|w|Customer service|Relation client|CRM, Zendesk, complaint handling, call handling|satisfaction score, calls per day, resolution time|satisfaction client, appels par jour, délai de résolution
admin|serv|service|w|Administration and office support|Administration et assistanat|Microsoft 365, diary management, minute taking, records management|people supported, documents, events|personnes assistées, documents, événements
retail|serv|service|w|Retail|Commerce de détail|point of sale, merchandising, stock control, cash handling|sales, basket size, shrinkage|ventes, panier moyen, démarque
trades|serv|service|w|Skilled trades and technicians|Métiers techniques et techniciens|fault finding, technical drawings, health and safety, certifications held|jobs completed, first-time fix rate, downtime|interventions, résolution au premier passage, arrêts
operations|serv|service|w|Operations and production management|Exploitation et production|Lean, shift planning, KPIs, health and safety, ERP|output, OEE, team size, cost|production, TRS, taille d'équipe, coût
transport|serv|service|w|Transport and logistics operations|Transport et exploitation logistique|route planning, WMS, compliance, fleet management|deliveries, on-time rate, fleet size|livraisons, ponctualité, taille de flotte
`;

export const FIELDS = FIELD_ROWS.trim().split('\n').map((row) => {
  const [id, group, archetype, tracks, en, fr, tools, mEn, mFr] = row.split('|');
  return { id, group, archetype, tracks, name: { en, fr }, tools, metrics: { en: mEn, fr: mFr } };
});
export const field = (id) => FIELDS.find((f) => f.id === id) || FIELDS[0];
export const fieldsFor = (track) => FIELDS.filter((f) => f.tracks === 'b' || f.tracks === (track === 'work' ? 'w' : 's'));

const EDU_FIRST = ['education', 'experience', 'projects', 'skills', 'languages', 'volunteering', 'interests'];
const EXP_FIRST = ['experience', 'education', 'skills', 'certifications', 'languages'];
const A = (sStyle, sFont, sOrder, wStyle, wFont, wOrder, sEn, sFr, wEn, wFr) =>
  ({ student: { style: sStyle, font: sFont, order: sOrder, tips: { en: sEn, fr: sFr } }, work: { style: wStyle, font: wFont, order: wOrder, tips: { en: wEn, fr: wFr } } });

// A field's family decides layout, typeface, section order and two lines of advice per track.
const ARCHETYPES = {
  general: A('modern', 'heros', EDU_FIRST, 'modern', 'heros', EXP_FIRST, [], [], [], []),
  engineering: A('modern', 'heros', ['education', 'experience', 'projects', 'skills', 'certifications', 'languages', 'interests'], 'modern', 'heros', ['experience', 'projects', 'skills', 'education', 'certifications', 'languages'],
    ['Design-build teams, competitions and the dissertation belong under Projects, with your individual contribution.', 'List the standards and methods you have applied, not only heard of.'],
    ['Équipes projet, concours et mémoire vont dans Projets, avec votre contribution personnelle.', 'Citez les normes et méthodes réellement appliquées, pas seulement connues.'],
    ['Open each role with the system or product, your responsibility and the measured result.', 'Chartership, standards training and safety approvals go under Certifications with dates.'],
    ['Ouvrez chaque poste par le système ou produit, votre responsabilité et le résultat mesuré.', 'Titres professionnels, formations normatives et habilitations vont dans Certifications, avec dates.']),
  computing: A('compact', 'carlito', ['skills', 'education', 'projects', 'experience', 'certifications'], 'compact', 'inter', ['skills', 'experience', 'projects', 'education', 'certifications'],
    ['Group skills by type and list only what you could be interviewed on.', 'For each project: what it does, the stack, the scale or result, and a repository link.'],
    ['Groupez les compétences par type et ne listez que ce que vous pouvez défendre en entretien.', 'Pour chaque projet : fonction, technologies, échelle ou résultat, lien vers le dépôt.'],
    ['Per role: the system, its scale, your part, and the measurable effect.', 'Keep the skills list to what you have used in the last few years.'],
    ['Par poste : le système, son échelle, votre rôle, l’effet mesurable.', 'Limitez les compétences à celles utilisées ces dernières années.']),
  science: A('modern', 'inter', ['education', 'experience', 'projects', 'skills', 'publications', 'awards', 'languages'], 'modern', 'inter', ['experience', 'skills', 'education', 'publications', 'certifications', 'languages'],
    ['For each research project give the question, your method and the finding.', 'Include posters, publications and prizes even if few.'],
    ['Pour chaque projet de recherche : la question, votre méthode, le résultat.', 'Mentionnez posters, publications et prix, même peu nombreux.'],
    ['State the technique, the scale of the work and what the result made possible.', 'Publications and patents in one consistent citation style.'],
    ['Indiquez la technique, l’échelle du travail et ce que le résultat a permis.', 'Publications et brevets dans un style de citation unique.']),
  health: A('classic', 'heros', ['education', 'experience', 'certifications', 'skills', 'volunteering', 'languages'], 'classic', 'heros', ['certifications', 'experience', 'education', 'skills', 'languages'],
    ['Describe each placement by setting, patient group and hours.', 'List mandatory training and life-support certificates with dates.'],
    ['Décrivez chaque stage par service, type de patients et volume horaire.', 'Listez formations obligatoires et attestations de gestes d’urgence avec dates.'],
    ['Put professional registration (body and validity) at the top.', 'Describe each post by setting, patient group and caseload.'],
    ["Placez l'inscription professionnelle (ordre, validité) en tête.", 'Décrivez chaque poste par service, type de patients et charge.']),
  business: A('classic', 'termes', ['education', 'experience', 'volunteering', 'skills', 'languages', 'interests'], 'classic', 'termes', EXP_FIRST,
    ['Keep to one page in a conservative layout: banks and consultancies expect it.', 'Leadership roles in societies and competitions carry weight; give scope (team size, budget).'],
    ['Tenez-vous à une page, mise en page sobre : banques et cabinets l’attendent.', 'Les responsabilités associatives et concours comptent ; donnez le périmètre (équipe, budget).'],
    ['Every bullet: action verb, what you did, the measurable result.', 'State the scale of each role: budget, revenue, headcount, region.'],
    ['Chaque puce : verbe d’action, ce que vous avez fait, le résultat mesurable.', 'Donnez l’échelle de chaque poste : budget, chiffre d’affaires, effectif, zone.']),
  law: A('classic', 'garamond', ['education', 'experience', 'awards', 'volunteering', 'languages', 'interests'], 'classic', 'garamond', ['experience', 'education', 'certifications', 'awards', 'languages'],
    ['Give grades and rankings where strong; firms screen on them.', 'Separate legal experience (vacation schemes, clinics, mooting) from other work.'],
    ['Indiquez mentions et classements s’ils sont bons ; les cabinets filtrent dessus.', 'Séparez les expériences juridiques (stages en cabinet, cliniques du droit, plaidoiries) des autres emplois.'],
    ['List practice areas and representative matters with their value and your role, within confidentiality.', 'Admission dates and jurisdictions go near the top.'],
    ['Listez domaines de pratique et dossiers représentatifs avec enjeu et rôle, dans le respect de la confidentialité.', 'Dates d’admission et barreaux figurent en tête.']),
  social: A('modern', 'opensans', ['education', 'experience', 'volunteering', 'skills', 'languages', 'interests'], 'modern', 'opensans', ['experience', 'education', 'skills', 'certifications', 'volunteering', 'languages'],
    ['Placements and voluntary roles are your experience: say who you worked with and how many.', 'Name the research methods and software you can use unaided.'],
    ['Stages et engagements sont votre expérience : précisez le public et les effectifs.', 'Nommez méthodes de recherche et logiciels maîtrisés en autonomie.'],
    ['Describe who you served, how many, and what changed for them.', 'Registration, safeguarding and mandatory training with dates.'],
    ['Décrivez le public servi, son nombre et ce qui a changé pour lui.', 'Inscriptions professionnelles et formations obligatoires avec dates.']),
  humanities: A('modern', 'pagella', ['education', 'experience', 'skills', 'volunteering', 'languages', 'interests'], 'modern', 'pagella', ['experience', 'skills', 'education', 'languages', 'awards'],
    ['Turn academic work into outcomes: words written, sources analysed, audiences reached.', 'Editorial, tutoring and society roles are strong evidence; quantify them.'],
    ['Transformez le travail universitaire en résultats : volume rédigé, sources analysées, public touché.', 'Rôles éditoriaux, tutorat et associatifs sont des preuves solides ; chiffrez-les.'],
    ['Show output: titles, word counts, audiences, deadlines met.', 'Name the tools and house styles you work in.'],
    ['Montrez la production : titres, volumes, audiences, délais tenus.', 'Nommez les outils et chartes éditoriales que vous pratiquez.']),
  creative: A('modern', 'opensans', ['education', 'projects', 'experience', 'skills', 'awards'], 'modern', 'opensans', ['experience', 'projects', 'skills', 'education', 'awards'],
    ['Put the portfolio URL in the header: the CV must parse, the portfolio shows the craft.', 'Describe each project by brief, your role, tools and outcome.'],
    ['Placez l’URL du portfolio dans l’en-tête : le CV doit être lisible par machine, le portfolio montre le savoir-faire.', 'Décrivez chaque projet : brief, rôle, outils, résultat.'],
    ['Portfolio URL in the header; name clients and credits where you may.', 'Send a designed PDF only when applying directly to a person, never through a portal.'],
    ['URL du portfolio dans l’en-tête ; citez clients et crédits lorsque c’est permis.', 'N’envoyez un PDF graphique qu’en candidature directe à une personne, jamais via un portail.']),
  service: A('modern', 'heros', EDU_FIRST, 'modern', 'heros', ['experience', 'skills', 'education', 'certifications', 'languages'],
    ['Lead with any customer-facing or team experience, paid or voluntary.', 'Give figures: customers served, cash handled, hours per week.'],
    ['Commencez par toute expérience en contact client ou en équipe, rémunérée ou bénévole.', 'Donnez des chiffres : clients servis, caisse tenue, heures par semaine.'],
    ['Open each role with its scale: customers, calls, sales or stock handled per day or week.', 'Targets met and customer ratings are your strongest evidence; give the figures.'],
    ['Ouvrez chaque poste par son échelle : clients, appels, ventes ou stock traités par jour ou semaine.', 'Objectifs atteints et notes clients sont vos meilleures preuves ; donnez les chiffres.']),
};

const G = (id, stage, en, fr, descEn, descFr, tipsEn, tipsFr, extra = {}) => ({ id, stage, name: { en, fr }, desc: { en: descEn, fr: descFr }, tips: { en: tipsEn, fr: tipsFr }, ...extra });
export const GOALS = {
  student: [
    G('internship', 'student', 'Internship or placement', 'Stage ou alternance', 'Education first, then projects and any work experience. One page.', 'Formation en premier, puis projets et expériences. Une page.',
      ['Put the degree, expected graduation date and relevant modules first.', 'Treat coursework and society projects as experience: what you built, the method, the result.', 'Part-time jobs count: name the transferable skill and a figure.'],
      ['Placez le diplôme, la date de fin prévue et les modules pertinents en premier.', 'Traitez projets de cours et associatifs comme des expériences : réalisation, méthode, résultat.', 'Les jobs étudiants comptent : nommez la compétence transférable et un chiffre.']),
    G('graduate', 'student', 'Graduate: first job', 'Jeune diplômé : premier emploi', 'Degree and classification up front, internships and dissertation next.', 'Diplôme et mention en tête, stages et mémoire ensuite.',
      ['State the degree classification or grade if it is strong; add the dissertation title when relevant.', 'Internships go under Work Experience with the same detail as a job.', 'Match the skills section to the wording of the advert.'],
      ['Indiquez la mention si elle est bonne ; ajoutez le titre du mémoire s’il est pertinent.', 'Les stages vont dans Expériences, avec le même niveau de détail qu’un emploi.', "Alignez la rubrique compétences sur le vocabulaire de l'offre."], { add: ['awards'] }),
    G('parttime', 'student', 'Part-time job', 'Job à temps partiel', 'Short and practical: availability, reliability, customer-facing experience.', 'Court et pratique : disponibilité, fiabilité, relation client.',
      ['Say when you can work (evenings, weekends, holidays) in the profile line.', 'Lead with any customer-facing or team experience, paid or voluntary.', 'One page is enough; half a page is fine.'],
      ['Indiquez vos disponibilités (soirs, week-ends, vacances) dans le profil.', 'Commencez par toute expérience en contact client ou en équipe, rémunérée ou bénévole.', 'Une page suffit ; une demi-page convient.'],
      { only: 'general', style: 'compact', font: 'carlito', order: ['experience', 'education', 'skills', 'languages', 'volunteering'] }),
  ],
  work: [
    G('professional', 'pro', 'Experienced professional', 'Professionnel expérimenté', 'Summary, then achievements by role, most recent first.', 'Profil, puis réalisations par poste, du plus récent au plus ancien.',
      ['Open with a three-line summary: role, years, specialism, one headline result.', 'Four to six bullets for recent roles, fewer for older ones; reduce anything over fifteen years old to a line.', 'Mirror the advert’s job title and key terms where they are true of you.'],
      ['Ouvrez par un profil de trois lignes : métier, années, spécialité, un résultat phare.', 'Quatre à six puces pour les postes récents, moins pour les anciens ; résumez au-delà de quinze ans.', "Reprenez l'intitulé et les termes clés de l'offre lorsqu'ils vous correspondent."]),
    G('senior', 'senior', 'Manager or senior specialist', 'Manager ou expert senior', 'Prominent summary; scope, budget and results for each role. Two pages.', 'Profil mis en avant ; périmètre, budget et résultats par poste. Deux pages.',
      ['State scale for every role: revenue, budget, headcount, geography.', 'Lead bullets with outcomes (growth, margin, turnaround), not duties.', 'Board roles and advisory work go in a short closing section.'],
      ['Donnez l’échelle de chaque poste : chiffre d’affaires, budget, effectif, zone.', 'Commencez les puces par le résultat (croissance, marge, redressement), pas par les missions.', 'Mandats et activités de conseil vont dans une courte rubrique finale.'],
      { style: 'executive', order: ['experience', 'education', 'certifications', 'awards', 'languages'] }),
    G('change', 'pro', 'Career change into this field', 'Reconversion vers ce domaine', 'Transferable skills with evidence first, full dated history kept below.', 'Compétences transférables prouvées en tête, historique daté complet ensuite.',
      ['Use the summary to name the target role and why your background fits.', 'Group skills under the new field’s headings, each backed by an example.', 'Keep the dated work history: parsers and recruiters distrust CVs without one.'],
      ['Utilisez le profil pour nommer le poste visé et la cohérence de votre parcours.', 'Groupez les compétences selon le nouveau métier, chacune appuyée par un exemple.', 'Conservez l’historique daté : ATS et recruteurs se méfient des CV qui en sont dépourvus.'],
      { style: 'modern', order: ['skills', 'experience', 'education', 'certifications', 'projects', 'volunteering'] }),
  ],
};

// Academic and regional templates do not vary by field.
const S = (id, track, stage, style, font, sections, en, fr, descEn, descFr, tipsEn, tipsFr) => ({ id, track, stage, style, font, sections, name: { en, fr }, desc: { en: descEn, fr: descFr }, tips: { en: tipsEn, fr: tipsFr }, fieldName: null });
export const FIXED = [
  S('academic-cv', 'academic', 'academic', 'academic', 'pagella', ['education', 'experience', 'publications', 'awards', 'projects', 'skills', 'languages', 'references'],
    'Academic CV (PhD, postdoc, faculty)', 'CV académique (doctorat, postdoc, enseignant-chercheur)', 'No page limit; research, publications, teaching, grants and referees.', 'Sans limite de pages ; recherche, publications, enseignement, financements et référents.',
    ['Length is not limited: completeness matters more than brevity.', 'Publications in one consistent citation style, your name in bold (**Name**).', 'Add teaching, supervision, grants and talks as separate sections; name two or three referees.'],
    ['Pas de limite de longueur : l’exhaustivité prime.', 'Publications dans un style de citation unique, votre nom en gras (**Nom**).', 'Ajoutez enseignement, encadrement, financements et communications ; citez deux ou trois référents.']),
  S('grad-school', 'academic', 'academic', 'academic', 'termes', ['education', 'experience', 'projects', 'publications', 'awards', 'skills', 'languages'],
    'Master’s or PhD applicant', 'Candidat master ou doctorat', 'Academic record, research experience and methods for admissions panels.', 'Parcours académique, expérience de recherche et méthodes pour les jurys d’admission.',
    ['Give grades, ranking and the dissertation title with supervisor.', 'Describe research experience by question, method and result.', 'List methods and software you can use unaided.'],
    ['Indiquez notes, classement et titre du mémoire avec l’encadrant.', 'Décrivez la recherche par question, méthode et résultat.', 'Listez méthodes et logiciels maîtrisés en autonomie.']),
  S('lebenslauf', 'regional', 'pro', 'tabular', 'heros', ['experience', 'education', 'skills', 'languages', 'certifications', 'interests'],
    'Tabular CV (Germany, Austria, Switzerland)', 'CV tabulaire (Allemagne, Autriche, Suisse)', 'Dates in a left column, personal data block, optional photo, signature line.', 'Dates en colonne de gauche, bloc de données personnelles, photo facultative, signature.',
    ['Give months for every entry and leave no unexplained gaps.', 'Fill in the personal-details block the country profile suggests.', 'Finish with place, date and signature (switch on under Country).'],
    ['Indiquez les mois pour chaque entrée et ne laissez pas de période inexpliquée.', 'Renseignez le bloc de données personnelles suggéré par le profil pays.', 'Terminez par lieu, date et signature (à activer dans Pays).']),
  S('gulf', 'regional', 'pro', 'modern', 'heros', ['experience', 'education', 'skills', 'certifications', 'languages'],
    'Gulf CV (UAE, Saudi Arabia)', 'CV Golfe (Émirats, Arabie saoudite)', 'Photo, nationality, visa status and notice period near the top.', 'Photo, nationalité, statut de visa et préavis en tête.',
    ['State nationality, visa status and notice period: they are the first filters applied.', 'Give a phone number reachable on WhatsApp with country code.', 'Two to three pages are acceptable.'],
    ['Indiquez nationalité, statut de visa et préavis : ce sont les premiers filtres.', 'Donnez un numéro joignable sur WhatsApp avec indicatif.', 'Deux à trois pages sont admises.']),
];

// Template ids used before the track / field / goal structure existed.
const LEGACY = { 'student-internship': 'student:general:internship', graduate: 'student:general:graduate', 'student-job': 'student:general:parttime', engineering: 'student:mech:internship',
  computing: 'student:cs:internship', business: 'student:business:internship', science: 'student:biology:internship', healthcare: 'work:nursing:professional', law: 'student:law:internship',
  humanities: 'student:history:internship', creative: 'student:graphic:internship', professional: 'work:general:professional', technical: 'work:it:professional', executive: 'work:general:senior', 'career-change': 'work:general:change' };

const SERIF = { heros: 'termes', carlito: 'termes', inter: 'pagella', opensans: 'pagella', fira: 'pagella' };

/** Resolve a template id ("student:mech:internship", or a fixed id such as "lebenslauf"). */
export function template(id) {
  const key = LEGACY[id] || id || '';
  const fixed = FIXED.find((t) => t.id === key);
  if (fixed) return fixed;
  let [track, fieldId, goalId] = key.split(':');
  if (!GOALS[track]) track = 'student';
  let f = field(fieldId);
  if (!fieldsFor(track).includes(f)) f = FIELDS[0];
  const goal = GOALS[track].find((g) => g.id === goalId && (!g.only || g.only === f.id)) || GOALS[track][0];
  const arch = (ARCHETYPES[f.archetype] || ARCHETYPES.general)[track];
  const sections = [...(goal.order || arch.order), ...(goal.add || []).filter((s) => !(goal.order || arch.order).includes(s))];
  const font = goal.font || (goal.style === 'executive' ? SERIF[arch.font] || arch.font : arch.font);
  const own = (lang) => (f.tools ? [lang === 'fr' ? `Outils et méthodes à nommer comme dans les offres : ${f.tools}.` : `Tools and methods to name exactly as adverts do: ${f.tools}.`,
    lang === 'fr' ? `Chiffres qui comptent dans ce domaine : ${f.metrics.fr}.` : `Figures that carry weight in this field: ${f.metrics.en}.`] : []);
  return { id: `${track}:${f.id}:${goal.id}`, track, field: f.id, goal: goal.id, stage: goal.stage, style: goal.style || arch.style, font, sections,
    name: goal.name, fieldName: f.name, desc: goal.desc, tips: { en: [...goal.tips.en, ...arch.tips.en, ...own('en')], fr: [...goal.tips.fr, ...arch.tips.fr, ...own('fr')] } };
}

export const goalsFor = (track, fieldId) => (GOALS[track] || []).filter((g) => !g.only || g.only === fieldId);

/** Every template the app can produce (used by tests and the compile matrix). */
export function allTemplates() {
  const out = [...FIXED];
  for (const track of ['student', 'work']) for (const f of fieldsFor(track)) for (const g of goalsFor(track, f.id)) out.push(template(`${track}:${f.id}:${g.id}`));
  return out;
}
