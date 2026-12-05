# 🎸 Cumbia Reverb — Sitio Web Oficial

> *"Puro Rocanrol Sudaca 🇨🇴 🇦🇷 🇻🇪"*

Sitio web oficial de **Cumbia Reverb**, banda de canciones originales radicada en Medellín, Colombia. Construido como SPA ligera sin frameworks con Vite, Vanilla JavaScript, Vanilla CSS y despliegue estático en Cloudflare Workers.

- 🌐 **Dominio:** [cumbiareverb.com](https://cumbiareverb.com)
- 🎵 **Spotify:** [Cumbia Reverb](https://open.spotify.com/artist/2QDEorhtmjmhWrFEItrp4i) — *Sancocho Pa' Ratas* (12 temas)
- 📸 **Instagram:** [@cumbia_reverb](https://www.instagram.com/cumbia_reverb/)
- 🎬 **TikTok:** [@reverb.cumbia](https://www.tiktok.com/@reverb.cumbia)
- ✉️ **Booking:** `booking@cumbiareverb.com`

---

## 👥 Alineación

- 🇨🇴 **Celta** — Voz
- 🇨🇴 **Miguel** — Guitarra
- 🇦🇷 **Matías** — Bajo
- 🇻🇪 **Rubén** — Batería

---

## ✨ Secciones Activas

- **Inicio (`#/`):** Hero con ondas de reverberación en Canvas, bloque de redes, resumen de la banda, teaser del último disco publicado y próximo concierto.
- **La Banda (`#/banda`):** Historia, estilo e integrantes.
- **Discos (`#/discos` y `#/discos/<slug>`):** Discografía ordenada automáticamente por fecha de lanzamiento, con soporte para discos anunciados (`upcoming`) y paleta propia por portada (`paletas-disco.css`).
- **En Vivo (`#/en-vivo`):** Próximos conciertos y archivo de toques pasados por año con afiches ampliables y acceso al modal de cotización.
- **Contacto (`#/contacto`):** Tarjetas separadas por tema (booking y prensa) + modal de cotización.
- **Reproductor persistente:** Se activa automáticamente al añadir previews MP3 reales en `public/audio/`.

---

## 🛠️ Desarrollo Local

```bash
npm install
npm run dev     # Servidor local en http://localhost:3000
npm run check   # Auditoría de paleta, assets, configuración y build
npm run build   # Genera dist/ para Cloudflare Workers Static Assets
```

*(En Windows con PowerShell restringido, usa `npm.cmd` en lugar de `npm`.)*

---

## 📚 Documentación para Colaboradores y Agentes

- [AGENTS.md](AGENTS.md) — Directrices de desarrollo, reglas de contenido y arquitectura.
- [PALETA.md](PALETA.md) — Sistema de color oficial ("Alto Voltaje") y paletas por disco.
- `.agents/skills/` — Guías paso a paso para agregar discos, crear páginas y lanzar a producción.
