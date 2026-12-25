// src/data/musicData.ts
// Discografía de Cumbia Reverb (datos tomados de Spotify).

export interface TrackItem {
  id: string;
  title: string;
  duration: string;
  cover: string;
  links: { spotify: string };
  audioPreview?: string;
  lyrics?: string;
  credits?: string;
}

export interface Album {
  slug: string;
  title: string;
  type: string;
  upcoming?: boolean;
  releaseDate: string | null;
  palette?: string;
  aliases?: string[];
  legacyHash?: string;
  cover: string;
  spotifyUrl: string | null;
  youtubeMusicUrl: string | null;
  embedUrl: string | null;
  tracks: TrackItem[];
  minutes?: number;
  year?: string | null;
}

const track = (
  id: string,
  title: string,
  spotifyId: string,
  duration: string,
  cover: string
): TrackItem => ({
  id,
  title,
  duration,
  cover,
  links: { spotify: `https://open.spotify.com/track/${spotifyId}` }
});

const SANCOCHO_COVER = '/images/covers/official_cover.webp';

export const spotifyArtistId = '2QDEorhtmjmhWrFEItrp4i';

export const albums: Album[] = [
  {
    slug: 'nuevo-ep',
    title: 'Nuevo EP',
    type: 'EP',
    upcoming: true,
    releaseDate: null,
    cover: '/images/covers/ep-proximamente.svg',
    spotifyUrl: null,
    youtubeMusicUrl: null,
    embedUrl: null,
    tracks: []
  },
  {
    slug: 'sancocho-pa-ratas',
    title: "Sancocho Pa' Ratas",
    type: 'Álbum',
    releaseDate: '2025-09-25',
    palette: 'sancocho',
    aliases: ['/sancocho', '/musica'],
    legacyHash: 'musica',
    cover: SANCOCHO_COVER,
    spotifyUrl: 'https://open.spotify.com/album/4QuTFlEuHSPElog6YmUZxb',
    youtubeMusicUrl: 'https://music.youtube.com/playlist?list=OLAK5uy_mVVpiNYn6ChaeP-CBhUXU52pQg_P277RQ',
    embedUrl: 'https://open.spotify.com/embed/album/4QuTFlEuHSPElog6YmUZxb?utm_source=generator&theme=0',
    tracks: (
      [
        ['si-era-tan-listo', 'Si Era Tan Listo', '5pssssi3vu4ELrYzBNaqLm', '1:58'],
        ['fuego-rojo', 'Fuego Rojo', '4Pu4QqYgYrvu6V22cNLrbF', '3:18'],
        ['la-arana', 'La Araña', '0aihLpQfQHktmfNOFx5gR7', '4:40'],
        ['presunto-persecuto', 'Presunto Persecuto', '4TfbRs4tZBNHVULuSnT29I', '5:37'],
        ['surfeando-en-la-nieve', 'Surfeando en la Nieve', '6gx4gadyfw1rEWfVRa3hoY', '2:59'],
        ['ana-funk', 'Ana Funk (Cenizas de un Recuerdo)', '60GdyNFXmJDrqcfxBSUtCA', '2:50'],
        ['cumbia-reverb', 'Cumbia Reverb', '4VfZv53L30cKAkn8jRJJIt', '3:40'],
        ['el-bazuko', 'El Bazuko', '3FVaZg7xOwzht8aYenDZXk', '3:59'],
        ['primavera-fria', 'Primavera Fria', '5dXF0gzNIS3F2uZBpDqP0d', '3:05'],
        ['ciudad-sin-luz', 'Ciudad Sin Luz', '0UyypPQ7nxtSQ36bQLf0Cc', '4:48'],
        ['de-malas', 'De Malas', '7lwyK1R5M82HmQW37N4WVb', '3:18'],
        ['el-fin-del-mundo', 'El Fin del Mundo', '4F3UMA1d97XDHCIohtYvOw', '3:55']
      ] as const
    ).map(([id, title, spotifyId, duration]) => track(id, title, spotifyId, duration, SANCOCHO_COVER))
  }
];

const toMinutes = (tracks: TrackItem[]): number =>
  Math.round(
    tracks.reduce((sum, t) => {
      const [m, s] = t.duration.split(':').map(Number);
      return sum + m * 60 + s;
    }, 0) / 60
  );

albums.forEach((album) => {
  album.minutes = toMinutes(album.tracks);
  album.year = album.releaseDate ? album.releaseDate.slice(0, 4) : null;
});

albums.sort(
  (a, b) =>
    Number(!!b.upcoming) - Number(!!a.upcoming) ||
    (b.releaseDate ?? '').localeCompare(a.releaseDate ?? '')
);

export const latestAlbum = albums.find((a) => !a.upcoming)!;
export const albumPath = (album: Album): string => `/discos/${album.slug}/`;
export const albumMeta = (album: Album): string =>
  [
    album.upcoming ? 'Próximamente' : album.year,
    album.type,
    album.tracks.length && `${album.tracks.length} temas`,
    album.tracks.length && `${album.minutes} min`
  ]
    .filter(Boolean)
    .join(' · ');

export const playableTracks: TrackItem[] = albums
  .flatMap((a) => a.tracks)
  .filter((t) => Boolean(t.audioPreview));
