# Research notes

Compiled December 2026. This file records what the app's rules rest on. Country conventions drift and sources disagree in places; disagreements are noted rather than resolved.

## 1. How applicant tracking systems read a CV

| Finding | Consequence in the app | Sources |
|---|---|---|
| Parsers flatten a document to a stream of text read left to right, top to bottom. Columns, sidebars, tables and text boxes are the most common cause of scrambled or lost content. | Single column only; no tables. | [Jobscan](https://www.jobscan.co/blog/resume-tables-columns-ats/), [Computerworld (Textkernel R&D)](https://www.computerworld.com/article/3631048/don-t-let-robot-gatekeepers-block-your-resume.html), [Toptal](https://www.toptal.com/resume/career-center/ats-friendly-resumes-formatting-examples-and-common-mistakes) |
| Standard section headings tell the parser what each block is. | Default headings are the conventional ones in each language; unusual custom headings are flagged. | [Jobscan](https://jobscan.co/blog/20-ats-friendly-resume-templates/) |
| Content in page headers and footers, graphics and symbols may be skipped. | Contact block in the body; no icons; emoji stripped. | [Jobscan](https://jobscan.co/blog/20-ats-friendly-resume-templates/) |
| LaTeX PDFs parse well when single-column, with two traps: ligatures that break keyword matching and icon fonts that extract as garbage. Verify with a text extractor. | Ligatures disabled; no icon fonts; the app extracts the text of every build and `npm run verify` does the same with `pdftotext`. | [ATS Verification](https://atsverification.com/blog/latex-resume-ats-friendly/) |
| Length, colour, bold and italics do not affect parsing; they are human preferences. | Design options are free within the single-column constraint. | [Adobe](https://www.adobe.com/acrobat/resources/resume-formatting-mistakes.html) |
| Most systems do not auto-reject on formatting; weak, vague content is the commoner reason for rejection. | The checker weights writing quality, not only format. | [Enhancv ATS hub](https://enhancv.com/ats-hub/) |

### Findings from this project's own tests

Fifteen fonts were compiled with a probe string and compared character by character with the extracted text (`pdftotext`, and PDF.js inside the app):

- **Lato** and **Source Sans Pro** map the ASCII hyphen to U+2010 and U+2011 in the PDF text layer. "drawing-check" or a hyphenated LinkedIn URL would then fail an exact keyword match. Both were removed from the font list.
- **Latin Modern** loaded as the default font keeps its `ff` ligature (extracted as U+FB00) unless loaded explicitly with ligatures off. The generator loads it explicitly.
- TeX's quote substitution turns `'` into `’`. It is disabled so that the text layer holds exactly what was typed.
- `\XeTeXgenerateactualtext=1` emptied the text layer under Tectonic 0.15 and is not used.
- Retained: TeX Gyre Heros, Termes, Pagella; Carlito; Inter; Open Sans; Fira Sans; EB Garamond; Latin Modern.

## 2. How recruiters read a CV

| Finding | Consequence in the app | Sources |
|---|---|---|
| Ladders' eye-tracking studies (30 recruiters, 2012; repeated 2018) measured an initial screen of about six to seven seconds, concentrated on name, current and previous title and employer, dates and education. | Name, headline, titles, employers and dates are the visually strongest elements in every layout; the checker asks for a headline and dated entries. | [Ladders 2018 study](https://www.bu.edu/com/files/2018/10/TheLadders-EyeTracking-StudyC2.pdf), [HR Dive](https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/) |
| Better-performing CVs had simple layouts, clear section headings, bold titles and bulleted accomplishments; cluttered layouts, multiple columns, long sentences and keyword stuffing performed worse. | Layout rules; long-bullet warning; job-match advice against stuffing. | same |
| University careers services ask for reverse-chronological order, action verbs, evidence of skills against each experience, and the employer's own wording. | Checker rules on order, verbs, figures and job-advert terms. | [Manchester](https://www.careers.manchester.ac.uk/applicationsinterviews/cv/step1creatingyourcv/), [Prospects](https://www.prospects.ac.uk/careers-advice/cvs-and-cover-letters/how-to-write-a-cv), [Sydney](https://sydney.edu.au/careers/students/applying-for-jobs/how-to-write-a-resume/resume-template.html) |

The six-to-seven-second figure comes from one company's studies with small samples. It is used here as a reason to make key facts easy to find, not as a precise measurement.

## 3. Country conventions

Basis: **A** = university careers service, government or public-employment source consulted; **B** = commercial career guides consulted; **C** = general cross-country guidance only (lower confidence).

| Country | Basis | Key rules applied | Sources |
|---|---|---|---|
| United Kingdom | A | 2 pages A4; no photo, date of birth, nationality, marital status | [Prospects](https://www.prospects.ac.uk/careers-advice/cvs-and-cover-letters/how-to-write-a-cv), [Edinburgh](https://careers.ed.ac.uk/cvs-and-applications/building-your-cv), [Nottingham](https://www.nottingham.ac.uk/careers/students/applications/cvs/index.aspx), [York](https://www.york.ac.uk/students/work-volunteering-careers/apply-interview/cv/) |
| Ireland | C | As UK | [Sheffield](https://sheffield.ac.uk/careers/support/apply/cv/international) |
| France | A | 1 page junior, 2 max; photo optional; CV title; état civil | [Paris 1 Panthéon-Sorbonne](https://cas.pantheonsorbonne.fr/sites/default/files/inline-files/155-cv.pdf), [UPEC](https://www.eup.fr/fileadmin/redaction/EUP/Documents/Formation/Insertion_pro/CV.pdf), [Université Savoie Mont Blanc](https://www.club-entreprises.univ-smb.fr/content/uploads/LE-CV-2022.pdf) |
| Germany | A | Tabular; photo and birth data common, not required; place, date, signature; MM/YYYY | [TU Ilmenau](https://www.tu-ilmenau.de/fileadmin/Bereiche/International/Dateien/01.08.2025_CV_Checklist.pdf), [OVGU Magdeburg](https://ga.ovgu.de/grs_media/Dokumente/Postdocs/EN_Lebenslauf.pdf), [Expatrio](https://expatrio.com/about-germany/german-cv-guide) |
| Austria | C | As Germany | [EP Advisory](https://ep-advisory.com/blog/european-cv-format/) |
| Switzerland | A | Photo common; nationality and permit; 2 pages | [University of Zurich](https://www.careerservices.uzh.ch/en/ratgeber/bewerbung/bewerbungsdossier/Lebenslauf.html), [ZHAW](https://career.sml.zhaw.ch/en/for-students/tips-and-tools/cv-and-letter-of-motivation/cvresume/) |
| Netherlands | B | 1 to 2 pages; photo optional; Europass not established | [EP Advisory (citing EURES)](https://ep-advisory.com/blog/european-cv-format/), [Expatica](https://www.expatica.com/global/working/finding-a-job/cv-tips-for-different-countries-105713/) |
| Belgium, Portugal, Finland | C | 1 to 2 pages; photo optional | [EP Advisory](https://ep-advisory.com/blog/european-cv-format/) |
| Spain | B | Photo common; no ID numbers | [L'Étudiant](https://www.letudiant.fr/jobsstages/lettres-de-motivation_1/faire-un-cv-international-tout-ce-qu-il-faut-savoir.html), [VisualCV](https://visualcv.com/what-to-include-in-a-cv) |
| Italy | B | Privacy authorisation customary, not legally required | [Gi Group](https://www.gigroup.it/job-space-autorizzazione-al-trattamento-dei-dati-personali-nel-cv/), [Cybersecurity360](https://www.cybersecurity360.it/legal/privacy-dati-personali/curriculum-vitae-gdpr-compliant-cosa-cambia-per-lautorizzazione-al-trattamento-dati/) |
| Sweden, Denmark, Norway | B | Plain, 1 to 2 pages; photo optional; no national ID number. Sources disagree on photos in Denmark. | [JobRise](https://jobrise.io/en/blog/nordic-cv-format-guide-2026/), [Expatica](https://www.expatica.com/global/working/finding-a-job/cv-tips-for-different-countries-105713/) |
| Poland | A | GDPR (RODO) clause customary; not mandatory for basic data | [Zielona Linia (gov.pl)](https://zielonalinia.gov.pl/klauzula-cv-2024-czyli-zgoda-na-przetwarzanie-danych-osobowych/), [Infor](https://kadry.infor.pl/kadry/hrm/rekrutacja/4724041,Czy-jest-potrzebna-zgoda-na-przetwarzanie-danych-osobowych-w-CV.html) |
| United States | A | 1 page early career; Letter paper; no photo or personal data | [Colorado State](https://career.colostate.edu/wp-content/uploads/2022/08/International-Students-Resume-CV-Trends.pdf), [Monster](https://www.monster.com/career-advice/resume/us-resume-format) |
| Canada | A | 1 to 2 pages; Letter; no photo | [North Island College](https://nic.bc.ca/about-us/nic-news/news/how-many-pages-should-my-resume-be), [Monster](https://www.monster.com/career-advice/resume/canadian-resume-format) |
| Australia | A | 2 to 3 pages; no photo; referees; work rights | [University of Sydney](https://sydney.edu.au/careers/students/applying-for-jobs/how-to-write-a-resume/resume-template.html), [SEEK](https://www.seek.com.au/career-advice/article/this-is-what-a-great-resume-looks-like), [Victoria State Government](https://liveinmelbourne.vic.gov.au/work/find-a-job-in-melbourne/how-to-apply-for-a-job-in-melbourne) |
| New Zealand | C | As Australia | [Resume.io](https://resume.io/how-to-write-a-resume/international-resume-cv-writing) |
| Japan | A | Rirekisho (fixed form, photo) plus shokumu keirekisho (free-form, 1 to 2 pages) | [Tokyo Metropolitan Government](https://www.tdh.metro.tokyo.lg.jp/english/road_to_tokyo/step1.php), [MHLW Aichi](https://jsite.mhlw.go.jp/aichi-foreigner/library/aichi-foreigner/gaikokujin/en/pdf/rirekisyo-en1.pdf), [TokyoDev](https://www.tokyodev.com/articles/japanese-resumes) |
| China | A | Photo and personal details standard locally; visa status | [Johns Hopkins Carey](https://carey.jhu.edu/sites/default/files/2019-09/Resume%20Guide%20for%20China.pdf), [Exeter](https://www.exeter.ac.uk/media/universityofexeter/careersandemployability/globalemployability/pdfs/Chinese_CVs_and_Covering_letter_advice.pdf) |
| South Korea | B | Photo common at Korean firms; self-introduction letter; fair-hiring limits | [Korea JoongAng Daily](https://www.koreajoongangdaily.com/kjd-special/why-the-reason-korean-companies-ask-applicants-for-photos/12446537), [KOWORK](https://kowork.kr/en/blog/how-to-build-up-your-cv) |
| India | B | Personal-details block declining in private sector; declaration for freshers and government | [Naukri](https://www.naukri.com/campus/career-guidance/?p=5134), [Monster](https://www.monster.com/career-advice/resume/indian-resume-format) |
| Singapore | B | No NRIC/FIN; state work-pass status. Sources disagree on photos. | [Jobstreet](https://sg.jobstreet.com/career-advice/article/does-your-resume-need-a-photo), [Robert Half](https://www.roberthalf.com/sg/en/insights/landing-job/resume) |
| United Arab Emirates | B | Photo, nationality, visa status, notice period | [GulfTalent](https://www.gulftalent.com/resources/dubai-jobs-guide/building-your-profile), [Bayut](https://www.bayut.com/mybayut/make-your-cv-standout-dubai) |
| Saudi Arabia | C | Gulf conventions | [LoopCV](https://blog.loopcv.pro/gulf-cv-format/) |
| South Africa | C | References listed; ID number on request | [Expatica](https://www.expatica.com/global/working/finding-a-job/cv-tips-for-different-countries-105713/), [Illinois Tech](https://elevate.iit.edu/resources/how-do-resumes-differ-from-country-to-country/) |
| Brazil | B | No photo; no CPF or RG | [Robert Half Brasil](https://www.roberthalf.com/br/pt/insights/buscar-recolocacao/foto-no-curriculo-colocar-ou-nao), [Vagas](https://www.vagas.com.br/blog/?p=3164) |
| Mexico | C | 1 to 2 pages; photo optional; no ID numbers | general guidance |

General cross-country references: [University of Sheffield](https://sheffield.ac.uk/careers/support/apply/cv/international), [Chemistry World](https://chemistryworld.com/careers/how-to-tailor-your-cv-for-different-countries/2500446.article).

## 4. Updating a profile

Country rules live in `src/core/countries.js`, one object per country. Change the levels (`expected`, `common`, `optional`, `avoid`), the notes in both languages, and add the source here. `npm test` checks that every profile is complete.
