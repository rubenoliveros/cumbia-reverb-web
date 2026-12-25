// src/lib/seo.ts
// Helpers para datos estructurados Schema.org (JSON-LD) por ruta.

import { bandData } from '../data/bandData';
import { albums, latestAlbum, albumPath, type Album } from '../data/musicData';
import { getUpcomingShows, getShowMapsUrl, type ShowItem } from '../data/tourData';

const BASE_URL = 'https://cumbiareverb.com';

export function buildMusicGroupSchema() {
  const released = latestAlbum;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        name: bandData.name,
        url: `${BASE_URL}/`,
        inLanguage: 'es-CO',
        publisher: { '@id': `${BASE_URL}/#band` }
      },
      {
        '@type': 'MusicGroup',
        '@id': `${BASE_URL}/#band`,
        name: bandData.name,
        url: BASE_URL,
        logo: `${BASE_URL}/images/logo/logo-full.png`,
        image: `${BASE_URL}/images/og-image.jpg`,
        description: `Banda de ${bandData.location}, con músicos de Colombia, Argentina y Venezuela.`,
        foundingLocation: { '@type': 'Place', name: bandData.location },
        sameAs: [
          bandData.social.spotify,
          bandData.social.youtube,
          bandData.social.youtubeMusic,
          bandData.social.instagram,
          bandData.social.tiktok
        ].filter(Boolean),
        member: bandData.members.map((m) => ({
          '@type': 'Person',
          name: m.name,
          roleName: m.role
        })),
        album: {
          '@type': 'MusicAlbum',
          name: released.title,
          url: released.spotifyUrl,
          numTracks: released.tracks.length,
          track: released.tracks.map((t) => ({
            '@type': 'MusicRecording',
            name: t.title
          }))
        }
      }
    ]
  };
}

export function buildAlbumSchema(album: Album) {
  const canonicalUrl = `${BASE_URL}${albumPath(album)}`;
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'MusicAlbum',
    '@id': `${canonicalUrl}#album`,
    name: album.title,
    url: canonicalUrl,
    image: album.cover.startsWith('http') ? album.cover : `${BASE_URL}${album.cover}`,
    byArtist: {
      '@type': 'MusicGroup',
      '@id': `${BASE_URL}/#band`,
      name: bandData.name,
      url: `${BASE_URL}/`
    },
    albumProductionType: album.type
  };

  if (album.releaseDate) schema.datePublished = album.releaseDate;
  if (album.spotifyUrl) schema.sameAs = [album.spotifyUrl, album.youtubeMusicUrl].filter(Boolean);
  if (album.tracks.length > 0) {
    schema.numTracks = album.tracks.length;
    schema.track = album.tracks.map((t, idx) => ({
      '@type': 'MusicRecording',
      position: idx + 1,
      name: t.title,
      url: t.links.spotify
    }));
  }

  return schema;
}

export function buildDiscographySchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Discografía | ${bandData.name}`,
    url: `${BASE_URL}/discos/`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: albums.map((album, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${BASE_URL}${albumPath(album)}`,
        name: album.title
      }))
    }
  };
}

export function buildEventsSchema(list: ShowItem[] = getUpcomingShows()) {
  if (list.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@graph': list.map((show) => {
      const mapsUrl = getShowMapsUrl(show);
      return {
        '@type': 'MusicEvent',
        name: show.title ?? `${bandData.name} en ${show.venue}`,
        startDate: show.rawDate,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        url: `${BASE_URL}/en-vivo/#${show.id}`,
        image: show.poster ? `${BASE_URL}${show.poster}` : `${BASE_URL}/images/og-image.jpg`,
        location: {
          '@type': 'Place',
          name: show.venue,
          address: [show.address, show.city].filter(Boolean).join(', '),
          ...(mapsUrl ? { hasMap: mapsUrl } : {})
        },
        performer: show.lineup.length
          ? show.lineup.map((name) => ({ '@type': 'MusicGroup', name }))
          : [{ '@type': 'MusicGroup', name: bandData.name }]
      };
    })
  };
}
