// Zostaví stránku (iba keď sa zmenil kód), spustí ju a otvorí prehliadač.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const next = 'node_modules/next/dist/bin/next';
const url = 'http://localhost:3000';

const newest = (target) => {
  const stat = fs.statSync(target);
  if (!stat.isDirectory()) return stat.mtimeMs;
  return Math.max(0, ...fs.readdirSync(target).map((name) => newest(path.join(target, name))));
};
const built = fs.existsSync('.next/BUILD_ID') ? fs.statSync('.next/BUILD_ID').mtimeMs : 0;
if (Math.max(...['src', 'package-lock.json', 'next.config.mjs'].map(newest)) > built) {
  console.log('Pripravujem stranku, chvilu to potrva...');
  const build = spawnSync(process.execPath, [next, 'build'], { stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const server = spawn(process.execPath, [next, 'start', '-p', '3000'], { stdio: 'inherit' });
server.on('exit', (code) => process.exit(code ?? 0));

for (let i = 0; i < 60; i++) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  try {
    if ((await fetch(url)).ok) {
      if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore' });
      console.log(`\nStranka bezi na ${url}\nToto okno nechajte otvorene. Stranku vypnete klavesmi Ctrl+C.`);
      break;
    }
  } catch {}
}
