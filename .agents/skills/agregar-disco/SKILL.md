---
name: agregar-disco
description: >-
  Usa este skill cuando el usuario pida agregar un nuevo disco, EP o sencillo a la
  discografía de Cumbia Reverb, publicar un disco que estaba como `upcoming`, o crear
  una paleta propia basada en la portada de un lanzamiento.
---

# Agregar o Publicar un Disco

Guía operativa para añadir o actualizar lanzamientos en `CR_Site` sin romper ordenamiento, paleta ni datos estructurados.

## Reglas previas

- Solo usa información confirmada por la banda o verificada en Spotify (título, `releaseDate` en formato `AAAA-MM-DD`, IDs de pista y duraciones). No inventes letras, créditos ni fechas.
- Si el disco está anunciado pero aún no sale, usa `upcoming: true`, `releaseDate: null`, `spotifyUrl: null`, `embedUrl: null` y `tracks: []`.

## Pasos

1. **Portada:**
   - Guarda la portada optimizada en `public/images/covers/<slug>.jpg` (o `.webp` / `.svg` si es placeholder).
   - No guardes archivos fuente pesados fuera de `brand/`.

2. **Registrar el disco en `src/data/musicData.js`:**
   - Añade el objeto al arreglo `albums` (o actualiza el objeto existente si pasa de `upcoming: true` a publicado, eliminando `upcoming`).
   - El ordenamiento por `releaseDate` (próximos primero, luego del más reciente al más antiguo), la ruta `#/discos/<slug>`, la entrada del desplegable "Discos" y `latestAlbum` en la Home se calculan solos.
   - Si alguna pista tiene preview real, guarda el MP3 en `public/audio/` y agrega `audioPreview: "/audio/<archivo>.mp3"` a la pista (esto activa automáticamente `AudioPlayer`).

3. **Paleta por portada (opcional):**
   - Mide los colores reales de la portada y verifica contrastes WCAG AA sobre el fondo elegido (ver reglas en `PALETA.md §5`).
   - Agrega un bloque `[data-palette="<nombre>"]` en `src/css/paletas-disco.css` redeclarando **todos** los tokens base y derivados (`--color-*`, `--rgb-*`, `--color-bg-glass*`, `--color-border-*`, `--gradient-*`, `--glow-*`).
   - Asigna `palette: "<nombre>"` al disco en `src/data/musicData.js`.
   - Documenta la nueva paleta en la tabla de `PALETA.md §6`.

4. **Sincronizar Schema.org en `index.html`:**
   - Si el disco ya está publicado, actualiza la propiedad `album` (o conviértela en arreglo de `MusicAlbum`) dentro del bloque `<script type="application/ld+json">` en `index.html`.

5. **Validación:**
   - Ejecuta `npm run check` (en Windows PowerShell: `npm.cmd run check`) y verifica que pasen la auditoría de paleta, existencia de portada en `public/` y `vite build`.
