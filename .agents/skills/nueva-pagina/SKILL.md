---
name: nueva-pagina
description: >-
  Usa este skill cuando el usuario pida crear una nueva página/sección en el sitio o
  activar una página oculta de Fase 2 (`/videos`, `/tienda`, `/epk`) en el enrutador
  de Cumbia Reverb.
---

# Crear una Página Nueva o Activar Fase 2

Procedimiento para añadir rutas manteniendo el shell persistente, las reglas de paleta y las políticas de seguridad.

## Pasos

1. **Verificar contenido real:**
   - Antes de activar `/videos`, `/tienda` o `/epk` (ver comentario de Fase 2 en `src/routes.js`), confirma que existe contenido real entregado por la banda en `src/data/` (`videosData.js`, `merchData.js`, `riderData.js`). Si falta contenido, oculta las piezas pendientes usando `isPending()` o `null`.

2. **Crear o adaptar el componente (`src/pages/` o `src/components/`):**
   - Exporta `renderX()` devolviendo una plantilla HTML en Vanilla JS.
   - Si la página registra listeners en `window`/`document`, timers o `requestAnimationFrame`, exporta `initX()` y **retorna una función de limpieza** para que `src/router.js` la ejecute al salir de la ruta.
   - Usa únicamente clases y tokens de `src/css/variables.css` (lee `PALETA.md` antes de escribir CSS).
   - Si introduces animaciones o transiciones continuas, respeta `@media (prefers-reduced-motion: reduce)` en CSS y `window.matchMedia('(prefers-reduced-motion: reduce)').matches` en JS/Canvas.

3. **Registrar la ruta en `src/routes.js`:**
   - Importa `renderX` (y `initX` si aplica) y añade una entrada a `featureRoutes` con:
     `path`, `title`, `menuLabel`, `icon`, `description`, `group` (`'main'` o `'pro'`), `legacyHash` (si reemplaza un ancla vieja), `render`, `init`.
   - El navbar, el menú móvil y el footer se actualizan automáticamente. Si quieres destacar la nueva sección en la Home, actualiza `src/pages/HomePage.js` explícitamente.

4. **Revisar CSP en `public/_headers`:**
   - Si la nueva página carga iframes (ej. YouTube `https://www.youtube.com` / `https://www.youtube-nocookie.com`), miniaturas remotas (`https://i.ytimg.com`) o recursos externos, agrégalos a `frame-src` / `img-src` en `public/_headers`.

5. **Validación:**
   - Ejecuta `npm run check` (`npm.cmd run check` en PowerShell) y verifica compilación, paleta y assets.
   - Prueba la navegación ida y vuelta (`#/` ↔ `#/<nueva-ruta>`) para comprobar que el menú activo se marca bien y no quedan listeners huérfanos.
