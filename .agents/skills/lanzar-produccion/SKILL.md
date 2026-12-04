---
name: lanzar-produccion
description: >-
  Usa este skill cuando el usuario pida preparar o ejecutar el lanzamiento oficial del
  sitio en `cumbiareverb.com`, desactivar el modo preview (`*.workers.dev`) o auditar
  el checklist previo a salida pública.
---

# Checklist de Lanzamiento a `cumbiareverb.com`

Pasos exactos para pasar de la versión de prueba (`*.workers.dev`) al dominio oficial sin dejar bloqueos de indexación ni placeholders visibles.

## Pasos

1. **Desactivar modo preview en `src/data/siteConfig.js`:**
   - Cambia `preview.enabled` de `true` a `false`.

2. **Actualizar headers de seguridad en `public/_headers`:**
   - Borra la línea `X-Robots-Tag: noindex, nofollow` y actualiza el comentario superior.
   - Agrega HSTS en el bloque `/*` una vez confirmado HTTPS en el dominio propio:
     `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - Confirma que todos los orígenes externos activos (Google Fonts, Spotify, YouTube si ya existe) están declarados en `Content-Security-Policy`.

3. **Auditar contenido pendiente antes de abrir a público:**
   - Revisa `src/data/bandData.js`: biografía, frase de `followCta.headline` (no dejar texto `Lorem ipsum` visible), `contacts[].person`, `whatsappNumber`, fotos reales de integrantes y `heroBanner`.
   - Revisa `src/data/tourData.js` para asegurar que no haya fechas pasadas mostradas como próximas.
   - Revisa `index.html`: verifica `og:url`, `og:image` (`/images/og-image.jpg`), `sameAs` y `album` en el JSON-LD `MusicGroup`.

4. **Configuración en Cloudflare Workers:**
   - Confirma que `wrangler.jsonc` apunta a `dist` con `"name": "cumbia-reverb-web"` y que el Custom Domain `cumbiareverb.com` (y redirección o dominio `www.cumbiareverb.com`) está enlazado al Worker `cumbia-reverb-web`.
   - Si deseas desactivar la URL `*.workers.dev` tras el lanzamiento, cambia `"workers_dev": false` en `wrangler.jsonc`.

5. **Validación final:**
   - Ejecuta `npm run check` (`npm.cmd run check` en PowerShell): debe validar coherencia entre `preview.enabled = false` y la ausencia de `X-Robots-Tag`, además de paleta, assets y `vite build`.
   - Verifica en el despliegue real los headers HTTP devueltos (`Content-Security-Policy`, ausencia de `X-Robots-Tag`) y la vista previa social (Open Graph).
