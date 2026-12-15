// Builds the Windows app: exports the Expo app for web, then wraps it with Electron.
// Run from the desktop folder:  npm install  then  npm run build:win
import { execSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });

rmSync('web', { recursive: true, force: true });
run('npx expo export --platform web --output-dir desktop/web', '..');
// Electron loads files from disk, so paths must be relative.
const html = readFileSync('web/index.html', 'utf8').replaceAll('"/_expo', '"./_expo').replaceAll('"/favicon', '"./favicon');
writeFileSync('web/index.html', html);
rmSync('web/metadata.json', { force: true });

if (!process.argv.includes('--web-only')) {
  run('npx electron-packager . "Curiosity Capsule" --platform=win32 --arch=x64 --out=dist --overwrite --ignore="^/dist" --ignore="^/build.mjs"', '.');
  console.log('\nDone: desktop/dist/Curiosity Capsule-win32-x64/Curiosity Capsule.exe');
}
