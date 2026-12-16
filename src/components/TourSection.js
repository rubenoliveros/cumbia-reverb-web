// src/components/TourSection.js
// Sección de gira: próximos conciertos (con afiche ampliable) y archivo de toques pasados
// preparado para recuentos, galerías locales y enlaces a Instagram.

import { tourData, getUpcomingShows, getPastShows, getShowTicketLink, getShowMapsUrl } from '../data/tourData.js';
import { isPending } from '../data/bandData.js';
import { socialIcon } from './socialIcons.js';

function statusBadgeClass(type) {
  if (type === 'danger') return 'badge-sancocho';
  if (type === 'warning') return 'badge-hueso';
  if (type === 'neutral') return 'badge-cromo';
  return 'badge-success';
}

function guestBands(lineup = []) {
  return lineup.filter(band => band.toLowerCase() !== 'cumbia reverb');
}

function renderPosterTrigger(show, { isPast = false } = {}) {
  if (!show.poster) return '';
  const alt = `Afiche de ${show.title ?? show.venue}`;
  const width = isPast ? 120 : 160;
  const height = isPast ? 154 : 256;

  return `
    <button type="button" class="tour-poster-trigger${isPast ? ' past-show-poster-trigger' : ''}" data-lightbox-src="${show.poster}" data-lightbox-alt="${alt}"${show.posterVideo ? ` data-lightbox-video="${show.posterVideo}"` : ''} aria-label="Ver afiche completo de ${show.title ?? show.venue}">
      <img src="${show.poster}" alt="${alt}" class="tour-poster-thumb" width="${width}" height="${height}" loading="lazy" decoding="async" />
      ${show.posterVideo ? `<video class="tour-poster-thumb tour-poster-video" data-video-src="${show.posterVideo}" poster="${show.poster}" muted loop playsinline preload="none" aria-hidden="true"></video>` : ''}
      <span class="tour-poster-zoom">Ver afiche</span>
    </button>
  `;
}

function renderUpcomingVenue(show) {
  const mapsUrl = getShowMapsUrl(show);
  if (show.address && mapsUrl) {
    const addrLink = `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="tour-address-link" aria-label="Abrir ${show.address} en Google Maps">${socialIcon('map-pin', 14)}<span>${show.address}</span><span aria-hidden="true">↗</span></a>`;
    return show.venue ? `${show.venue} · ${addrLink}` : addrLink;
  }
  if (!show.address && show.venue && mapsUrl) {
    return `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="tour-address-link" aria-label="Ver ${show.venue} en Google Maps">${socialIcon('map-pin', 14)}<span>${show.venue}</span><span aria-hidden="true">↗</span></a>`;
  }
  return [show.venue, show.address].filter(Boolean).join(' · ');
}

function renderUpcomingCard(show) {
  const guests = guestBands(show.lineup);
  const venueHtml = renderUpcomingVenue(show);
  const ticket = getShowTicketLink(show);

  return `
    <article class="tour-card${show.poster ? ' tour-card-with-poster' : ''}" id="${show.id}">
      ${renderPosterTrigger(show, { isPast: false })}

      <div class="tour-card-body">
        <div class="tour-date-box">
          <span class="tour-date-day">${show.date}</span>
          ${show.time ? `<span class="tour-date-time">${show.time}</span>` : ''}
        </div>

        <div class="tour-venue-box">
          ${show.title ? `<h3 class="tour-event-title">${show.title}</h3>` : ''}
          <h4 class="tour-city">${show.city}</h4>
          <p class="tour-venue">${venueHtml}</p>
          ${guests.length > 0 ? `<p class="tour-lineup">Con ${guests.join(' · ')}</p>` : ''}
          ${show.price ? `<p class="tour-price">${show.price}</p>` : ''}
        </div>

        <div class="tour-status-box">
          <span class="badge ${statusBadgeClass(show.statusType)}">
            ${show.status}
          </span>

          ${ticket ? `
          <a href="${ticket.url}" target="_blank" rel="noopener noreferrer" class="btn ${ticket.isWhatsapp ? 'btn-whatsapp' : 'btn-primary'} btn-sm">
            ${ticket.isWhatsapp ? socialIcon('whatsapp', 16) : ''}
            <span>${ticket.label}</span>
          </a>` : ''}
        </div>
      </div>
    </article>
  `;
}

function renderPastCard(show) {
  const hasRecap = !isPending(show.recap);
  const photos = Array.isArray(show.photos) ? show.photos : [];
  const hasPhotos = photos.length > 0;
  const hasGalleryUrl = Boolean(show.galleryUrl);
  const hasInstagram = Boolean(show.instagramUrl);
  const guests = guestBands(show.lineup);
  const venueLine = [show.venue, show.address, show.city].filter(Boolean).join(' · ');

  let galleryCta;
  if (hasPhotos) {
    galleryCta = `
      <button type="button" class="btn btn-secondary btn-sm past-show-gallery-btn" data-open-gallery="${show.id}">
        <span>Ver galería (${photos.length})</span>
      </button>`;
  } else if (hasGalleryUrl) {
    galleryCta = `
      <a href="${show.galleryUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm past-show-gallery-btn">
        <span>Ver galería ↗</span>
      </a>`;
  } else if (hasInstagram) {
    galleryCta = `
      <a href="${show.instagramUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-instagram btn-sm past-show-ig-btn">
        ${socialIcon('instagram', 16)}
        <span>Ver galería ↗</span>
      </a>`;
  } else {
    galleryCta = `
      <button type="button" class="btn btn-gallery-soon btn-sm" disabled aria-disabled="true">
        <span>Galería pronto</span>
      </button>`;
  }

  return `
    <article class="past-show-card${show.poster ? ' past-show-card-with-poster' : ''}" id="${show.id}">
      ${renderPosterTrigger(show, { isPast: true })}

      <div class="past-show-content">
        <div class="past-show-head">
          <div class="tour-date-box">
            <span class="tour-date-day">${show.date}</span>
            ${show.time ? `<span class="tour-date-time">${show.time}</span>` : ''}
          </div>

          <div class="tour-venue-box">
            ${show.title ? `<h4 class="past-show-title">${show.title}</h4>` : ''}
            <p class="tour-venue">${venueLine}</p>
            ${guests.length > 0 ? `<p class="tour-lineup">Con ${guests.join(' · ')}</p>` : ''}
          </div>

          ${galleryCta}
        </div>

        ${hasRecap ? `<p class="past-show-recap">${show.recap}</p>` : ''}

        ${hasPhotos ? `
          <div class="past-show-gallery" aria-label="Fotos de ${show.title ?? show.venue}">
            ${photos.map((photo, idx) => {
              const src = typeof photo === 'string' ? photo : photo.src;
              const alt = typeof photo === 'string' ? `Foto ${idx + 1} de ${show.title ?? show.venue}` : (photo.alt || `Foto ${idx + 1}`);
              return `
                <button type="button" class="past-photo-btn" data-lightbox-src="${src}" data-lightbox-alt="${alt}">
                  <img src="${src}" alt="${alt}" loading="lazy" decoding="async" />
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    </article>
  `;
}

function groupByYear(list) {
  const groups = new Map();
  for (const show of list) {
    const year = show.rawDate?.slice(0, 4) || 'Archivo';
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(show);
  }
  return [...groups.entries()];
}

export function renderTourSection() {
  const upcomingShows = getUpcomingShows();
  const pastShows = getPastShows();

  return `
    <section class="section section-alt" id="en-vivo">
      <div class="ambient-glow ambient-rayo"></div>

      <div class="container" style="position: relative; z-index: 2;">
        <div class="section-header">
          <span class="section-tag">EN TARIMA</span>
          <h2 class="section-title">
            <span>Conciertos &</span>
            <span class="text-gradient-fuego">Toques</span>
          </h2>
          <p class="section-subtitle">
            ${tourData.description}
          </p>
        </div>

        <div class="tour-list">
          ${upcomingShows.length === 0 ? `
            <p class="section-subtitle">Próximas fechas muy pronto. ¿Nos quieres en tu ciudad? Escríbenos.</p>
          ` : upcomingShows.map(renderUpcomingCard).join('')}
        </div>

        ${pastShows.length > 0 ? `
          <div class="tour-past-block" id="toques-pasados">
            <div class="tour-past-header">
              <span class="section-tag">Archivo en vivo</span>
              <h3 class="tour-past-heading">Toques pasados</h3>
              <p class="tour-past-subtitle">Historial de presentaciones. Próximamente iremos sumando recuentos y fotos de cada fecha.</p>
            </div>

            ${groupByYear(pastShows).map(([year, yearShows]) => `
              <div class="tour-past-year-group">
                <div class="tour-past-year-bar">
                  <span class="tour-past-year">${year}</span>
                  <span class="tour-past-year-count">${yearShows.length} ${yearShows.length === 1 ? 'toque' : 'toques'}</span>
                </div>
                <div class="tour-past-list">
                  ${yearShows.map(renderPastCard).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <!-- Tour Booking CTA Banner -->
        <div class="tour-cta-box">
          <div>
            <h3 style="font-size: 1.45rem; font-weight: 900; margin-bottom: ${tourData.bookingCta.subtitle ? '8px' : '0'};">${tourData.bookingCta.title}</h3>
            ${tourData.bookingCta.subtitle ? `<p style="font-size: 0.95rem; color: var(--color-text-subtle);">${tourData.bookingCta.subtitle}</p>` : ''}
          </div>
          <button class="btn btn-primary" id="tourCtaBookingBtn">
            <span>${tourData.bookingCta.buttonText}</span>
          </button>
        </div>
      </div>

      <div class="tour-lightbox" id="tourLightbox" role="dialog" aria-modal="true" aria-label="Vista ampliada" hidden>
        <button type="button" class="tour-lightbox-close" id="tourLightboxClose" aria-label="Cerrar imagen">✕</button>
        <div class="tour-lightbox-stage" id="tourLightboxStage"></div>
      </div>
    </section>
  `;
}

export function initTourSection() {
  const triggerModal = () => {
    document.getElementById('bookingModal')?.classList.add('open');
  };

  document.getElementById('tourCtaBookingBtn')?.addEventListener('click', triggerModal);

  const lightbox = document.getElementById('tourLightbox');
  const lightboxStage = document.getElementById('tourLightboxStage');
  const lightboxClose = document.getElementById('tourLightboxClose');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection?.saveData);
  const posterVideos = Array.from(document.querySelectorAll('.tour-poster-video[data-video-src]'));
  let videoObserver = null;

  if (posterVideos.length > 0 && !reducedMotion && !saveData && 'IntersectionObserver' in window) {
    videoObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const video = entry.target;
        if (entry.isIntersecting) {
          if (!video.getAttribute('src')) {
            video.src = video.dataset.videoSrc;
            video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
          }
          video.play()?.catch(() => {});
        } else {
          video.pause();
        }
      }
    }, { rootMargin: '120px 0px', threshold: 0.15 });

    posterVideos.forEach(v => videoObserver.observe(v));
  }

  const closeLightbox = () => {
    if (!lightbox) return;
    lightboxStage?.querySelectorAll('video').forEach(v => v.pause());
    lightbox.hidden = true;
    lightbox.classList.remove('open');
    if (lightboxStage) lightboxStage.innerHTML = '';
  };

  document.querySelectorAll('[data-lightbox-src]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!lightbox || !lightboxStage) return;
      const src = btn.getAttribute('data-lightbox-src');
      if (!src) return;
      const alt = btn.getAttribute('data-lightbox-alt') || '';
      const videoSrc = btn.getAttribute('data-lightbox-video');

      if (videoSrc) {
        const video = document.createElement('video');
        video.src = videoSrc;
        video.poster = src;
        video.controls = true;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.autoplay = !reducedMotion;
        video.className = 'tour-lightbox-img tour-lightbox-video';
        video.setAttribute('aria-label', alt);
        lightboxStage.replaceChildren(video);
        if (!reducedMotion) {
          video.play()?.catch(() => {});
        }
      } else {
        const img = document.createElement('img');
        img.src = src;
        img.alt = alt;
        img.className = 'tour-lightbox-img';
        lightboxStage.replaceChildren(img);
      }

      lightbox.hidden = false;
      lightbox.classList.add('open');
      lightboxClose?.focus();
    });
  });

  document.querySelectorAll('[data-open-gallery]').forEach(btn => {
    btn.addEventListener('click', () => {
      const showId = btn.getAttribute('data-open-gallery');
      const card = showId ? document.getElementById(showId) : null;
      card?.querySelector('.past-photo-btn')?.click();
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  const onKeyDown = e => {
    if (e.key === 'Escape' && lightbox?.classList.contains('open')) closeLightbox();
  };
  document.addEventListener('keydown', onKeyDown);

  return () => {
    videoObserver?.disconnect();
    posterVideos.forEach(v => v.pause());
    lightboxStage?.querySelectorAll('video').forEach(v => v.pause());
    document.removeEventListener('keydown', onKeyDown);
  };
}
