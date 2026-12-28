// src/utils/legacyHash.ts
// Redirección transparente de rutas hash heredadas (ej. cumbiareverb.com/#/en-vivo o #musica)
// hacia URLs limpias (SSG) para no romper enlaces del EPK PDF ni redes sociales.

const HASH_MAP: Record<string, string> = {
  hero: '/',
  musica: '/discos/sancocho-pa-ratas/',
  integrantes: '/banda/',
  gira: '/en-vivo/',
  contacto: '/contacto/'
};

const ALIAS_MAP: Record<string, string> = {
  '/': '/',
  '/banda': '/banda/',
  '/discos': '/discos/',
  '/discos/nuevo-ep': '/discos/nuevo-ep/',
  '/discos/sancocho-pa-ratas': '/discos/sancocho-pa-ratas/',
  '/sancocho': '/discos/sancocho-pa-ratas/',
  '/musica': '/discos/sancocho-pa-ratas/',
  '/en-vivo': '/en-vivo/',
  '/gira': '/en-vivo/',
  '/toques': '/en-vivo/',
  '/conciertos': '/en-vivo/',
  '/contacto': '/contacto/',
  '/privacidad': '/privacidad/'
};

export function resolveLegacyHash(hash: string): string | null {
  if (!hash || hash === '#') return null;

  if (hash.startsWith('#/')) {
    const clean = hash.slice(1).split('?')[0].replace(/\/+$/, '') || '/';
    return ALIAS_MAP[clean] ?? null;
  }

  const anchor = hash.slice(1);
  return HASH_MAP[anchor] ?? null;
}

export function redirectLegacyHashIfNeeded(): boolean {
  const target = resolveLegacyHash(window.location.hash);
  if (!target) return false;
  const current = window.location.pathname.endsWith('/')
    ? window.location.pathname
    : `${window.location.pathname}/`;
  if (target === current && !window.location.hash.startsWith('#/')) return false;
  window.location.replace(target);
  return true;
}
