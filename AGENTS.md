# AGENTS.md — Directrices de Desarrollo (`CR_Site`)

Fuente única de instrucciones para cualquier agente de IA o desarrollador en el sitio oficial de **Cumbia Reverb** ([cumbiareverb.com](https://cumbiareverb.com)).

---

## 1. Proyecto & Alineación Oficial

- **Banda:** Cumbia Reverb — *"Puro Rocanrol Sudaca 🇨🇴 🇦🇷 🇻🇪"* (canciones originales, Medellín, Colombia).
- **Estilo:** Cumbia psicodélica / Surf reverb / Chicha moderna / Garage tropical.
- **Objetivos:** darse a conocer, tocar en festivales de Antioquia y Colombia y producir eventos propios (500+ personas). Hacen eventos de empresa; **no hacen matrimonios**.
- **Alineación (4 integrantes):**
  1. **Celta** (Colombia 🇨🇴) — Voz
  2. **Miguel** (Colombia 🇨🇴) — Guitarra
  3. **Matías** (Argentina 🇦🇷) — Bajo
  4. **Rubén** (Venezuela 🇻🇪) — Batería
- **Canales confirmados:**
  - **Spotify:** `2QDEorhtmjmhWrFEItrp4i` ([artista](https://open.spotify.com/artist/2QDEorhtmjmhWrFEItrp4i)) · Disco *Sancocho Pa' Ratas* (12 temas, [álbum](https://open.spotify.com/album/4QuTFlEuHSPElog6YmUZxb)).
  - **Instagram:** `@cumbia_reverb` (`https://www.instagram.com/cumbia_reverb/`)
  - **TikTok:** `@reverb.cumbia` (`https://www.tiktok.com/@reverb.cumbia`)
  - **Booking:** `booking@cumbiareverb.com` (persona de contacto y WhatsApp aún por definir).
  - **Prensa:** `prensa@cumbiareverb.com`.
  - **Privacidad:** `privacidad@cumbiareverb.com`.
  - **YouTube:** `@cumbiareverb` (`https://www.youtube.com/@cumbiareverb`).
  - **YouTube Music:** `UCJDQ5L37qhZuBiu1fbeNc_Q` (`https://music.youtube.com/channel/UCJDQ5L37qhZuBiu1fbeNc_Q`).

---

## 2. Guardrails Innegociables

1. **Cero contenido inventado:** no inventes bios, citas, equipos (*gear*), fechas, cifras de seguidores/reproducciones, productos, precios, letras, créditos, fotos ni audios. Lo no confirmado va como placeholder (`Lorem ipsum` / `null`) y la UI lo oculta o marca como pendiente usando `isPending()` (`src/data/bandData.js`) o `upcoming: true` (`src/data/musicData.js`).
2. **Framework SSG + CSS modular estricto:** **Astro (`output: 'static'`) + TypeScript** con Vanilla CSS modular (`src/css/*.css`). No instales React, TailwindCSS ni shadcn en este sitio salvo aprobación explícita.
3. **Colores estrictos:** lee [PALETA.md](PALETA.md) antes de tocar cualquier color. Usa únicamente tokens de `src/css/variables.css` (`--color-*`, `rgba(var(--rgb-*), α)`); no escribas hex ni `rgba()` sueltos salvo las excepciones de `PALETA.md §3` y `§5`. Si cambias la paleta, actualiza `PALETA.md` y `variables.css` juntos.
4. **Movimiento reducido:** toda animación nueva en CSS o Canvas debe respetar `prefers-reduced-motion: reduce`.
5. **Seguridad / CSP:** el sitio corre en Cloudflare Workers Static Assets con políticas estrictas en `public/_headers`. Si agregas fuentes, embeds o imágenes de un dominio externo nuevo, actualízalo en la directiva CSP correspondiente o el navegador lo bloqueará.
6. **Datos estructurados sincronizados:** si cambian redes oficiales, integrantes o discos publicados, actualiza también el bloque JSON-LD `MusicGroup` en `index.html`.
7. **Afiches animados / video-loop optimizados:** prohibido subir `.gif` o `.mp4` sin comprimir como afiches. Todo afiche animado debe guardarse como `.mp4` en `public/images/tour/` (junto a su fallback estático `.webp` en `poster` y referenciado en `posterVideo`), comprimido a **≤ 500 KB** (límite estricto en CI: `600 KB`) con H.264 (`libx264`, `yuv420p`, `movflags +faststart`, sin audio `-an`, ancho máx. `480px`, `24fps`) vía `uv run --with imageio-ffmpeg`. Debe cargarse de forma diferida (`preload="none"` + `IntersectionObserver`), pausarse fuera del viewport y quedarse en el `.webp` estático cuando `prefers-reduced-motion: reduce` o `navigator.connection.saveData` estén activos.
8. **Sin PWA instalable:** este sitio nunca debe ofrecer instalación como app. Prohibido agregar `site.webmanifest` / `manifest.json`, `<link rel="manifest">` o un Service Worker (`navigator.serviceWorker.register`). Mantener únicamente `favicon.svg` y `apple-touch-icon.png`.

---

## 3. Arquitectura del Sitio

- **Astro SSG + `<ClientRouter />` (`src/layouts/BaseLayout.astro`):** pre-renderiza HTML estático completo por ruta hacia `dist/` (SEO nativo, `<title>`, `description`, `canonical`, Open Graph y JSON-LD únicos por página). El shell persistente (`Navbar`, `Footer`, `AudioPlayer`, modales) usa `transition:persist` para que la música no se corte al navegar entre rutas limpias (`/`, `/banda/`, `/discos/`, `/discos/<slug>/`, `/en-vivo/`, `/contacto/`, `/privacidad/`).
- **Compatibilidad de enlaces heredados:** `public/_redirects` redirige `301` alias sin hash (`/gira`, `/toques`, `/conciertos`, `/sancocho`, `/musica`) y `src/utils/legacyHash.ts` redirige enlaces hash viejos (`/#/en-vivo`, `#musica`, etc.) a sus URLs limpias.
- **Menú activo (Fase 1):** definido en `src/lib/nav.ts`: **Banda** (`/banda/`) · **Discos** (`/discos/`, con desplegable automático por cada entrada de `albums`) · **En Vivo** (`/en-vivo/`) · **Contacto** (`/contacto/`).
- **Fase 2 oculta (no activar sin contenido real):** `VideosSection.js`, `MerchSection.js` y `EpkSection.js` siguen en `src/components/` como base hasta recibir material confirmado.
- **Assets y despliegue:** `brand/` guarda los logos originales y no se publica; el sitio compilado sale de `dist/` vía Cloudflare Workers Builds (`wrangler.jsonc`). El modo preview (`*.workers.dev`) se controla desde `src/data/siteConfig.ts` + `X-Robots-Tag` en `public/_headers`.

---

## 4. Comandos y Definition of Done

> [!NOTE]
> En Windows con PowerShell restringido (`npm.ps1` bloqueado), ejecuta `npm.cmd` en lugar de `npm`.

- **Desarrollo local:** `npm run dev` (puerto `3000`)
- **Validación completa:** `npm run check` (valida paleta CSS, existencia/peso de assets en `public/`, coherencia `siteConfig.ts` ↔ `public/_headers`, ausencia de PWA/SW, compila `astro build` y verifica HTML SSG + `sitemap-index.xml`)
- **Build de producción:** `npm run build`

**Antes de dar una tarea por terminada:**
1. Ejecuta `npm run check` (o `npm.cmd run check`) y confirma salida verde (`exit 0`).
2. Verifica que no se hayan introducido datos ficticios, hex fuera de token ni recursos externos ausentes en `public/_headers`.
3. Si tocaste páginas o scripts cliente, confirma que cualquier `requestAnimationFrame`, observer o listener global se limpie en `astro:before-swap`.
4. **Ramas limpias:** mantén solo `main` y la rama de trabajo activa; al cerrar/mergear el PR, elimina la rama vieja antes de abrir la siguiente.

---

## 5. Guías y Skills (Progressive Disclosure)

Usa estas guías bajo demanda en lugar de duplicar procedimientos:

- **Paleta y contrastes:** [PALETA.md](PALETA.md)
- **Agregar o actualizar un disco:** `.agents/skills/agregar-disco/SKILL.md`
- **Crear una página nueva o activar Fase 2:** `.agents/skills/nueva-pagina/SKILL.md`
- **Checklist de lanzamiento a `cumbiareverb.com`:** `.agents/skills/lanzar-produccion/SKILL.md`

---

## 6. Reporte de Aprendizajes hacia `site-builder`

- Si en una tarea introduces una mejora técnica reutilizable para otros sitios de bandas (arquitectura, seguridad/CSP, Worker API, D1, Turnstile, Email, tokens CSS/accesibilidad, SEO/GEO, `check.mjs`, hooks o skills — excluyendo contenido propio de Cumbia Reverb como fechas, fotos o bio), **repórtala brevemente al cerrar el turno** indicando qué capa de `c:\Projects\skills\site-builder\` (`Process`, `Toolbox` o `Proof`) conviene actualizar cuando el usuario pida sincronizar con `node "c:\Projects\skills\site-builder\scripts\check-upstream.mjs"`.
