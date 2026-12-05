// src/data/tourData.js
// Fechas de conciertos de Cumbia Reverb. Solo fechas confirmadas por la banda.
//
// Cada fecha se clasifica automáticamente según `rawDate` (YYYY-MM-DD) en hora de Colombia:
//   - rawDate >= hoy (America/Bogota) → Próximos conciertos (más cercano primero)
//   - rawDate < hoy  (America/Bogota) → Toques pasados (pasa automáticamente al día siguiente)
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

function todayColombiaIso() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
  } catch {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

const pastShow = (fields) => ({
  address: null,
  time: null,
  lineup: [],
  price: null,
  poster: null,
  status: "Realizado",
  statusType: "neutral",
  ticketUrl: null,
  ticketText: "Más info",
  recap: null,
  photos: [],
  instagramUrl: null,
  ...fields
});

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
    poster: "/images/tour/la-ultima-del-ano-2026.webp",
    status: "Confirmado",
    statusType: "success",
    ticketUrl: null,
    ticketText: "Más info",
    recap: null,
    photos: [],
    instagramUrl: null
  },
  pastShow({
    id: "show-2026-11-14",
    title: "Sonido Bestial Contra la Violencia",
    date: "14 NOV 2026",
    rawDate: "2026-11-14",
    time: "12 PM – 7 PM",
    city: "Medellín, Colombia",
    venue: "Parque Biblioteca La Quintana",
    poster: "/images/tour/sonido-bestial-2026.webp"
  }),
  pastShow({
    id: "show-2026-09-19",
    title: "Noche de Distorsión",
    date: "19 SEP 2026",
    rawDate: "2026-09-19",
    time: "9:00 PM",
    city: "Sincelejo, Sucre",
    venue: "Café la 14",
    address: "Calle 19 #19-43",
    lineup: ["Cumbia Reverb"],
    poster: "/images/tour/2026-09-19-noche-de-distorsion-sincelejo.webp"
  }),
  pastShow({
    id: "show-2026-08-28",
    title: "Noche de Ruido Sudaca",
    date: "28 AGO 2026",
    rawDate: "2026-08-28",
    time: "8 PM",
    city: "Medellín, Colombia",
    venue: "Club Libido",
    address: "Cr 57 # 30A-20 (Bajos del Cerro Nutibara)",
    lineup: ["Kandy", "Cumbia Reverb", "Chulos", "The Chemist"],
    poster: "/images/tour/2026-08-28-noche-de-ruido-sudaca.webp"
  }),
  pastShow({
    id: "show-2026-07-24",
    title: "Fiesta de 40: Level Up!",
    date: "24 JUL 2026",
    rawDate: "2026-07-24",
    time: "7:00 PM",
    city: "Medellín, Colombia",
    venue: "Ciudad Frecuencia",
    address: "Cra 68 #96-36 (Castilla)",
    lineup: ["Los Tinteros Alegres", "Cumbia Reverb", "Exterminio Total", "Mentes Dementes"],
    poster: "/images/tour/2026-07-24-fiesta-de-40-level-up.webp"
  }),
  pastShow({
    id: "show-2026-07-10",
    title: "Otro Toque Más",
    date: "10 JUL 2026",
    rawDate: "2026-07-10",
    time: "8 PM",
    city: "Medellín, Colombia",
    venue: "Dopamina Rock-Bar · Sede Laureles",
    address: "Cl 44 # 80-31 (Laureles - Estadio)",
    lineup: ["Cumbia Reverb", "Los Abstemios", "Sin Frenos"],
    poster: "/images/tour/2026-07-10-otro-toque-mas.webp"
  }),
  pastShow({
    id: "show-2026-05-16",
    title: "Noche de Rock and Roll",
    date: "16 MAY 2026",
    rawDate: "2026-05-16",
    time: "9:30 PM",
    city: "Caldas, Antioquia",
    venue: "Varsovia",
    address: "Calle 133 Sur # 48-16",
    lineup: ["Cumbia Reverb", "Los Perros Callejeros"],
    poster: "/images/tour/2026-05-16-varsovia-perros-callejeros.webp"
  }),
  pastShow({
    id: "show-2026-03-27",
    title: "Cumbia Reverb & Kandy",
    date: "27 MAR 2026",
    rawDate: "2026-03-27",
    time: "8 PM",
    city: "Medellín, Colombia",
    venue: "El Granero Cervecero",
    address: "Calle 32C # 78-04",
    lineup: ["Cumbia Reverb", "Kandy"],
    poster: "/images/tour/2026-03-27-cumbia-reverb-kandy.webp"
  }),
  pastShow({
    id: "show-2025-12-27",
    title: "Rock N' Prado Fest II — Ruidos de la Montaña",
    date: "27 DIC 2025",
    rawDate: "2025-12-27",
    time: "5:00 PM",
    city: "San Antonio de Prado, Medellín",
    venue: "Equinoccio Centro Cultura",
    lineup: ["Gurdjieff", "Muscaria", "Dia D' Perroz", "Grimbash", "Sebras", "Chulos", "Soberbia", "Cumbia Reverb"],
    poster: "/images/tour/2025-12-27-rock-n-prado-fest-ii.webp"
  }),
  pastShow({
    id: "show-2025-11-21",
    title: "El Principio del Fin",
    date: "21 NOV 2025",
    rawDate: "2025-11-21",
    time: "8 PM",
    city: "Medellín, Colombia",
    venue: "Bebop Bar",
    lineup: ["Devöre", "Cumbia Reverb", "Boca Censura", "Pragmasis"],
    poster: "/images/tour/2025-11-21-el-principio-del-fin.webp"
  }),
  pastShow({
    id: "show-2025-09-12",
    title: "Prendiendo el Sancocho",
    date: "12 SEP 2025",
    rawDate: "2025-09-12",
    city: "Medellín, Colombia",
    venue: "El Granero Cervecero",
    address: "Cerca a la Villa de Aburrá",
    lineup: ["Cumbia Reverb", "Los Abstemios", "Sin Frenos"],
    poster: "/images/tour/2025-09-12-prendiendo-el-sancocho.webp"
  }),
  pastShow({
    id: "show-2025-08-15",
    title: "Rock & Roll — Los Abstemios + Cumbia Reverb",
    date: "15 AGO 2025",
    rawDate: "2025-08-15",
    time: "8:00 PM",
    city: "Medellín, Colombia",
    venue: "El Granero Cervecero",
    address: "Calle 32C # 78-04 (3 cuadras abajo de la Villa)",
    lineup: ["Los Abstemios", "Cumbia Reverb"],
    poster: "/images/tour/2025-08-15-granero-los-abstemios.webp"
  }),
  pastShow({
    id: "show-2024-07-27",
    title: "Súbele al Reverb",
    date: "27 JUL 2024",
    rawDate: "2024-07-27",
    time: "7:00 PM",
    city: "Medellín, Colombia",
    venue: "Bebop Gastro-Bar",
    address: "Cra 55 #65-87 (piso 2)",
    lineup: ["Cumbia Reverb", "Típicos Hombres Básicos"],
    poster: "/images/tour/2024-07-27-subele-al-reverb.webp"
  }),
  pastShow({
    id: "show-2024-06-27",
    title: "Sesiones Barnaby · Rock Edición 45",
    date: "27 JUN 2024",
    rawDate: "2024-06-27",
    time: "8 PM",
    city: "Envigado, Antioquia",
    venue: "Barnaby Jones Bar",
    address: "Cr 42 # 33B Sur 60",
    lineup: ["Sleep After Dreams", "Cumbia Reverb", "Reveiler"],
    poster: "/images/tour/2024-06-27-sesiones-barnaby-45.webp"
  }),
  pastShow({
    id: "show-2024-04-19",
    title: "Antares Bar presenta Cumbia Reverb",
    date: "19 ABR 2024",
    rawDate: "2024-04-19",
    time: "9:30 PM",
    city: "San Antonio de Prado, Medellín",
    venue: "Antares Bar",
    address: "Crra 78 41 Sur 16",
    lineup: ["Cumbia Reverb"],
    poster: "/images/tour/2024-04-19-antares-bar.webp"
  }),
  pastShow({
    id: "show-2024-03-16",
    title: "Festival Benéfico Perros y Gatos Rockers",
    date: "16 MAR 2024",
    rawDate: "2024-03-16",
    time: "12 PM – 12 AM",
    city: "Caldas, Antioquia",
    venue: "Cll. 133 Sur entre Cra. 48 - 49",
    lineup: ["Cumbia Reverb", "2 Tone Brothers", "Cruda Realidad", "Uro", "Horda", "Brutal Aggression", "Los Muertos", "Perros Callejeros", "Osnepaes", "Stey"],
    poster: "/images/tour/2024-03-16-perros-y-gatos-rockers.webp"
  }),
  pastShow({
    id: "show-2024-03-08",
    title: "Aquelarre Pal' Aguante",
    date: "08 MAR 2024",
    rawDate: "2024-03-08",
    time: "7 PM",
    city: "Medellín, Colombia",
    venue: "New Disorder",
    address: "Calle 51 #67B-82",
    lineup: ["Primavera Perdida", "Cumbia Reverb", "Pikez"],
    poster: "/images/tour/2024-03-08-aquelarre-pal-aguante.webp"
  }),
  pastShow({
    id: "show-2023-10-12",
    title: "Sesiones Barnaby · Rock Edición 35",
    date: "12 OCT 2023",
    rawDate: "2023-10-12",
    time: "8 PM",
    city: "Envigado, Antioquia",
    venue: "Barnaby Jones Bar",
    address: "Cr 42 # 33B Sur 60",
    lineup: ["Sin Frenos", "Eztrato Zero", "Cumbia Reverb"],
    poster: "/images/tour/2023-10-12-sesiones-barnaby-35.webp"
  }),
  pastShow({
    id: "show-2023-09-23",
    title: "The Chemist + Cumbia Reverb",
    date: "23 SEP 2023",
    rawDate: "2023-09-23",
    time: "7 PM",
    city: "Medellín, Colombia",
    venue: "Cultura Rock Bar",
    address: "Carrera 55 #65-87 (piso 2, frente al C.C. Aventura)",
    lineup: ["The Chemist", "Cumbia Reverb"],
    poster: "/images/tour/2023-09-23-cultura-rock-the-chemist.webp"
  })
];

export const getUpcomingShows = () => {
  const today = todayColombiaIso();
  return shows
    .filter(s => s.rawDate >= today)
    .sort((a, b) => a.rawDate.localeCompare(b.rawDate));
};

export const getPastShows = () => {
  const today = todayColombiaIso();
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
