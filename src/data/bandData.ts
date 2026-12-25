// src/data/bandData.ts
// Datos oficiales y biografía de la banda e integrantes.
// IMPORTANTE: solo información real y confirmada por la banda. Lo pendiente queda como
// placeholder (Lorem ipsum / null) para reemplazar cuando la banda entregue el contenido.

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

// true si el texto falta o sigue siendo placeholder: la UI no lo muestra.
export const isPending = (text?: string | null): boolean => !text || text.startsWith('Lorem ipsum');

export const BAND_STYLES = [
  'Cumbia psicodélica',
  'Surf reverb',
  'Chicha moderna',
  'Garage tropical'
];

export interface BandContact {
  id: string;
  icon: string;
  title: string;
  description: string;
  person: string | null;
  email: string;
  whatsappText: string;
  bookingForm?: boolean;
}

export interface BandMember {
  id: string;
  name: string;
  role: string;
  country: string;
  flag: string;
  image: string;
  width: number;
  height: number;
  bio: string;
}

export const bandData = {
  name: 'Cumbia Reverb',
  tagline: 'Puro Rocanrol Sudaca 🇨🇴 🇦🇷 🇻🇪',
  location: 'Medellín, Colombia',
  officialUrl: 'https://cumbiareverb.com',
  social: {
    spotify: 'https://open.spotify.com/artist/2QDEorhtmjmhWrFEItrp4i',
    youtube: 'https://www.youtube.com/@cumbiareverb',
    youtubeSubscribe: 'https://www.youtube.com/@cumbiareverb?sub_confirmation=1',
    youtubeHandle: '@cumbiareverb',
    youtubeMusic: 'https://music.youtube.com/channel/UCJDQ5L37qhZuBiu1fbeNc_Q',
    instagram: 'https://www.instagram.com/cumbia_reverb/',
    instagramHandle: '@cumbia_reverb',
    tiktok: 'https://www.tiktok.com/@reverb.cumbia',
    email: 'booking@cumbiareverb.com',
    privacyEmail: 'privacidad@cumbiareverb.com',
    // PENDIENTE: número de quien atienda booking, formato internacional sin "+" (ej. 57300...).
    whatsappNumber: null as string | null,
    whatsappBookingText:
      '¡Hola Cumbia Reverb! Me gustaría cotizar un concierto / presentación en vivo con la banda.'
  },
  contacts: [
    {
      id: 'booking',
      icon: '🎟️',
      title: 'Booking y conciertos',
      description: 'Festivales, salas de conciertos, eventos culturales y de empresa.',
      person: null,
      email: 'booking@cumbiareverb.com',
      whatsappText:
        '¡Hola Cumbia Reverb! Me gustaría cotizar un concierto / presentación en vivo con la banda.',
      bookingForm: true
    },
    {
      id: 'prensa',
      icon: '📰',
      title: 'Prensa y medios',
      description: 'Entrevistas, reseñas, radio y sesiones en vivo.',
      person: null,
      email: 'prensa@cumbiareverb.com',
      whatsappText: '¡Hola Cumbia Reverb! Les escribo de un medio y me gustaría hablar con la banda.'
    }
  ] satisfies BandContact[],
  images: {
    heroBanner: null as string | null,
    logo: '/images/logo/logo-full.webp',
    logoText: '/images/logo/logo-letras.webp',
    avatar: '/images/covers/official_avatar.webp',
    cover: '/images/covers/official_cover.webp',
    favicon: '/favicon.svg'
  },
  followCta: {
    headline: 'Lorem ipsum dolor sit amet — frase por definir con la banda'
  },
  bio: {
    summary: LOREM,
    full: [LOREM, LOREM]
  },
  members: [
    {
      id: 'celta',
      name: 'Celta',
      role: 'Voz',
      country: 'Colombia',
      flag: '🇨🇴',
      image: '/images/members/celta.webp',
      width: 682,
      height: 1024,
      bio: LOREM
    },
    {
      id: 'miguel',
      name: 'Miguel',
      role: 'Guitarra',
      country: 'Colombia',
      flag: '🇨🇴',
      image: '/images/members/miguel.webp',
      width: 682,
      height: 1024,
      bio: LOREM
    },
    {
      id: 'matias',
      name: 'Matías',
      role: 'Bajo',
      country: 'Argentina',
      flag: '🇦🇷',
      image: '/images/members/matias.webp',
      width: 787,
      height: 1024,
      bio: LOREM
    },
    {
      id: 'ruben',
      name: 'Rubén',
      role: 'Batería',
      country: 'Venezuela',
      flag: '🇻🇪',
      image: '/images/members/ruben.webp',
      width: 682,
      height: 1024,
      bio: LOREM
    }
  ] satisfies BandMember[]
};
