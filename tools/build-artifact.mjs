// Baut die Artefakt-Version (claude.ai) aus dist/hexkrone.html: mit dem Kopf, den claude.ai früher selbst ergänzt hat (Aussehen bleibt gleich).
// Aufruf: npm run build:artifact  →  dist/hexkrone-artifact.html
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [join(root, 'tools/build-single.mjs')], { stdio: 'inherit' });
let s = readFileSync(join(root, 'dist/hexkrone.html'), 'utf8');
s = s
  .replace(/<!doctype html>\s*<html[^>]*>\s*<head>/i, '')
  .replace(/<meta name="viewport"[^>]*>\s*/, '')
  .replace(/<meta charset="utf-8" \/>\s*/, '')
  .replace('</head>', '')
  .replace('<body>', '')
  .replace('</body>', '')
  .replace('</html>', '')
  .replace(':root {\n  --bg: #0d2238;', ':root {\n  color-scheme: dark;\n  --bg: #0d2238;');
const HEAD = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>KnightyKnight</title>
<meta name="claude:search" content="KnightyKnight: rundenbasiertes Mittelalter-Strategiespiel auf Hexfeldern. Man baut Städte und Armee aus, forscht und erobert gegnerische Städte gegen Computergegner; mit Kampagne, Burgverteidigung, Bosskampf und freiem Spiel. Gemalte Karte mit Figuren auf farbigen Sockeln. Ähnlich: Polytopia, Civilization, Hex-Strategie.">
<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>
`;
s = HEAD + s.replace('<title>KnightyKnight</title>', '') + '\n</body></html>\n';
writeFileSync(join(root, 'dist/hexkrone-artifact.html'), s);
console.log(`dist/hexkrone-artifact.html (${(s.length / 1024).toFixed(0)} KB)`);
