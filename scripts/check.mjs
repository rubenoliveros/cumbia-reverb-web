// scripts/check.mjs
// Auditoría determinista del proyecto (sin dependencias externas):
//   1. Paleta CSS: bloquea hex y rgb/rgba sueltos fuera de PALETA.md §3 y §5.
//   2. Assets: valida que rutas /images/, /audio/, /docs/ y /favicon* en src/data/ existan en public/.
//   3. Preview ↔ Headers: valida coherencia entre siteConfig.preview.enabled y X-Robots-Tag en public/_headers.
//   4. Schema.org: valida que el JSON-LD en index.html sea JSON válido.
//   5. Archivos de lanzamiento y SEO: robots.txt, sitemap.xml, 404.html, iconos y meta tags.
//   6. Secretos y HTTP inseguro: escanea src/ y public/ contra claves o enlaces http://.
//   7. Build: ejecuta `vite build` (omitir con `--fast` para hooks ultrarrápidos).

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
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
      } else if (/\.(mp4|webm)$/i.test(assetRel) && statSync(diskPath).size > 600 * 1024) {
        errors.push(`${relPath} — Video afiche "${assetRel}" supera 600 KB. Comprímelo a ≤ 500 KB (H.264, sin audio, max 480px, 24fps) con uv + imageio-ffmpeg.`);
      }
    }
  }

  const tourImgDir = join(ROOT, 'public', 'images', 'tour');
  if (existsSync(tourImgDir)) {
    for (const entry of readdirSync(tourImgDir)) {
      if (/\.gif$/i.test(entry)) {
        errors.push(`public/images/tour/${entry} — Usa MP4 H.264 comprimido ≤ 500 KB + fallback WebP en lugar de GIF.`);
      }
    }
  }
}

// 3. Coherencia siteConfig.js ↔ public/_headers y protección de /press/
async function checkPreviewAndHeaders() {
  const { preview } = await import('../src/data/siteConfig.js');
  const headersPath = join(ROOT, 'public', '_headers');
  const headers = readFileSync(headersPath, 'utf8');

  const sections = new Map();
  let currentRoute = null;
  for (const rawLine of headers.split('\n')) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!/^\s/.test(rawLine)) {
      currentRoute = trimmed;
      if (!sections.has(currentRoute)) sections.set(currentRoute, []);
    } else if (currentRoute) {
      sections.get(currentRoute).push(trimmed);
    }
  }

  const globalLines = sections.get('/*') ?? [];
  const hasCsp = globalLines.some(l => /^Content-Security-Policy:/i.test(l));
  const hasNoIndex = globalLines.some(l => /^X-Robots-Tag:\s*.*noindex/i.test(l));

  if (!hasCsp) {
    errors.push('public/_headers (/*) — Falta la directiva Content-Security-Policy.');
  }
  if (preview.enabled && !hasNoIndex) {
    errors.push('Coherencia preview: siteConfig.preview.enabled es true pero falta "X-Robots-Tag: noindex" en /* de public/_headers.');
  }
  if (!preview.enabled && hasNoIndex) {
    errors.push('Coherencia lanzamiento: siteConfig.preview.enabled es false pero "X-Robots-Tag: noindex" sigue activo en /* de public/_headers.');
  }

  const pressLines = sections.get('/press/*') ?? [];
  const hasPressNoIndex = pressLines.some(l => /^X-Robots-Tag:\s*.*noindex/i.test(l));
  if (!hasPressNoIndex) {
    errors.push('public/_headers (/press/*) — Falta "X-Robots-Tag: noindex, nofollow, noarchive".');
  }

  const robotsPath = join(ROOT, 'public', 'robots.txt');
  if (existsSync(robotsPath)) {
    const robots = readFileSync(robotsPath, 'utf8');
    if (!/^Disallow:\s*\/press\/?\s*$/im.test(robots)) {
      errors.push('public/robots.txt — Falta "Disallow: /press/".');
    }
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

// 5. Archivos de lanzamiento y SEO base
function checkLaunchFilesAndSeo() {
  const requiredPublicFiles = [
    'robots.txt',
    'sitemap.xml',
    '404.html',
    'apple-touch-icon.png',
    '_redirects'
  ];

  for (const file of requiredPublicFiles) {
    if (!existsSync(join(ROOT, 'public', file))) {
      errors.push(`public/${file} — Archivo requerido de lanzamiento no encontrado.`);
    }
  }

  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  if (!/<link\s+[^>]*rel=["']canonical["']/i.test(html)) {
    errors.push('index.html — Falta <link rel="canonical" ...>.');
  }
  if (!/<meta\s+[^>]*name=["']twitter:card["']/i.test(html)) {
    errors.push('index.html — Falta <meta name="twitter:card" ...>.');
  }
  if (/<link\s+[^>]*rel=["']manifest["']/i.test(html)) {
    errors.push('index.html — Prohibido <link rel="manifest"> (este sitio no usa PWA instalable; ver AGENTS.md §2.8).');
  }
  for (const manifestFile of ['site.webmanifest', 'manifest.webmanifest', 'manifest.json']) {
    if (existsSync(join(ROOT, 'public', manifestFile))) {
      errors.push(`public/${manifestFile} — Prohibido archivo de manifiesto PWA (ver AGENTS.md §2.8).`);
    }
  }
}

// 6. Escaneo de secretos accidentales y URLs http:// inseguras
const TEXT_EXTENSIONS = new Set([
  '.js', '.mjs', '.css', '.html', '.json', '.xml', '.txt', '.webmanifest', '.svg'
]);
const TEXT_FILENAMES = new Set(['_headers', '_redirects']);

const SECRET_PATTERNS = [
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Clave privada', regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { name: 'Stripe Secret Key', regex: /\bsk_(?:live|test)_[0-9a-zA-Z]{16,}\b/ },
  { name: 'GitHub Token', regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: 'Slack Token', regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/ },
  { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z\-_]{35}\b/ }
];

const ALLOWED_HTTP_PREFIXES = [
  'http://www.w3.org/',
  'http://www.sitemaps.org/',
  'http://localhost',
  'http://127.0.0.1'
];

function collectTextFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTextFiles(fullPath));
    } else if (TEXT_FILENAMES.has(entry.name) || TEXT_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

function checkSecretsAndInsecureHttp() {
  const rootsToScan = [join(ROOT, 'src'), join(ROOT, 'public'), join(ROOT, 'worker')];
  const files = rootsToScan.flatMap(dir => (existsSync(dir) ? collectTextFiles(dir) : []));

  for (const filePath of files) {
    const relPath = relative(ROOT, filePath).replace(/\\/g, '/');
    const content = readFileSync(filePath, 'utf8');

    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(content)) {
        errors.push(`${relPath} — Posible secreto expuesto (${pattern.name}).`);
      }
    }

    for (const m of content.matchAll(/\bhttp:\/\/[^\s"'<>)]+/gi)) {
      const url = m[0];
      const allowed = ALLOWED_HTTP_PREFIXES.some(prefix => url.toLowerCase().startsWith(prefix));
      if (!allowed) {
        errors.push(`${relPath} — URL HTTP insegura detectada: "${url}" (usa https://).`);
      }
    }

    if (/serviceWorker\.register\s*\(/i.test(content)) {
      errors.push(`${relPath} — Prohibido registrar Service Worker (este sitio no usa PWA instalable; ver AGENTS.md §2.8).`);
    }
  }
}

// 7. Build de Vite (omitido en modo --fast)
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
checkLaunchFilesAndSeo();
checkSecretsAndInsecureHttp();
checkBuild();

if (errors.length > 0) {
  console.error('❌ Auditoría fallida:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(FAST
  ? '✅ check:fast OK (paleta, assets, preview/headers, JSON-LD, SEO y secretos).'
  : '✅ check OK (paleta, assets, preview/headers, JSON-LD, SEO, secretos y vite build).');
