// scripts/check.mjs
// Auditoría determinista del proyecto (sin dependencias externas):
//   1. Paleta CSS: bloquea hex y rgb/rgba sueltos fuera de PALETA.md §3 y §5.
//   2. Assets: valida que rutas /images/, /audio/, /docs/ y /favicon* en src/data/ existan en public/.
//   3. Preview ↔ Headers: valida coherencia entre siteConfig.preview.enabled y X-Robots-Tag en public/_headers.
//   4. Schema.org: valida que el JSON-LD en index.html sea JSON válido.
//   5. Build: ejecuta `vite build` (omitir con `--fast` para hooks ultrarrápidos).

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const FAST = process.argv.includes('--fast');
const errors = [];

const ALLOWED_HEX = new Set([
  // Neutros de soporte (iframes, texto sobre marcas, sombras)
  '#000', '#000000', '#fff', '#ffffff',
  // Marcas de terceros (PALETA.md §3)
  '#1db954', '#1ed760',           // Spotify
  '#ff0000', '#cc0000',           // YouTube
  '#25d366', '#2ee271', '#0b1e10', // WhatsApp
  '#f09433', '#dc2743', '#bc1888', // Instagram
  '#25f4ee', '#fe2c55'            // TikTok
]);

const ALLOWED_RGB_PREFIXES = new Set([
  '0,0,0',        // Sombras negras / fondos
  '255,255,255',  // Borde sutil sobre marca TikTok
  '29,185,84',    // Spotify glow
  '255,0,0',      // YouTube glow
  '37,211,102',   // WhatsApp glow
  '220,39,67'     // Instagram glow
]);

function stripCssCommentsPreserveLines(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, ' '));
}

// 1. Auditoría de paleta CSS
function checkPalette() {
  const cssFiles = ['src/css/main.css', 'src/css/components.css'];
  for (const relPath of cssFiles) {
    const absPath = join(ROOT, relPath);
    const lines = stripCssCommentsPreserveLines(readFileSync(absPath, 'utf8')).split('\n');

    lines.forEach((line, idx) => {
      const lineNo = idx + 1;

      for (const m of line.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
        const hex = `#${m[1].toLowerCase()}`;
        if (!ALLOWED_HEX.has(hex)) {
          errors.push(`${relPath}:${lineNo} — Color hex suelto "${hex}" (usa tokens de src/css/variables.css; ver PALETA.md).`);
        }
      }

      for (const m of line.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g)) {
        const key = `${m[1]},${m[2]},${m[3]}`;
        if (!ALLOWED_RGB_PREFIXES.has(key)) {
          errors.push(`${relPath}:${lineNo} — rgb/rgba hardcoded "rgb(${m[1]}, ${m[2]}, ${m[3]})" (usa rgba(var(--rgb-*), α); ver PALETA.md).`);
        }
      }
    });
  }
}

// 2. Auditoría de assets en src/data/*.js
function checkDataAssets() {
  const dataDir = join(ROOT, 'src', 'data');
  const files = readdirSync(dataDir).filter(f => f.endsWith('.js'));
  const assetRegex = /["'`](\/(?:images|audio|docs)\/[^"'`]+|\/favicon\.[^"'`]+)["'`]/g;

  for (const file of files) {
    const relPath = `src/data/${file}`;
    const content = readFileSync(join(dataDir, file), 'utf8');
    for (const m of content.matchAll(assetRegex)) {
      const assetRel = m[1].split('?')[0];
      const diskPath = join(ROOT, 'public', assetRel.replace(/^\//, ''));
      if (!existsSync(diskPath)) {
        errors.push(`${relPath} — Asset inexistente en public/: "${assetRel}".`);
      }
    }
  }
}

// 3. Coherencia siteConfig.js ↔ public/_headers
async function checkPreviewAndHeaders() {
  const { preview } = await import('../src/data/siteConfig.js');
  const headersPath = join(ROOT, 'public', '_headers');
  const headers = readFileSync(headersPath, 'utf8');
  const activeLines = headers
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#'));

  const hasCsp = activeLines.some(l => /^Content-Security-Policy:/i.test(l));
  const hasNoIndex = activeLines.some(l => /^X-Robots-Tag:\s*.*noindex/i.test(l));

  if (!hasCsp) {
    errors.push('public/_headers — Falta la directiva Content-Security-Policy.');
  }
  if (preview.enabled && !hasNoIndex) {
    errors.push('Coherencia preview: siteConfig.preview.enabled es true pero falta "X-Robots-Tag: noindex" en public/_headers.');
  }
  if (!preview.enabled && hasNoIndex) {
    errors.push('Coherencia lanzamiento: siteConfig.preview.enabled es false pero "X-Robots-Tag: noindex" sigue activo en public/_headers.');
  }
}

// 4. Validez de JSON-LD en index.html
function checkJsonLd() {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const match = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!match) {
    errors.push('index.html — No se encontró el bloque <script type="application/ld+json">.');
    return;
  }
  try {
    JSON.parse(match[1]);
  } catch (err) {
    errors.push(`index.html — JSON-LD inválido: ${err.message}`);
  }
}

// 5. Build de Vite (omitido en modo --fast)
function checkBuild() {
  if (FAST) return;
  const viteBin = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  try {
    execFileSync(process.execPath, [viteBin, 'build'], {
      cwd: ROOT,
      stdio: 'pipe',
      encoding: 'utf8'
    });
  } catch (err) {
    const out = [err.stdout, err.stderr].filter(Boolean).join('\n').trim();
    errors.push(`vite build falló:\n${out || err.message}`);
  }
}

checkPalette();
checkDataAssets();
await checkPreviewAndHeaders();
checkJsonLd();
checkBuild();

if (errors.length > 0) {
  console.error('❌ Auditoría fallida:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(FAST
  ? '✅ check:fast OK (paleta, assets, preview/headers y JSON-LD).'
  : '✅ check OK (paleta, assets, preview/headers, JSON-LD y vite build).');
