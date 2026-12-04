// src/data/tourData.js
// Fechas de conciertos de Cumbia Reverb. Solo fechas confirmadas por la banda.
//
// Cada fecha se clasifica automáticamente según `rawDate` (YYYY-MM-DD):
//   - rawDate >= hoy  → Próximos conciertos (ordenados del más cercano al más lejano)
//   - rawDate < hoy   → Toques pasados (ordenados del más reciente al más antiguo)
//
// Campos por fecha:
//   id, title, date (texto visible), rawDate (YYYY-MM-DD), time, city, venue, address,
//   lineup (bandas del cartel), price, poster (ruta local en /images/tour/...),
//   status, statusType ('success' | 'warning' | 'danger' | 'neutral'), ticketUrl, ticketText
//
// Archivo de toques pasados (opcionales; solo llenar con material real):
//   recap        crónica/resumen real del toque (null mientras no exista)
//   photos       arreglo de fotos locales en /images/tour/<slug>/... (ej. [{ src, alt }])
//   instagramUrl enlace al post/reel/carrusel oficial en Instagram (evita embeds bloqueados por CSP)

function localTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const shows = [
  {
    id: "show-2026-12-12",
    title: "La Última del Año",
    date: "12 DIC 2026",
    rawDate: "2026-12-12",
    time: "8 PM",
    city: "Medellín, Colombia",
    venue: "Dopamina Rock-Bar · Sede Colombia",
    address: "Carrera 80 49F-25",
    lineup: ["Cumbia Reverb", "Los Mysters", "Wicked Bloom Cult"],
    price: "Preventa: 20K · Puerta: 25K",
    poster: "/images/tour/la-ultima-del-ano-2026.jpg",
    status: "Confirmado",
    statusType: "success",
    ticketUrl: null,
    ticketText: "Más info",
    recap: null,
    photos: [],
    instagramUrl: null
  },
  {
    id: "show-2026-11-14",
    title: "Sonido Bestial Contra la Violencia",
    date: "14 NOV 2026",
    rawDate: "2026-11-14",
    time: "12 PM – 7 PM",
    city: "Medellín, Colombia",
    venue: "Parque Biblioteca La Quintana",
    address: null,
    lineup: [],
    price: null,
    poster: null,
    status: "Realizado",
    statusType: "neutral",
    ticketUrl: null,
    ticketText: "Más info",
    recap: null,
    photos: [],
    instagramUrl: null
  }
];

export const getUpcomingShows = () => {
  const today = localTodayIso();
  return shows
    .filter(s => s.rawDate >= today)
    .sort((a, b) => a.rawDate.localeCompare(b.rawDate));
};

export const getPastShows = () => {
  const today = localTodayIso();
  return shows
    .filter(s => s.rawDate < today)
    .sort((a, b) => b.rawDate.localeCompare(a.rawDate));
};

export const tourData = {
  description: "Próximas presentaciones en vivo y archivo de toques de Cumbia Reverb.",
  get upcomingShows() {
    return getUpcomingShows();
  },
  get pastShows() {
    return getPastShows();
  },
  bookingCta: {
    title: "¿Quieres a Cumbia Reverb en tu festival o evento?",
    subtitle: "Disponibles para festivales, salas de conciertos y eventos de empresa.",
    buttonText: "Cotizar Fecha con la Banda"
  }
};
