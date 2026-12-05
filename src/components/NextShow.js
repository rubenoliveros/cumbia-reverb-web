// src/components/NextShow.js
// Próxima fecha en vivo + llamada a booking. Se usa en la Home y en la página del disco.

import { tourData, getUpcomingShows } from '../data/tourData.js';

export function renderNextShow({ title = 'Próximo <span class="text-reverb">concierto</span>' } = {}) {
  const show = getUpcomingShows()[0];
  const venueSummary = show
    ? [show.venue, show.address, show.city].filter(Boolean).join(' · ')
    : '';

  return `
    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">En vivo</span>
          <h2 class="section-title">${title}</h2>
        </div>

        <div class="next-show">
          ${show ? `
            <div class="next-show-card${show.poster ? ' next-show-card-with-poster' : ''}">
              ${show.poster ? `
                <a href="#/en-vivo" class="next-show-poster-link" aria-label="Ver detalles de ${show.title ?? show.venue}">
                  <img src="${show.poster}" alt="Afiche de ${show.title ?? show.venue}" class="next-show-poster" width="96" height="154" loading="lazy" />
                </a>
              ` : ''}
              <div class="next-show-date-col">
                <span class="next-show-date">${show.date}</span>
                ${show.time ? `<span class="next-show-time">${show.time}</span>` : ''}
              </div>
              <div>
                <h3 class="next-show-city">${show.title ?? show.city}</h3>
                <p class="next-show-venue">${venueSummary}</p>
                ${show.price ? `<p class="next-show-price">${show.price}</p>` : ''}
              </div>
              <a href="#/en-vivo" class="btn btn-secondary btn-sm"><span>Ver conciertos</span></a>
            </div>
          ` : `
            <p class="section-subtitle">Próximas fechas muy pronto.</p>
          `}

          <div class="next-show-cta">
            <p>${tourData.bookingCta.subtitle}</p>
            <button class="btn btn-primary" data-open-booking><span>Cotizar Fecha</span></button>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initNextShow() {
  document.querySelectorAll('[data-open-booking]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('bookingModal')?.classList.add('open');
    });
  });
}
