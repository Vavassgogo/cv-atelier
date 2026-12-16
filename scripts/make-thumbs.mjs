// Renders one real CV thumbnail per layout x typeface into src/renderer/assets/thumbs/.
// Run after changing the LaTeX layouts. Requires the fetched Tectonic engine and poppler-utils (pdftoppm).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sampleCv } from '../src/core/model.js';
import { buildCv } from '../src/core/latex.js';
import { STYLES, FONTS } from '../src/core/templates.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const osName = { win32: 'win', darwin: 'mac', linux: 'linux' }[process.platform];
const engine = path.join(root, 'resources', 'bin', `${osName}-${process.arch}`, process.platform === 'win32' ? 'tectonic.exe' : 'tectonic');
const out = path.join(root, 'src', 'renderer', 'assets', 'thumbs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-thumbs-'));
fs.mkdirSync(out, { recursive: true });
for (const style of Object.keys(STYLES)) for (const font of Object.keys(FONTS)) {
  const cv = sampleCv();
  Object.assign(cv.meta, { style, font });
  fs.writeFileSync(path.join(tmp, 'cv.tex'), buildCv(cv).tex);
  execFileSync(engine, ['--chatter', 'minimal', 'cv.tex'], { cwd: tmp, stdio: 'pipe' });
  execFileSync('pdftoppm', ['-png', '-singlefile', '-scale-to-x', '300', '-scale-to-y', '-1', path.join(tmp, 'cv.pdf'), path.join(out, `${style}-${font}`)]);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`thumbnails written to ${out}`);
