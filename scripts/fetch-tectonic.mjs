// Downloads the Tectonic LaTeX engine (MIT licence) into resources/bin/<os>-<arch>/.
// Usage: node scripts/fetch-tectonic.mjs [platform] [arch]   (defaults to this machine)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '0.15.0';
const platform = process.argv[2] || process.platform;
const arch = process.argv[3] || process.arch;
const TARGETS = {
  'win32-x64': ['x86_64-pc-windows-msvc.zip', 'win-x64'],
  'darwin-arm64': ['aarch64-apple-darwin.tar.gz', 'mac-arm64'],
  'darwin-x64': ['x86_64-apple-darwin.tar.gz', 'mac-x64'],
  'linux-x64': ['x86_64-unknown-linux-musl.tar.gz', 'linux-x64'],
  'linux-arm64': ['aarch64-unknown-linux-musl.tar.gz', 'linux-arm64'],
};
const t = TARGETS[`${platform}-${arch}`];
if (!t) { console.error(`No Tectonic build for ${platform}-${arch}`); process.exit(1); }
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'resources', 'bin', t[1]);
const exe = path.join(outDir, platform === 'win32' ? 'tectonic.exe' : 'tectonic');
if (fs.existsSync(exe)) { console.log(`Tectonic already present: ${exe}`); process.exit(0); }
fs.mkdirSync(outDir, { recursive: true });
const file = `tectonic-${VERSION}-${t[0]}`;
const url = `https://github.com/tectonic-typesetting/tectonic/releases/download/tectonic%40${VERSION}/${file}`;
const archive = path.join(outDir, file);
console.log(`Downloading ${url}`);
execFileSync('curl', ['-fsSL', '--retry', '3', '-o', archive, url], { stdio: 'inherit' });
const run = (cmd, args) => { try { execFileSync(cmd, args, { stdio: 'ignore' }); return true; } catch { return false; } };
const ok = file.endsWith('.zip')
  ? run('unzip', ['-o', archive, '-d', outDir]) || run('tar', ['-xf', archive, '-C', outDir]) ||
    run('powershell', ['-NoProfile', '-Command', `Expand-Archive -Force '${archive}' '${outDir}'`])
  : run('tar', ['-xzf', archive, '-C', outDir]);
fs.rmSync(archive, { force: true });
if (!ok || !fs.existsSync(exe)) { console.error('Could not extract Tectonic'); process.exit(1); }
if (platform !== 'win32') fs.chmodSync(exe, 0o755);
console.log(`Tectonic ${VERSION} ready: ${exe}`);
