// src/components/ContactSection.js
// Página oficial de contacto (#/contacto): Booking de gran formato, Comunidad y Prensa.

import { bandData } from '../data/bandData.js';
import { renderSocialLinks } from './socialIcons.js';

export function renderContactSection() {
  const bookingEmail = bandData.social.email;
  const pressEmail = bandData.contacts.find(c => c.id === 'prensa')?.email ?? bookingEmail;

  return `
    <section class="section" id="contacto">
      <div class="ambient-glow ambient-magenta"></div>

      <div class="container" style="position: relative; z-index: 2;">
        <div class="section-header">
          <span class="section-tag">BOOKING · COMUNIDAD · PRENSA</span>
          <h1 class="section-title">
            <span>Hagamos ruido</span>
            <span class="text-reverb">en grande</span>
          </h1>
          <p class="section-subtitle">
            Desde ${bandData.location} para Colombia y donde nos inviten. Elige el canal directo según lo que estés armando.
          </p>
        </div>

        <div class="contact-stack">
          <article class="contact-hero-card card-glass">
            <div class="contact-hero-main">
              <span class="badge badge-sancocho">BOOKING &amp; PRODUCCIÓN</span>
              <h2 class="contact-hero-title">Invítanos a tu festival, gira o gran escenario</h2>
              <p class="contact-card-desc">
                Llevamos nuestro show completo a festivales, salas de conciertos, teatros, giras compartidas con otras bandas y eventos culturales o de marca.
              </p>
              <ul class="contact-format-chips" aria-label="Formatos de presentación">
                <li class="contact-format-chip">Festivales</li>
                <li class="contact-format-chip">Salas y Teatros</li>
                <li class="contact-format-chip">Giras Compartidas</li>
                <li class="contact-format-chip">Eventos Culturales</li>
                <li class="contact-format-chip">Eventos de Marca</li>
              </ul>
            </div>

            <div class="contact-hero-actions">
              <button type="button" class="btn btn-primary" data-open-booking>
                <span>Proponer una fecha</span>
              </button>
              <a href="/press/CumbiaReverb_EPK.pdf" download="CumbiaReverb_EPK.pdf" rel="nofollow" class="btn btn-secondary btn-sm">
                <span>Descargar EPK (PDF)</span>
              </a>
              <a href="mailto:${bookingEmail}" class="btn btn-secondary btn-sm">
                <span>${bookingEmail}</span>
              </a>
            </div>
          </article>

          <div class="contact-secondary-grid">
            <article class="contact-secondary-card card-glass">
              <span class="badge badge-cromo">COMUNIDAD</span>
              <h2 class="contact-card-title">Sé parte de la lista</h2>
              <p class="contact-card-desc">
                Se vienen cositas. Recibe primero anuncios de lanzamientos, fechas en vivo y preventas antes de que salgan en redes.
              </p>
              <div class="contact-card-actions">
                <button type="button" class="btn btn-primary btn-sm" data-open-community>
                  <span>Unirme a la comunidad</span>
                </button>
              </div>
            </article>

            <article class="contact-secondary-card card-glass">
              <span class="badge badge-cromo">PRENSA &amp; MEDIOS</span>
              <h2 class="contact-card-title">Prensa, radio y sesiones</h2>
              <p class="contact-card-desc">
                Entrevistas, reseñas, cobertura de festivales, fotografía y material oficial.
              </p>
              <div class="contact-card-actions">
                <a href="mailto:${pressEmail}" class="btn btn-secondary btn-sm">
                  <span>${pressEmail}</span>
                </a>
              </div>
            </article>
          </div>
        </div>

        <div class="contact-social">
          <p>También estamos en</p>
          <div class="contact-social-icons">
            ${renderSocialLinks({
              className: 'contact-social-icon',
              size: 22,
              only: ['instagram', 'youtube', 'spotify', 'youtube-music', 'tiktok']
            })}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initContactSection() {
  document.querySelectorAll('[data-open-booking]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('bookingModal')?.classList.add('open');
    });
  });
}
