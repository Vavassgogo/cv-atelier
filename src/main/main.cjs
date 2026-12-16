// Electron main process: window, file dialogs, LaTeX compilation. All user data stays on this computer.
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');

let win = null;
let dirty = false;
let pendingOpen = process.argv.find((a) => /\.cvproj$/i.test(a)) || null;
const running = new Map(); // job name -> child process (latest compile wins)

function bundledEngine() {
  const exe = process.platform === 'win32' ? 'tectonic.exe' : 'tectonic';
  const osName = { win32: 'win', darwin: 'mac', linux: 'linux' }[process.platform];
  const candidates = [
    path.join(process.resourcesPath || '', 'bin', exe),
    path.join(__dirname, '..', '..', 'resources', 'bin', `${osName}-${process.arch}`, exe),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function run(cmd, args, cwd, name) {
  return new Promise((resolve) => {
    let log = '';
    let child;
    try { child = spawn(cmd, args, { cwd, windowsHide: true }); } catch (e) { resolve({ code: -1, log: String(e), missing: true }); return; }
    running.set(name, child);
    const onData = (d) => {
      const s = d.toString();
      log += s;
      if (/downloading/i.test(s) && win && !win.isDestroyed()) win.webContents.send('engine:progress', s.trim().split('\n').pop());
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('error', (e) => resolve({ code: -1, log: String(e), missing: e.code === 'ENOENT' }));
    child.on('close', (code, signal) => { if (running.get(name) === child) running.delete(name); resolve({ code, log, killed: !!signal }); });
  });
}

async function compile({ name, tex, photo }) {
  const job = /^[a-z]+$/.test(name || '') ? name : 'cv';
  const dir = path.join(app.getPath('temp'), 'cv-atelier', job);
  fs.mkdirSync(dir, { recursive: true });
  running.get(job)?.kill();
  for (const f of ['photo.jpg', 'photo.png', `${job}.pdf`]) fs.rmSync(path.join(dir, f), { force: true });
  fs.writeFileSync(path.join(dir, `${job}.tex`), tex, 'utf8');
  const m = /^data:image\/(jpeg|png);base64,(.+)$/s.exec(photo || '');
  if (m) fs.writeFileSync(path.join(dir, m[1] === 'png' ? 'photo.png' : 'photo.jpg'), Buffer.from(m[2], 'base64'));

  const engine = bundledEngine();
  let r = await run(engine || 'tectonic', ['--chatter', 'minimal', `${job}.tex`], dir, job);
  if (r.missing && !engine) {
    // No Tectonic anywhere: fall back to a LaTeX distribution if the user has one.
    r = await run('xelatex', ['-interaction=nonstopmode', '-halt-on-error', `${job}.tex`], dir, job);
    if (r.missing) return { ok: false, reason: 'no-engine', log: '' };
  }
  if (r.killed) return { ok: false, reason: 'superseded', log: '' };
  const pdfPath = path.join(dir, `${job}.pdf`);
  if (r.code !== 0 || !fs.existsSync(pdfPath)) {
    const offline = /failed to (download|fetch)|could not resolve|network|timed out|dns|connection/i.test(r.log);
    return { ok: false, reason: offline ? 'offline' : 'latex', log: r.log.split('\n').filter((l) => !/^note: downloading/.test(l)).slice(-25).join('\n') };
  }
  return { ok: true, pdf: fs.readFileSync(pdfPath) };
}

const safeName = (s) => String(s || 'CV').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 80) || 'CV';

async function saveDialog(title, defaultName, filters) {
  const r = await dialog.showSaveDialog(win, { title, defaultPath: path.join(app.getPath('documents'), safeName(defaultName)), filters });
  return r.canceled ? null : r.filePath;
}

function registerIpc() {
  ipcMain.handle('compile', (_e, job) => compile(job));
  ipcMain.handle('app:info', () => ({ version: app.getVersion(), platform: process.platform, engine: bundledEngine() ? 'bundled' : 'system' }));
  ipcMain.on('dirty', (_e, v) => { dirty = !!v; });
  ipcMain.handle('project:save', async (_e, { json, filePath, name }) => {
    const target = filePath || (await saveDialog('Save CV project', `${name}.cvproj`, [{ name: 'CV Atelier project', extensions: ['cvproj'] }]));
    if (!target) return null;
    fs.writeFileSync(target, json, 'utf8');
    return target;
  });
  ipcMain.handle('project:open', async (_e, given) => {
    let file = given;
    if (!file) {
      const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'CV Atelier project', extensions: ['cvproj', 'json'] }] });
      if (r.canceled) return null;
      [file] = r.filePaths;
    }
    return { filePath: file, json: fs.readFileSync(file, 'utf8') };
  });
  ipcMain.handle('export:file', async (_e, { name, ext, data, photo }) => {
    const labels = { pdf: 'PDF', tex: 'LaTeX source', txt: 'Plain text' };
    if (!labels[ext]) return null;
    const target = await saveDialog(`Export ${labels[ext]}`, `${name}.${ext}`, [{ name: labels[ext], extensions: [ext] }]);
    if (!target) return null;
    fs.writeFileSync(target, typeof data === 'string' ? data : Buffer.from(data));
    const m = /^data:image\/(jpeg|png);base64,(.+)$/s.exec(photo || '');
    if (ext === 'tex' && m) fs.writeFileSync(path.join(path.dirname(target), m[1] === 'png' ? 'photo.png' : 'photo.jpg'), Buffer.from(m[2], 'base64'));
    return target;
  });
  ipcMain.handle('photo:pick', async () => {
    const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Photo', extensions: ['jpg', 'jpeg', 'png'] }] });
    if (r.canceled) return null;
    const file = r.filePaths[0];
    if (fs.statSync(file).size > 15 * 1024 * 1024) return { error: 'too-large' };
    const mime = /\.png$/i.test(file) ? 'image/png' : 'image/jpeg';
    return { dataUrl: `data:${mime};base64,${fs.readFileSync(file).toString('base64')}` };
  });
  ipcMain.handle('show:file', (_e, p) => { if (typeof p === 'string' && fs.existsSync(p)) shell.showItemInFolder(p); });
  ipcMain.handle('open:external', (_e, url) => { if (/^https:\/\//.test(String(url))) shell.openExternal(url); });
}

function buildMenu() {
  const send = (cmd) => () => win?.webContents.send('menu', cmd);
  const isMac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { label: 'File', submenu: [
      { label: 'New', accelerator: 'CmdOrCtrl+N', click: send('new') },
      { label: 'Open…', accelerator: 'CmdOrCtrl+O', click: send('open') },
      { type: 'separator' },
      { label: 'Save', accelerator: 'CmdOrCtrl+S', click: send('save') },
      { label: 'Save As…', accelerator: 'CmdOrCtrl+Shift+S', click: send('saveAs') },
      { type: 'separator' },
      { label: 'Export PDF…', accelerator: 'CmdOrCtrl+E', click: send('exportPdf') },
      { label: 'Export LaTeX source…', click: send('exportTex') },
      { type: 'separator' },
      isMac ? { role: 'close' } : { role: 'quit' },
    ] },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }, ...(app.isPackaged ? [] : [{ role: 'toggleDevTools' }, { role: 'reload' }])] },
    { role: 'windowMenu' },
  ]));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1040, minHeight: 640, backgroundColor: '#f4f1ea', title: 'CV Atelier', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true },
  });
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.webContents.on('did-finish-load', () => { if (pendingOpen) { win.webContents.send('open-file', pendingOpen); pendingOpen = null; } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.on('close', (e) => {
    if (!dirty) return;
    const choice = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Cancel', 'Close without saving'], defaultId: 0, cancelId: 0,
      message: 'This CV has unsaved changes.', detail: 'Your latest draft is kept and offered again next time you open the app, but it has not been saved to a file.' });
    if (choice === 0) e.preventDefault();
  });
  win.on('closed', () => { win = null; });
}

app.on('open-file', (e, file) => { e.preventDefault(); if (win) win.webContents.send('open-file', file); else pendingOpen = file; });
app.whenReady().then(() => { registerIpc(); buildMenu(); createWindow(); app.on('activate', () => { if (!win) createWindow(); }); });
app.on('window-all-closed', () => { for (const c of running.values()) c.kill(); if (process.platform !== 'darwin') app.quit(); });
