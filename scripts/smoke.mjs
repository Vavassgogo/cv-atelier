// End-to-end smoke test: launches the real app, loads the example, builds the PDF, visits every step.
// Usage: xvfb-run -a node scripts/smoke.mjs [outDir]   (Linux CI)  |  node scripts/smoke.mjs  (desktop)
import { _electron as electron } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] || 'smoke-out';
fs.mkdirSync(out, { recursive: true });
// Set APP_EXE to test a packaged build instead of the source tree.
const flags = ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'];
const app = await electron.launch(process.env.APP_EXE ? { executablePath: process.env.APP_EXE, args: flags } : { args: ['.', ...flags] });
const page = await app.firstWindow();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForSelector('.dialog');
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(out, '00-welcome.png') });
await page.getByRole('button', { name: /example|exemple/i }).click();
await page.waitForFunction(() => ['ready', 'fail'].includes(window.__cvAtelier.state.status), null, { timeout: 240000 });
const steps = ['template', 'country', 'details', 'content', 'design', 'check', 'match', 'letter'];
for (const [i, s] of steps.entries()) {
  await page.evaluate((step) => window.__cvAtelier.goStep(step), s);
  if (s === 'template') {
    await page.getByRole('tab', { name: 'Work', exact: true }).click();
    await page.locator('.fieldlist input').fill('aero');
    await page.getByRole('button', { name: 'Aerospace engineering' }).click();
    await page.waitForSelector('.goal-list .tpl');
    if (!(await page.evaluate(() => window.__cvAtelier.state.cv.meta.template)).startsWith('work:aero:')) throw new Error('template picker did not apply the field');
    await page.waitForFunction(() => ['ready', 'fail'].includes(window.__cvAtelier.state.status), null, { timeout: 240000 });
  }
  if (s === 'match') await page.locator('textarea').first().fill('Graduate Design Engineer. SolidWorks and ANSYS for finite element analysis. Finite element analysis, GD&T and composite materials. Composite materials and Python. SolidWorks, Python.');
  if (s === 'letter') { await page.locator('textarea').nth(1).fill('I am applying for the Graduate Design Engineer role.\n\nDuring my internship I cut bracket mass by 18%.\n\nI am available from July 2027.'); }
  await page.waitForTimeout(400);
  if (s === 'letter' || s === 'check') await page.waitForFunction(() => ['ready', 'fail'].includes(window.__cvAtelier.state.status), null, { timeout: 240000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}-${s}.png`) });
}
const result = await page.evaluate(() => { const s = window.__cvAtelier.state; return { score: s.result.score, counts: s.result.counts, pages: s.compiled.cv?.pages, text: (s.compiled.cv?.text || '').slice(0, 300), keys: s.result.findings.filter((f) => f.level !== 'ok').map((f) => f.key) }; });
console.log(JSON.stringify(result, null, 1));
console.log('console errors:', errors.length ? errors : 'none');
await page.evaluate(() => window.api.setDirty(false));
await app.close();
process.exit(errors.length ? 1 : 0);
