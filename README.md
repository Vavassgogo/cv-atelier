# CV Atelier

A desktop app for Windows and macOS that builds LaTeX CVs through plain forms. You never see or write LaTeX: you fill in fields, pick a template and a country, and get a typeset PDF plus the `.tex` source.

Every template is a single column of real text. The app checks the finished PDF the way an applicant tracking system (ATS) reads it: by extracting the text layer and looking for what is missing, reordered or garbled.

## What it does

- **Form-based editor** with live PDF preview. No code, no LaTeX install: the Tectonic engine is bundled.
- **Templates organised as Student or Work, then by subject.** Under *Student* you pick a degree subject (79 listed, from mechanical engineering to theology); under *Work* a field of work (80 listed). Each offers templates by purpose: internship or placement, first graduate job, experienced professional, manager or senior specialist, career change. 403 templates in all, plus academic and regional formats. Each carries its own section order and writing advice, including the tools and figures that matter in that field. Changing template keeps your content.
- **30 country profiles**. Selecting a country sets paper size, heading language, date format, which personal details appear, and country-specific endings (signature line, declaration, consent clause). Each profile lists the conventions it applies.
- **12 CV languages** for headings and dates: English (UK, US), French, German, Spanish, Italian, Portuguese, Dutch, Swedish, Danish, Norwegian, Polish.
- **Checker**: contact details, structure, writing (action verbs, figures, bullet length, duty phrases), country fit (photo, personal data, length, paper) and machine readability of the built PDF.
- **Job match**: paste an advert and see which of its recurring terms your CV lacks. Runs locally.
- **Cover letter** in the same typeface, laid out to French, German or block convention.
- **Exports**: PDF, self-contained `.tex` (compiles on Overleaf with XeLaTeX), plain text for web forms.
- **Interface in English and French.**

Nothing leaves your computer except the engine's one-time download of fonts and LaTeX packages.

## Install

Download the installer for your system from the Releases page.

- **Windows**: run the `.exe`, or unzip the portable `.zip` and start `CV Atelier.exe`. Unsigned builds show a SmartScreen notice: choose *More info*, then *Run anyway*.
- **macOS**: open the `.dmg` and drag the app to Applications. The app is not notarised by Apple, so the first launch is blocked. Open **System Settings → Privacy & Security**, scroll to the message about CV Atelier and click **Open Anyway**. This is needed once. Alternatively, run `xattr -cr "/Applications/CV Atelier.app"` in Terminal.

The first PDF build needs an internet connection and can take a minute while the engine fetches fonts and packages. Later builds work offline.

## Build from source

Requires Node.js 22 or later.

```bash
npm install
npm run fetch-engine   # downloads Tectonic for this machine
npm start              # run the app
npm test               # unit tests
npm run verify         # compile every layout, country and font; check the PDF text layer (needs poppler-utils)
node scripts/make-thumbs.mjs   # regenerate the template thumbnails after changing a layout
npm run dist:win       # Windows installer (run on Windows)
npm run dist:mac       # macOS dmg for Apple silicon and Intel (run on macOS)
```

`.github/workflows/build.yml` runs the tests on every push. Pushing a tag such as `v1.2.3` (or running the workflow manually) also builds both installers on GitHub's Windows and macOS runners and attaches them to the release for that tag. Add the signing secrets named in the workflow to produce signed, notarised builds.

## How the ATS safety is enforced

The rules are built into the LaTeX generator rather than left to the user:

| Risk | What the generator does |
|---|---|
| Columns and tables scramble reading order | One column; no `tabular`, no `multicol`; dates share a line with their entry |
| Ligature glyphs (fi, ff) break keyword matching | Ligatures off for every font |
| Words hyphenated across lines | Hyphenation disabled, ragged-right text |
| Icons and symbol fonts extract as garbage | No icon fonts; emoji stripped from input |
| Fonts with faulty character maps | Only fonts that pass a character-by-character extraction test are offered (two candidates were rejected for mapping the hyphen to another code point) |
| Contact details in headers or footers are skipped | Contact block is in the page body |
| Images carry no text | A photo is optional and never replaces text |

`npm run verify` compiles 128 documents and fails if any typed text cannot be recovered verbatim from the PDF.

## Limits

- A checklist score means fewer known problems. It does not predict an interview, and no layout guarantees correct parsing by every ATS.
- Country conventions change and vary by employer. The job advert takes precedence. Profiles for some countries rest on general guidance rather than official sources; see `docs/RESEARCH.md`.
- Japan's rirekisho grid form is not produced. The app covers the free-form career history and English résumés.
- Headings are not provided in non-Latin scripts.
- Existing `.tex` files written elsewhere cannot be imported.

## Project layout

```
src/core/       pure logic: LaTeX generator, country profiles, templates, checker, keyword match, cover letter
src/renderer/   interface (plain DOM, no framework), PDF preview, EN/FR text
src/main/       Electron main process: files, dialogs, compilation
scripts/        engine download, compile matrix, end-to-end test
docs/           research notes and sources
```

## Licence

MIT. Third-party components are listed in `THIRD-PARTY-NOTICES.md`.
