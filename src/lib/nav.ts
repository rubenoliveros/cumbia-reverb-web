// src/lib/nav.ts
// Registro central de navegación para Navbar, drawer móvil y Footer.

import { albums, albumPath, albumMeta } from '../data/musicData';

export interface NavChild {
  path: string;
  title: string;
  menuLabel: string;
  image?: string;
  meta?: string;
}

export interface NavItem {
  path: string;
  title: string;
  menuLabel: string;
  icon: string;
  group: 'main' | 'pro';
  children?: NavChild[];
}

export const navItems: NavItem[] = [
  {
    path: '/banda/',
    title: 'Banda',
    menuLabel: 'La Banda',
    icon: '⚡',
    group: 'main'
  },
  {
    path: '/discos/',
    title: 'Discos',
    menuLabel: 'Discos',
    icon: '💿',
    group: 'main',
    children: albums.map((album) => ({
      path: albumPath(album),
      title: album.title,
      menuLabel: album.title,
      image: album.cover,
      meta: albumMeta(album)
    }))
  },
  {
    path: '/en-vivo/',
    title: 'En Vivo',
    menuLabel: 'Conciertos & Toques',
    icon: '🎟️',
    group: 'main'
  },
  {
    path: '/contacto/',
    title: 'Contacto',
    menuLabel: 'Contacto & Booking',
    icon: '✉️',
    group: 'pro'
  }
];
