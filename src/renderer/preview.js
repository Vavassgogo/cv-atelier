// Renders the compiled PDF and extracts its text layer (what an ATS parser receives).
import * as pdfjs from '../../node_modules/pdfjs-dist/build/pdf.min.mjs';

pdfjs.GlobalWorkerOptions.workerSrc = new URL('../../node_modules/pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href;

let generation = 0;

/** Draw every page into `container`; resolve with { pages, text }. A newer call cancels an older one. */
/** Scale already-rendered pages; 1 = fit the pane width. */
export function applyZoom(container, zoom) {
  for (const c of container.querySelectorAll('canvas')) c.style.width = `${Math.round(Number(c.dataset.fit) * zoom)}px`;
}

export async function renderPdf(bytes, container, zoom = 1) {
  const mine = ++generation;
  const task = pdfjs.getDocument({ data: bytes, isEvalSupported: false });
  const doc = await task.promise;
  const canvases = [];
  const lines = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const cssWidth = Math.max(320, Math.min(container.clientWidth - 40, 900));
    // Rendered above fit resolution so zooming in stays sharp.
    const viewport = page.getViewport({ scale: (cssWidth / base.width) * dpr * 1.5 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    canvas.dataset.fit = cssWidth;
    canvas.style.width = `${Math.round(cssWidth * zoom)}px`;
    await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
    canvases.push(canvas);
    const content = await page.getTextContent();
    let line = '';
    for (const item of content.items) {
      line += item.str;
      if (item.hasEOL) { lines.push(line); line = ''; }
    }
    if (line) lines.push(line);
    lines.push('');
  }
  const result = { pages: doc.numPages, text: lines.join('\n').replace(/[ \t]+\n/g, '\n').trim() };
  task.destroy();
  if (mine === generation) container.replaceChildren(...canvases);
  return result;
}
