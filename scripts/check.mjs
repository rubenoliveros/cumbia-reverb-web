// scripts/check.mjs
// Auditoría determinista del proyecto (sin dependencias externas):
//   1. Paleta CSS: bloquea hex y rgb/rgba sueltos fuera de PALETA.md §3 y §5.
//   2. Assets: valida que rutas /images/, /audio/, /docs/ y /favicon* en src/data/ existan en public/.
//      También exige que no haya .gif en public/images/tour/ y que videos afiche sean <= 600 KB.
//   3. Preview ↔ Headers: valida coherencia entre siteConfig.ts (preview.enabled) y X-Robots-Tag en public/_headers.
//   4. Archivos de lanzamiento y anti-PWA: robots.txt, 404.html, iconos, _redirects y ausencia de manifest/SW.
//   5. Secretos y HTTP inseguro: escanea src/, public/ y worker/ contra claves o enlaces http://.
//   6. Build Astro SSG + verificación SEO del HTML pre-renderizado y sitemap-index.xml (omitir con --fast).

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const FAST = process.argv.includes('--fast');
const errors = [];

const ALLOWED_HEX = new Set([
  '#000', '#000000', '#fff', '#ffffff',
  '#1db954', '#1ed760',            // Spotify
  '#ff0000', '#cc0000',            // YouTube
  '#25d366', '#2ee271', '#0b1e10', // WhatsApp
  '#f09433', '#dc2743', '#bc1888', // Instagram
  '#25f4ee', '#fe2c55'             // TikTok
]);

const ALLOWED_RGB_PREFIXES = new Set([
  '0,0,0',
  '255,255,255',
  '29,185,84',
  '255,0,0',
  '37,211,102',
  '220,39,67'
]);

const SSG_ROUTES = [
  '/',
  '/banda/',
  '/discos/',
  '/discos/sancocho-pa-ratas/',
  '/en-vivo/',
  '/contacto/',
  '/privacidad/'
];

function stripCssCommentsPreserveLines(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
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

// 2. Auditoría de assets en src/data/*.{ts,js}
function checkDataAssets() {
  const dataDir = join(ROOT, 'src', 'data');
  const files = readdirSync(dataDir).filter((f) => /\.(ts|js)$/.test(f));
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

// 3. Coherencia siteConfig.ts ↔ public/_headers y protección de /press/
async function checkPreviewAndHeaders() {
  const siteConfigPath = join(ROOT, 'src', 'data', 'siteConfig.ts');
  const siteConfigSrc = readFileSync(siteConfigPath, 'utf8');
  const previewBlock = siteConfigSrc.match(/export\s+const\s+preview\s*=\s*\{[\s\S]*?\};/);
  const previewEnabled = Boolean(previewBlock && /enabled\s*:\s*true/.test(previewBlock[0]));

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
  const hasCsp = globalLines.some((l) => /^Content-Security-Policy:/i.test(l));
  const hasNoIndex = globalLines.some((l) => /^X-Robots-Tag:\s*.*noindex/i.test(l));

  if (!hasCsp) {
    errors.push('public/_headers (/*) — Falta la directiva Content-Security-Policy.');
  }
  if (previewEnabled && !hasNoIndex) {
    errors.push('Coherencia preview: siteConfig.preview.enabled es true pero falta "X-Robots-Tag: noindex" en /* de public/_headers.');
  }
  if (!previewEnabled && hasNoIndex) {
    errors.push('Coherencia lanzamiento: siteConfig.preview.enabled es false pero "X-Robots-Tag: noindex" sigue activo en /* de public/_headers.');
  }

  const pressLines = sections.get('/press/*') ?? [];
  const hasPressNoIndex = pressLines.some((l) => /^X-Robots-Tag:\s*.*noindex/i.test(l));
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

// 4. Archivos base y regla sin PWA instalable
function checkLaunchFilesAndNoPwa() {
  const requiredPublicFiles = ['robots.txt', '404.html', 'apple-touch-icon.png', 'favicon.svg', '_redirects'];

  for (const file of requiredPublicFiles) {
    if (!existsSync(join(ROOT, 'public', file))) {
      errors.push(`public/${file} — Archivo requerido de lanzamiento no encontrado.`);
    }
  }

  for (const manifestFile of ['site.webmanifest', 'manifest.webmanifest', 'manifest.json']) {
    if (existsSync(join(ROOT, 'public', manifestFile))) {
      errors.push(`public/${manifestFile} — Prohibido archivo de manifiesto PWA (ver AGENTS.md §2.8).`);
    }
  }

  const layoutPath = join(ROOT, 'src', 'layouts', 'BaseLayout.astro');
  if (existsSync(layoutPath)) {
    const layout = readFileSync(layoutPath, 'utf8');
    if (/<link\s+[^>]*rel=["']manifest["']/i.test(layout)) {
      errors.push('src/layouts/BaseLayout.astro — Prohibido <link rel="manifest"> (ver AGENTS.md §2.8).');
    }
    if (!/<meta\s+[^>]*name=["']twitter:card["']/i.test(layout)) {
      errors.push('src/layouts/BaseLayout.astro — Falta <meta name="twitter:card" ...>.');
    }
    if (!/<link\s+[^>]*rel=["']canonical["']/i.test(layout)) {
      errors.push('src/layouts/BaseLayout.astro — Falta <link rel="canonical" ...>.');
    }
  } else {
    errors.push('src/layouts/BaseLayout.astro — No encontrado.');
  }
}

// 5. Escaneo de secretos accidentales, URLs http:// inseguras y Service Workers
const TEXT_EXTENSIONS = new Set([
  '.js', '.mjs', '.ts', '.astro', '.css', '.html', '.json', '.xml', '.txt', '.webmanifest', '.svg'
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
  const files = rootsToScan.flatMap((dir) => (existsSync(dir) ? collectTextFiles(dir) : []));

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
      const allowed = ALLOWED_HTTP_PREFIXES.some((prefix) => url.toLowerCase().startsWith(prefix));
      if (!allowed) {
        errors.push(`${relPath} — URL HTTP insegura detectada: "${url}" (usa https://).`);
      }
    }

    if (/serviceWorker\.register\s*\(/i.test(content)) {
      errors.push(`${relPath} — Prohibido registrar Service Worker (este sitio no usa PWA instalable; ver AGENTS.md §2.8).`);
    }
  }
}

// 6. Build Astro SSG + verificación SEO del HTML pre-renderizado
function checkBuildAndSsgOutput() {
  if (FAST) return;
  const astroBin = join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs');
  try {
    execFileSync(process.execPath, [astroBin, 'build'], {
      cwd: ROOT,
      stdio: 'pipe',
      encoding: 'utf8',
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' }
    });
  } catch (err) {
    const out = [err.stdout, err.stderr].filter(Boolean).join('\n').trim();
    errors.push(`astro build falló:\n${out || err.message}`);
    return;
  }

  for (const route of SSG_ROUTES) {
    const htmlFile = route === '/'
      ? join(ROOT, 'dist', 'index.html')
      : join(ROOT, 'dist', route.replace(/^\/|\/$/g, ''), 'index.html');

    if (!existsSync(htmlFile)) {
      errors.push(`SSG — Falta HTML pre-renderizado para "${route}" (${relative(ROOT, htmlFile)}).`);
      continue;
    }

    const html = readFileSync(htmlFile, 'utf8');
    if (/<div\s+id=["']app["']\s*>\s*<\/div>/i.test(html)) {
      errors.push(`SSG (${route}) — Se encontró <div id="app"></div> vacío.`);
    }
    if (!/<h1[\s>]/i.test(html)) {
      errors.push(`SSG (${route}) — Falta encabezado <h1> pre-renderizado.`);
    }
    if (!/<link\s+[^>]*rel=["']canonical["']/i.test(html)) {
      errors.push(`SSG (${route}) — Falta <link rel="canonical">.`);
    }
    if (/<link\s+[^>]*rel=["']manifest["']/i.test(html)) {
      errors.push(`SSG (${route}) — Se coló <link rel="manifest"> en el build.`);
    }
    const inlineScripts = [...html.matchAll(/<script(?![^>]*src=)(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi)];
    if (inlineScripts.length > 0) {
      errors.push(`SSG (${route}) — ${inlineScripts.length} <script> inline detectado(s) (incompatibles con CSP script-src 'self'; mantén assetsInlineLimit: 0).`);
    }

    for (const m of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      try {
        JSON.parse(m[1]);
      } catch (err) {
        errors.push(`SSG (${route}) — JSON-LD inválido: ${err.message}`);
      }
    }
  }

  const homeHtml = readFileSync(join(ROOT, 'dist', 'index.html'), 'utf8');
  if (!/<script\s+type="application\/ld\+json">/i.test(homeHtml)) {
    errors.push('SSG (/) — Falta bloque <script type="application/ld+json"> MusicGroup.');
  }

  const sitemapIndexPath = join(ROOT, 'dist', 'sitemap-index.xml');
  const sitemap0Path = join(ROOT, 'dist', 'sitemap-0.xml');
  if (!existsSync(sitemapIndexPath) || !existsSync(sitemap0Path)) {
    errors.push('SSG — Falta dist/sitemap-index.xml o dist/sitemap-0.xml.');
  } else {
    const sitemap0 = readFileSync(sitemap0Path, 'utf8');
    if (/\/press\//i.test(sitemap0)) {
      errors.push('SSG (sitemap-0.xml) — Prohibido incluir /press/ en el sitemap.');
    }
  }
}

checkPalette();
checkDataAssets();
await checkPreviewAndHeaders();
checkLaunchFilesAndNoPwa();
checkSecretsAndInsecureHttp();
checkBuildAndSsgOutput();

if (errors.length > 0) {
  console.error('❌ Auditoría fallida:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  FAST
    ? '✅ check:fast OK (paleta, assets, preview/headers, no-PWA y secretos).'
    : '✅ check OK (paleta, assets, preview/headers, no-PWA, secretos, astro build, HTML SSG y sitemap).'
);
