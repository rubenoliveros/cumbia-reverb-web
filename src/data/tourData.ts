// src/data/tourData.ts
// Fechas de conciertos de Cumbia Reverb. Solo fechas confirmadas por la banda.
//
// Cada fecha se clasifica según `rawDate` (YYYY-MM-DD) en hora de Colombia (America/Bogota),
// tanto en el build estático como dinámicamente al cargar en el navegador.

export const TICKETS_WHATSAPP = '573022317262';

// Catálogo de fichas exactas de Google Maps (/maps/place/...) para venues recurrentes,
// sin parámetros de telemetría (?entry=ttu&g_ep=...).
export const VENUE_MAPS: Record<string, string> = {
  'Varsovia Bar':
    'https://www.google.com/maps/place/Varsovia+Bar/@6.0890238,-75.6371895,17z/data=!3m1!4b1!4m6!3m5!1s0x8e468688e872ae4f:0x6454a10cac61909!8m2!3d6.0890185!4d-75.6346146!16s%2Fg%2F11c2r0bz3q'
};

export interface ShowPhoto {
  src: string;
  alt?: string;
}

export interface ShowItem {
  id: string;
  title: string | null;
  date: string;
  rawDate: string;
  time: string | null;
  city: string;
  venue: string;
  address: string | null;
  lineup: string[];
  price: string | null;
  poster: string | null;
  posterVideo: string | null;
  mapsUrl: string | null;
  status: string;
  statusType: 'success' | 'warning' | 'danger' | 'neutral';
  ticketUrl: string | null;
  ticketText: string;
  whatsappPresale: boolean;
  recap: string | null;
  photos: (string | ShowPhoto)[];
  galleryUrl: string | null;
  instagramUrl: string | null;
}

export interface TicketLink {
  url: string;
  label: string;
  isWhatsapp: boolean;
}

export function todayColombiaIso(): string {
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

const pastShow = (fields: Partial<ShowItem> & Pick<ShowItem, 'id' | 'title' | 'date' | 'rawDate' | 'city' | 'venue'>): ShowItem => ({
  address: null,
  time: null,
  lineup: [],
  price: null,
  poster: null,
  posterVideo: null,
  mapsUrl: null,
  status: 'Realizado',
  statusType: 'neutral',
  ticketUrl: null,
  ticketText: 'Más info',
  whatsappPresale: false,
  recap: null,
  photos: [],
  galleryUrl: null,
  instagramUrl: null,
  ...fields
});

export const shows: ShowItem[] = [
  {
    id: 'show-2027-01-09',
    title: 'Prendiendo el 2027',
    date: '09 ENE 2027',
    rawDate: '2027-01-09',
    time: '9:00 PM',
    city: 'Caldas, Antioquia',
    venue: 'Varsovia Bar',
    address: 'Cra. 48 #48-2 A',
    lineup: ['Cumbia Reverb'],
    price: 'Aporte voluntario',
    poster: '/images/tour/2027-01-09-prendiendo-el-2027.webp',
    posterVideo: null,
    mapsUrl: null,
    status: 'Confirmado',
    statusType: 'success',
    ticketUrl: null,
    ticketText: 'Más info',
    whatsappPresale: false,
    recap: null,
    photos: [],
    galleryUrl: null,
    instagramUrl: null
  },
  {
    id: 'show-2026-12-12',
    title: 'La Última del Año',
    date: '12 DIC 2026',
    rawDate: '2026-12-12',
    time: '8 PM',
    city: 'Medellín, Colombia',
    venue: 'Dopamina Rock-Bar · Sede Colombia',
    address: 'Carrera 80 49F-25',
    lineup: ['Cumbia Reverb', 'Los Mysters', 'Wicked Bloom Cult'],
    price: 'Preventa: 20K · Puerta: 25K',
    poster: '/images/tour/la-ultima-del-ano-2026.webp',
    posterVideo: null,
    mapsUrl: null,
    status: 'Confirmado',
    statusType: 'success',
    ticketUrl: null,
    ticketText: 'Comprar preventa',
    whatsappPresale: true,
    recap: null,
    photos: [],
    galleryUrl: null,
    instagramUrl: null
  },
  pastShow({
    id: 'show-2026-11-14',
    title: 'Sonido Bestial Contra la Violencia',
    date: '14 NOV 2026',
    rawDate: '2026-11-14',
    time: '12 PM – 7 PM',
    city: 'Medellín, Colombia',
    venue: 'Parque Biblioteca La Quintana',
    poster: '/images/tour/sonido-bestial-2026.webp'
  }),
  pastShow({
    id: 'show-2026-09-19',
    title: 'Noche de Distorsión',
    date: '19 SEP 2026',
    rawDate: '2026-09-19',
    time: '9:00 PM',
    city: 'Sincelejo, Sucre',
    venue: 'Café la 14',
    address: 'Calle 19 #19-43',
    lineup: ['Cumbia Reverb'],
    poster: '/images/tour/2026-09-19-noche-de-distorsion-sincelejo.webp'
  }),
  pastShow({
    id: 'show-2026-08-28',
    title: 'Noche de Ruido Sudaca',
    date: '28 AGO 2026',
    rawDate: '2026-08-28',
    time: '8 PM',
    city: 'Medellín, Colombia',
    venue: 'Club Libido',
    address: 'Cr 57 # 30A-20 (Bajos del Cerro Nutibara)',
    lineup: ['Kandy', 'Cumbia Reverb', 'Chulos', 'The Chemist'],
    poster: '/images/tour/2026-08-28-noche-de-ruido-sudaca.webp',
    posterVideo: '/images/tour/2026-08-28-noche-de-ruido-sudaca.mp4'
  }),
  pastShow({
    id: 'show-2026-07-24',
    title: 'Fiesta de 40: Level Up!',
    date: '24 JUL 2026',
    rawDate: '2026-07-24',
    time: '7:00 PM',
    city: 'Medellín, Colombia',
    venue: 'Ciudad Frecuencia',
    address: 'Cra 68 #96-36 (Castilla)',
    lineup: ['Los Tinteros Alegres', 'Cumbia Reverb', 'Exterminio Total', 'Mentes Dementes'],
    poster: '/images/tour/2026-07-24-fiesta-de-40-level-up.webp'
  }),
  pastShow({
    id: 'show-2026-07-10',
    title: 'Otro Toque Más',
    date: '10 JUL 2026',
    rawDate: '2026-07-10',
    time: '8 PM',
    city: 'Medellín, Colombia',
    venue: 'Dopamina Rock-Bar · Sede Laureles',
    address: 'Cl 44 # 80-31 (Laureles - Estadio)',
    lineup: ['Cumbia Reverb', 'Los Abstemios', 'Sin Frenos'],
    poster: '/images/tour/2026-07-10-otro-toque-mas.webp'
  }),
  pastShow({
    id: 'show-2026-05-16',
    title: 'Noche de Rock and Roll',
    date: '16 MAY 2026',
    rawDate: '2026-05-16',
    time: '9:30 PM',
    city: 'Caldas, Antioquia',
    venue: 'Varsovia',
    address: 'Calle 133 Sur # 48-16',
    lineup: ['Cumbia Reverb', 'Los Perros Callejeros'],
    poster: '/images/tour/2026-05-16-varsovia-perros-callejeros.webp'
  }),
  pastShow({
    id: 'show-2026-03-27',
    title: 'Cumbia Reverb & Kandy',
    date: '27 MAR 2026',
    rawDate: '2026-03-27',
    time: '8 PM',
    city: 'Medellín, Colombia',
    venue: 'El Granero Cervecero',
    address: 'Calle 32C # 78-04',
    lineup: ['Cumbia Reverb', 'Kandy'],
    poster: '/images/tour/2026-03-27-cumbia-reverb-kandy.webp'
  }),
  pastShow({
    id: 'show-2025-12-27',
    title: "Rock N' Prado Fest II — Ruidos de la Montaña",
    date: '27 DIC 2025',
    rawDate: '2025-12-27',
    time: '5:00 PM',
    city: 'San Antonio de Prado, Medellín',
    venue: 'Equinoccio Centro Cultura',
    lineup: ['Gurdjieff', 'Muscaria', "Dia D' Perroz", 'Grimbash', 'Sebras', 'Chulos', 'Soberbia', 'Cumbia Reverb'],
    poster: '/images/tour/2025-12-27-rock-n-prado-fest-ii.webp'
  }),
  pastShow({
    id: 'show-2025-12-05',
    title: 'Prendiendo la Papeleta',
    date: '05 DIC 2025',
    rawDate: '2025-12-05',
    time: '8 PM',
    city: 'Medellín, Colombia',
    venue: 'Purple Bar Rock & Roll',
    address: 'Cra 65 # 104-35 (Castilla)',
    lineup: ['Proxtatikoz', 'Perros Callejeros', 'Cumbia Reverb'],
    poster: '/images/tour/2025-12-05-prendiendo-la-papeleta.webp'
  }),
  pastShow({
    id: 'show-2025-11-21',
    title: 'El Principio del Fin',
    date: '21 NOV 2025',
    rawDate: '2025-11-21',
    time: '8 PM',
    city: 'Medellín, Colombia',
    venue: 'Bebop Bar',
    lineup: ['Devöre', 'Cumbia Reverb', 'Boca Censura', 'Pragmasis'],
    poster: '/images/tour/2025-11-21-el-principio-del-fin.webp'
  }),
  pastShow({
    id: 'show-2025-09-27',
    title: "Lanzamiento de Sancocho Pa' Ratas",
    date: '27 SEP 2025',
    rawDate: '2025-09-27',
    time: '9 PM',
    city: 'Caldas, Antioquia',
    venue: 'Varsovia Bar',
    lineup: ['Cumbia Reverb', 'Sebras'],
    poster: '/images/tour/2025-09-27-lanzamiento-sancocho-pa-ratas.webp'
  }),
  pastShow({
    id: 'show-2025-09-12',
    title: 'Prendiendo el Sancocho',
    date: '12 SEP 2025',
    rawDate: '2025-09-12',
    city: 'Medellín, Colombia',
    venue: 'El Granero Cervecero',
    address: 'Cerca a la Villa de Aburrá',
    lineup: ['Cumbia Reverb', 'Los Abstemios', 'Sin Frenos'],
    poster: '/images/tour/2025-09-12-prendiendo-el-sancocho.webp'
  }),
  pastShow({
    id: 'show-2025-08-15',
    title: 'Rock & Roll — Los Abstemios + Cumbia Reverb',
    date: '15 AGO 2025',
    rawDate: '2025-08-15',
    time: '8:00 PM',
    city: 'Medellín, Colombia',
    venue: 'El Granero Cervecero',
    address: 'Calle 32C # 78-04 (3 cuadras abajo de la Villa)',
    lineup: ['Los Abstemios', 'Cumbia Reverb'],
    poster: '/images/tour/2025-08-15-granero-los-abstemios.webp'
  }),
  pastShow({
    id: 'show-2025-04-25',
    title: 'Rock & Roll Eventos en Public House',
    date: '25 ABR 2025',
    rawDate: '2025-04-25',
    time: '7:00 PM',
    city: 'Medellín, Colombia',
    venue: 'Public House',
    address: 'Transversal 39B #74B-20',
    lineup: ['Cumbia Reverb', 'Izalith', 'Reveiler', 'Lalo y la Llama al Viento', 'Los Últimos'],
    poster: '/images/tour/2025-04-25-public-house-rock-and-roll-eventos.webp'
  }),
  pastShow({
    id: 'show-2025-03-29',
    title: 'Súbile al Reverb',
    date: '29 MAR 2025',
    rawDate: '2025-03-29',
    time: '7 PM',
    city: 'Medellín, Colombia',
    venue: 'Bebop Bar',
    address: 'Cra 55 #65-87 (piso 2)',
    lineup: ['Cumbia Reverb', 'The Chemist', 'Mátame Si Puedes', 'Boca Censura'],
    poster: '/images/tour/2025-03-29-subile-al-reverb-bebop.webp'
  }),
  pastShow({
    id: 'show-2024-11-30',
    title: 'Pólvora de Mierda',
    date: '30 NOV 2024',
    rawDate: '2024-11-30',
    city: 'Caldas, Antioquia',
    venue: 'Varsovia Bar',
    lineup: ['Cumbia Reverb', 'Los Abstemios', 'Urge'],
    poster: '/images/tour/2024-11-30-polvora-de-mierda-varsovia.webp'
  }),
  pastShow({
    id: 'show-2024-11-21',
    title: 'Sesiones Barnaby · Rock Edición 51',
    date: '21 NOV 2024',
    rawDate: '2024-11-21',
    time: '8 PM',
    city: 'Envigado, Antioquia',
    venue: 'Barnaby Jones Bar',
    address: 'Cr 42 # 33B Sur 60',
    lineup: ['Velites', '3 Pedazos', 'Cumbia Reverb'],
    poster: '/images/tour/2024-11-21-sesiones-barnaby-51.webp'
  }),
  pastShow({
    id: 'show-2024-10-26',
    title: 'Fiesta de Punk Plancha y Disfraces',
    date: '26 OCT 2024',
    rawDate: '2024-10-26',
    time: '7:00 PM',
    city: 'Medellín, Colombia',
    venue: 'Bantú',
    address: 'Calle 65 #55A-35 (piso 2, UdeA)',
    lineup: ['Cumbia Reverb', 'Secuestrados Estatales', 'Vaho a Peste', 'Hijo de Perrazo'],
    poster: '/images/tour/2024-10-26-fiesta-punk-plancha-bantu.webp'
  }),
  pastShow({
    id: 'show-2024-07-27',
    title: 'Súbele al Reverb',
    date: '27 JUL 2024',
    rawDate: '2024-07-27',
    time: '7:00 PM',
    city: 'Medellín, Colombia',
    venue: 'Bebop Gastro-Bar',
    address: 'Cra 55 #65-87 (piso 2)',
    lineup: ['Cumbia Reverb', 'Típicos Hombres Básicos'],
    poster: '/images/tour/2024-07-27-subele-al-reverb.webp'
  }),
  pastShow({
    id: 'show-2024-06-27',
    title: 'Sesiones Barnaby · Rock Edición 45',
    date: '27 JUN 2024',
    rawDate: '2024-06-27',
    time: '8 PM',
    city: 'Envigado, Antioquia',
    venue: 'Barnaby Jones Bar',
    address: 'Cr 42 # 33B Sur 60',
    lineup: ['Sleep After Dreams', 'Cumbia Reverb', 'Reveiler'],
    poster: '/images/tour/2024-06-27-sesiones-barnaby-45.webp'
  }),
  pastShow({
    id: 'show-2024-04-19',
    title: 'Antares Bar presenta Cumbia Reverb',
    date: '19 ABR 2024',
    rawDate: '2024-04-19',
    time: '9:30 PM',
    city: 'San Antonio de Prado, Medellín',
    venue: 'Antares Bar',
    address: 'Crra 78 41 Sur 16',
    lineup: ['Cumbia Reverb'],
    poster: '/images/tour/2024-04-19-antares-bar.webp'
  }),
  pastShow({
    id: 'show-2024-03-16',
    title: 'Festival Benéfico Perros y Gatos Rockers',
    date: '16 MAR 2024',
    rawDate: '2024-03-16',
    time: '12 PM – 12 AM',
    city: 'Caldas, Antioquia',
    venue: 'Cll. 133 Sur entre Cra. 48 - 49',
    lineup: [
      'Cumbia Reverb',
      '2 Tone Brothers',
      'Cruda Realidad',
      'Uro',
      'Horda',
      'Brutal Aggression',
      'Los Muertos',
      'Perros Callejeros',
      'Osnepaes',
      'Stey'
    ],
    poster: '/images/tour/2024-03-16-perros-y-gatos-rockers.webp'
  }),
  pastShow({
    id: 'show-2024-03-08',
    title: "Aquelarre Pal' Aguante",
    date: '08 MAR 2024',
    rawDate: '2024-03-08',
    time: '7 PM',
    city: 'Medellín, Colombia',
    venue: 'New Disorder',
    address: 'Calle 51 #67B-82',
    lineup: ['Primavera Perdida', 'Cumbia Reverb', 'Pikez'],
    poster: '/images/tour/2024-03-08-aquelarre-pal-aguante.webp'
  }),
  pastShow({
    id: 'show-2023-11-30',
    title: 'Dopamina Rock-Bar — Retroeventos',
    date: '30 NOV 2023',
    rawDate: '2023-11-30',
    time: '9:00 PM',
    city: 'Medellín, Colombia',
    venue: 'Dopamina Rock-Bar · Sede Laureles',
    address: 'Calle 44 # 80-31',
    lineup: ['Cumbia Reverb', 'Oficio Milenario', 'Eztrato Zero'],
    poster: '/images/tour/2023-11-30-dopamina-retroeventos.webp'
  }),
  pastShow({
    id: 'show-2023-11-24',
    title: 'Rock & Roll Eventos en New Disorder',
    date: '24 NOV 2023',
    rawDate: '2023-11-24',
    time: '7:00 PM',
    city: 'Medellín, Colombia',
    venue: 'New Disorder',
    address: 'Cl 51 #67B-82, Laureles',
    lineup: ['Tonalidad Relativa', 'La Corporación', 'Halcón', 'Viraje 180', 'Aula 103', 'Cumbia Reverb'],
    poster: '/images/tour/2023-11-24-new-disorder-rock-and-roll-eventos.webp'
  }),
  pastShow({
    id: 'show-2023-10-12',
    title: 'Sesiones Barnaby · Rock Edición 35',
    date: '12 OCT 2023',
    rawDate: '2023-10-12',
    time: '8 PM',
    city: 'Envigado, Antioquia',
    venue: 'Barnaby Jones Bar',
    address: 'Cr 42 # 33B Sur 60',
    lineup: ['Sin Frenos', 'Eztrato Zero', 'Cumbia Reverb'],
    poster: '/images/tour/2023-10-12-sesiones-barnaby-35.webp'
  }),
  pastShow({
    id: 'show-2023-09-23',
    title: 'The Chemist + Cumbia Reverb',
    date: '23 SEP 2023',
    rawDate: '2023-09-23',
    time: '7 PM',
    city: 'Medellín, Colombia',
    venue: 'Cultura Rock Bar',
    address: 'Carrera 55 #65-87 (piso 2, frente al C.C. Aventura)',
    lineup: ['The Chemist', 'Cumbia Reverb'],
    poster: '/images/tour/2023-09-23-cultura-rock-the-chemist.webp'
  }),
  pastShow({
    id: 'show-2023-05-04',
    title: 'Sesiones Barnaby · Rock Edición 30',
    date: '04 MAY 2023',
    rawDate: '2023-05-04',
    time: '8 PM',
    city: 'Envigado, Antioquia',
    venue: 'Barnaby Jones Bar',
    address: 'Cr 42 # 33B Sur 60',
    lineup: ['Vacío', 'Salvia', 'Cumbia Reverb'],
    poster: '/images/tour/2023-05-04-sesiones-barnaby-30.webp'
  }),
  pastShow({
    id: 'show-2023-03-18',
    title: 'Varsovia Bar presenta Cumbia Reverb — Rock and Roll Latino',
    date: '18 MAR 2023',
    rawDate: '2023-03-18',
    time: '9 PM',
    city: 'Caldas, Antioquia',
    venue: 'Varsovia Bar',
    lineup: ['Cumbia Reverb'],
    poster: '/images/tour/2023-03-18-varsovia-rock-and-roll-latino.webp'
  })
];

export const getUpcomingShows = (today = todayColombiaIso()): ShowItem[] =>
  shows
    .filter((s) => s.rawDate >= today)
    .sort((a, b) => a.rawDate.localeCompare(b.rawDate));

export const getPastShows = (today = todayColombiaIso()): ShowItem[] =>
  shows
    .filter((s) => s.rawDate < today)
    .sort((a, b) => b.rawDate.localeCompare(a.rawDate));

export function getShowTicketLink(show: ShowItem | null | undefined): TicketLink | null {
  if (!show) return null;
  if (show.ticketUrl) {
    return {
      url: show.ticketUrl,
      label: show.ticketText || 'Comprar boletas',
      isWhatsapp: false
    };
  }
  if (!show.whatsappPresale || !TICKETS_WHATSAPP) return null;

  const eventLabel = show.title || show.venue || show.city;
  const details = [show.date, show.venue].filter(Boolean).join(' en ');
  const text = `¡Hola Cumbia Reverb! 🎸 Quiero comprar boletas en preventa para ${eventLabel}${details ? ` (${details})` : ''}.`;

  return {
    url: `https://wa.me/${TICKETS_WHATSAPP}?text=${encodeURIComponent(text)}`,
    label: show.ticketText || 'Comprar preventa',
    isWhatsapp: true
  };
}

function cleanGoogleMapsUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.pathname.includes('/maps/place/')) {
      parsed.searchParams.delete('entry');
      parsed.searchParams.delete('g_ep');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function getShowMapsUrl(show: ShowItem | null | undefined): string | null {
  if (!show) return null;

  const explicitUrl = show.mapsUrl || (show.venue ? VENUE_MAPS[show.venue] : null);
  if (explicitUrl) return cleanGoogleMapsUrl(explicitUrl);

  if (!show.address && !show.venue) return null;

  const query = [show.venue, show.address, show.city]
    .filter(Boolean)
    .map((part) => part!.replace(/\s*·\s*/g, ', '))
    .join(', ');

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const tourData = {
  description: 'Próximas fechas en vivo y archivo de presentaciones de Cumbia Reverb.',
  get upcomingShows() {
    return getUpcomingShows();
  },
  get pastShows() {
    return getPastShows();
  },
  bookingCta: {
    title: '¿Quieres a Cumbia Reverb en tu festival o evento?',
    subtitle: null as string | null,
    buttonText: 'Contáctanos'
  }
};
