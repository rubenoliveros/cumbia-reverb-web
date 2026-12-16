// src/components/NextShow.js
// Próxima fecha en vivo + llamada a booking. Se usa en la Home y en la página del disco.

import { tourData, getUpcomingShows, getShowTicketLink, getShowMapsUrl } from '../data/tourData.js';
import { socialIcon } from './socialIcons.js';

export function renderNextShow({ title = 'Próximo <span class="text-reverb">concierto</span>' } = {}) {
  const show = getUpcomingShows()[0];
  const ticket = show ? getShowTicketLink(show) : null;
  const mapsUrl = show ? getShowMapsUrl(show) : null;
  let venueSummary = '';
  if (show) {
    if (show.address && mapsUrl) {
      const addrLink = `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="tour-address-link" aria-label="Abrir ${show.address} en Google Maps">${socialIcon('map-pin', 14)}<span>${show.address}</span><span aria-hidden="true">↗</span></a>`;
      venueSummary = [show.venue, addrLink, show.city].filter(Boolean).join(' · ');
    } else if (!show.address && show.venue && mapsUrl) {
      const venueLink = `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="tour-address-link" aria-label="Ver ${show.venue} en Google Maps">${socialIcon('map-pin', 14)}<span>${show.venue}</span><span aria-hidden="true">↗</span></a>`;
      venueSummary = [venueLink, show.city].filter(Boolean).join(' · ');
    } else {
      venueSummary = [show.venue, show.address, show.city].filter(Boolean).join(' · ');
    }
  }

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
                  <img src="${show.poster}" alt="Afiche de ${show.title ?? show.venue}" class="next-show-poster" width="96" height="154" loading="lazy" decoding="async" />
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
              <div class="next-show-actions">
                ${ticket ? `
                  <a href="${ticket.url}" target="_blank" rel="noopener noreferrer" class="btn ${ticket.isWhatsapp ? 'btn-whatsapp' : 'btn-primary'} btn-sm">
                    ${ticket.isWhatsapp ? socialIcon('whatsapp', 16) : ''}
                    <span>${ticket.label}</span>
                  </a>
                ` : ''}
                <a href="#/en-vivo" class="btn btn-secondary btn-sm"><span>Ver conciertos</span></a>
              </div>
            </div>
          ` : `
            <p class="section-subtitle">Próximas fechas muy pronto.</p>
          `}

          <div class="next-show-cta">
            <button class="btn btn-primary" data-open-booking><span>Contáctanos</span></button>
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
