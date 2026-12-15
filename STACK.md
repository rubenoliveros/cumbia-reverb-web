# STACK.md — Inventario Técnico de `cumbiareverb.com` (`CR_Site`)

Documento de referencia con las tecnologías, servicios, controles de seguridad y pendientes técnicos del sitio oficial de **Cumbia Reverb** ([cumbiareverb.com](https://cumbiareverb.com)).

---

## 1. Inventario del Stack

| Capa | Tecnología | Detalle / Archivos clave |
| :--- | :--- | :--- |
| **Frontend** | Vanilla JavaScript (ES Modules) + HTML5 + Vanilla CSS modular | Sin React, Tailwind ni frameworks externos en navegador (`src/main.js`, `src/router.js`, `src/routes.js`, `src/css/`, `src/components/`, `src/pages/`, `src/data/`). Kit de prensa estático en `public/press/index.html`. |
| **Tipografía** | Google Fonts (`Syne` y `Plus Jakarta Sans`) | Cargadas desde `fonts.googleapis.com` / `fonts.gstatic.com` en `index.html` y `public/press/index.html`. |
| **Build & Dev** | **Vite `7.3.8`** (Rollup `4.63.3`, esbuild `0.28.2`, PostCSS `8.5.28`) | `package.json`, `vite.config.js` (`dev` en puerto `3000`, `dist/` sin sourcemaps en producción). |
| **Hosting & Edge CDN** | **Cloudflare Workers Static Assets** | `wrangler.jsonc` (`assets.directory: "./dist"`, `not_found_handling: "404-page"`), `public/_headers`, `public/_redirects`, `public/404.html`. |
| **Backend / API** | **Cloudflare Worker** (`fetch` handler) | `worker/index.js` (`compatibility_date: "2026-12-10"`): endpoints `POST /api/subscribe` y `POST /api/booking` (`run_worker_first: ["/api/*"]`). |
| **Base de Datos** | **Cloudflare D1** (SQLite serverless) | Tablas `subscribers` (`migrations/0001_subscribers.sql`) y `bookings` (`migrations/0002_bookings.sql`), separadas entre producción (`cumbia-reverb-subscribers`) y preview (`cumbia-reverb-subscribers-preview`). |
| **Correo** | **Cloudflare Email Routing** + Worker **`send_email`** (`BOOKING_EMAIL`) | Redirección `booking@cumbiareverb.com`, `prensa@cumbiareverb.com` y `privacidad@cumbiareverb.com` hacia Gmail, más envío directo de notificaciones HTML/MIME desde `worker/index.js`. |
| **Anti-bots & Rate Limit** | **Cloudflare Turnstile** + **Workers Rate Limiting** (`API_RATE_LIMITER`) | Widget explícito (`src/utils/turnstile.js`), validación server-side en `challenges.cloudflare.com/turnstile/v0/siteverify` y límite por IP/ruta en `wrangler.jsonc`. |
| **Analítica & Logs** | **Cloudflare Web Analytics** + **Workers Observability** | Logs JSON y Traces habilitados en `wrangler.jsonc` (`observability.enabled` + `traces.enabled`). |
| **CI/CD & QA** | **GitHub** + **Cloudflare Workers Builds** + **GitHub Actions** + **Dependabot** | Deploy automático de `main` a `cumbiareverb.com` y previews por rama (`*.ruben-oliveros.workers.dev`); auditoría local en `scripts/check.mjs`, CI en `.github/workflows/ci.yml` y alertas semanales en `.github/dependabot.yml`. |

---

## 2. Controles de Seguridad Implementados

- **Transporte y DNS (Cloudflare Zone `cumbiareverb.com`):** SSL `strict`, Always Use HTTPS activo, **Min TLS `1.2`**, **SPF**, **DKIM** y **DMARC `p=reject`**.
- **Cabeceras HTTP (`public/_headers` y `worker/index.js`):**
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Content-Security-Policy` estricta por ruta (`/*` con `object-src 'none'`; `/press/*` con `! Content-Security-Policy` para habilitar visor PDF `object-src 'self' blob:`)
  - `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictiva.
  - `/press` y `/press/*` protegidos con `X-Robots-Tag: noindex, nofollow, noarchive` y `Disallow: /press/` en `public/robots.txt`.
- **Protección del Worker API (`worker/index.js`):**
  - Validación de método (`POST`), `Content-Type: application/json`, `Sec-Fetch-Site` y allowlist de `Origin` / `hostname` (separada entre producción y previews).
  - Rate limiting por IP y endpoint (`API_RATE_LIMITER`: 10 solicitudes cada 60 s).
  - Lectura acotada del body por streaming (`getReader()` con corte inmediato al superar `8 KB` o `16 KB`).
  - Turnstile fail-closed verificando `success`, `action`, `hostname` y `CF-Connecting-IP`.
  - Consultas SQL 100% parametrizadas (`.prepare(...).bind(...)`), sin enumeración de correos en `/api/subscribe`, saneamiento de cabeceras de correo y escape HTML.
- **Privacidad y DOM en Frontend:**
  - Enlace al **Aviso de Privacidad** (`#/privacidad`) tanto en `CommunityPopup.js` como en `BookingModal.js` (Ley 1581 de 2012).
  - Cero inyección HTML con datos de canciones/usuarios (`textContent` en `LyricsModal`).
  - Enlaces externos con `rel="noopener noreferrer"`.

---

## 3. Comandos del Día a Día

> En Windows con PowerShell restringido, usa `npm.cmd` en lugar de `npm`.

- `npm.cmd run dev` — Servidor local de desarrollo en `http://localhost:3000`.
- `npm.cmd run check` — Auditoría determinista (paleta CSS, assets en `public/`, coherencia `_headers`, JSON-LD, SEO base, secretos/HTTP y `vite build`).
- `npm.cmd run build` — Compilación de producción hacia `dist/`.
- `npm.cmd audit` — Verificación de vulnerabilidades conocidas en dependencias npm.

---

## 4. Pendientes Técnicos (Backlog)

1. **Auto-hospedar Google Fonts (`Syne` y `Plus Jakarta Sans` en `.woff2`):** servir las fuentes desde `public/fonts/` con `preload` y `font-display: swap` para mejorar LCP/CLS, privacidad y poder retirar `fonts.googleapis.com` y `fonts.gstatic.com` de la CSP.
2. **Eliminar `style-src 'unsafe-inline'` de la CSP:** mover los estilos inline restantes (`LyricsModal.js`, `HomePage.js`, etc.) a clases en CSS modular para endurecer `style-src 'self'` en `public/_headers`.
3. **Evaluar migración de Hash Routing (`#/...`) a History API (`/en-vivo`, `/discos/...`):** permite URLs limpias y metadatos Open Graph / SEO propios por página cuando se comparta cada enlace en WhatsApp o redes.
4. **Internacionalización en 4 variantes (`es-CO`, `es-AR`, `es-VE`, `en`):** plan documentado para ejecutar una vez estabilizados diseño y contenidos.
