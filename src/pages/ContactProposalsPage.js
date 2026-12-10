// src/pages/ContactProposalsPage.js
// Páginas comparativas temporales (solo en Preview) para elegir el diseño y copy de #/contacto.

import { bandData } from '../data/bandData.js';
import { renderSocialLinks } from '../components/socialIcons.js';

const SWITCHER_ITEMS = [
  { key: 'actual', label: 'Actual', path: '/contacto' },
  { key: 'a', label: 'Propuesta A', path: '/contacto-a' },
  { key: 'b', label: 'Propuesta B', path: '/contacto-b' },
  { key: 'c', label: 'Propuesta C', path: '/contacto-c' }
];

export function renderContactSwitcher(activeKey) {
  return `
    <nav class="contact-lab-switcher" aria-label="Comparar propuestas de Contacto">
      <span class="contact-lab-switcher-label">Solo en Preview:</span>
      <div class="contact-lab-tabs">
        ${SWITCHER_ITEMS.map(item => `
          <a href="#${item.path}" class="contact-lab-tab${item.key === activeKey ? ' is-active' : ''}" ${item.key === activeKey ? 'aria-current="page"' : ''}>
            ${item.label}
          </a>
        `).join('')}
      </div>
    </nav>
  `;
}

function getContactEmails() {
  const bookingEmail = bandData.social.email;
  const pressEmail = bandData.contacts.find(c => c.id === 'prensa')?.email ?? bookingEmail;
  return { bookingEmail, pressEmail };
}

function renderSocialStrip() {
  return `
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
  `;
}

export function renderContactProposalA() {
  const { bookingEmail, pressEmail } = getContactEmails();

  return `
    <section class="section" id="contacto-a">
      <div class="ambient-glow ambient-magenta"></div>

      <div class="container" style="position: relative; z-index: 2;">
        ${renderContactSwitcher('a')}

        <div class="section-header">
          <span class="section-tag">ALTO VOLTAJE EN TARIMA</span>
          <h1 class="section-title">
            <span>Lleva a Cumbia Reverb a</span>
            <span class="text-reverb">tu escenario</span>
          </h1>
          <p class="section-subtitle">
            Puro rocanrol sudaca desde ${bandData.location} para festivales, teatros, giras y producciones de gran formato. Sin intermediarios.
          </p>
        </div>

        <div class="contact-lab-grid-3">
          <article class="contact-lab-card contact-lab-card-featured card-glass">
            <span class="contact-lab-num">01</span>
            <h2 class="contact-card-title">Festivales, giras y grandes escenarios</h2>
            <p class="contact-card-desc">
              Show de alto voltaje pensado para festivales, salas de conciertos, teatros, giras compartidas y eventos culturales o de marca. Cuéntanos fecha, ciudad y producción.
            </p>
            <div class="contact-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-booking>
                <span>Proponer una fecha</span>
              </button>
              <a href="mailto:${bookingEmail}" class="btn btn-secondary btn-sm">
                <span>${bookingEmail}</span>
              </a>
            </div>
          </article>

          <article class="contact-lab-card card-glass">
            <span class="contact-lab-num">02</span>
            <h2 class="contact-card-title">Comunidad Cumbia Reverb</h2>
            <p class="contact-card-desc">
              Queremos estar más cerca de ti. Entérate antes que nadie de nuevos lanzamientos, fechas en vivo, preventas y todo lo que viene en camino.
            </p>
            <div class="contact-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-community>
                <span>Entrar a la comunidad</span>
              </button>
            </div>
          </article>

          <article class="contact-lab-card card-glass">
            <span class="contact-lab-num">03</span>
            <h2 class="contact-card-title">Prensa, radio y medios</h2>
            <p class="contact-card-desc">
              Entrevistas, reseñas, sesiones en vivo, cobertura de festivales y material oficial de la banda.
            </p>
            <div class="contact-card-actions">
              <a href="mailto:${pressEmail}" class="btn btn-secondary btn-sm">
                <span>${pressEmail}</span>
              </a>
            </div>
          </article>
        </div>

        ${renderSocialStrip()}
      </div>
    </section>
  `;
}

export function renderContactProposalB() {
  const { bookingEmail, pressEmail } = getContactEmails();

  return `
    <section class="section" id="contacto-b">
      <div class="ambient-glow ambient-magenta"></div>

      <div class="container" style="position: relative; z-index: 2;">
        ${renderContactSwitcher('b')}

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

        <div class="contact-lab-stack">
          <article class="contact-lab-hero-card card-glass">
            <div class="contact-lab-hero-main">
              <span class="badge badge-sancocho">BOOKING &amp; PRODUCCIÓN</span>
              <h2 class="contact-lab-hero-title">Invítanos a tu festival, gira o gran escenario</h2>
              <p class="contact-card-desc">
                Llevamos nuestro show completo a festivales, salas de conciertos, teatros, giras compartidas con otras bandas y eventos culturales o de marca.
              </p>
              <ul class="contact-lab-chips" aria-label="Formatos de presentación">
                <li class="contact-lab-chip">Festivales</li>
                <li class="contact-lab-chip">Salas y Teatros</li>
                <li class="contact-lab-chip">Giras Compartidas</li>
                <li class="contact-lab-chip">Eventos Culturales</li>
                <li class="contact-lab-chip">Eventos de Marca</li>
              </ul>
            </div>

            <div class="contact-lab-hero-actions">
              <button type="button" class="btn btn-primary" data-open-booking>
                <span>Proponer una fecha</span>
              </button>
              <a href="mailto:${bookingEmail}" class="btn btn-secondary btn-sm">
                <span>${bookingEmail}</span>
              </a>
            </div>
          </article>

          <div class="contact-lab-grid-2">
            <article class="contact-lab-card card-glass">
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

            <article class="contact-lab-card card-glass">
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

        ${renderSocialStrip()}
      </div>
    </section>
  `;
}

export function renderContactProposalC() {
  const { bookingEmail, pressEmail } = getContactEmails();

  return `
    <section class="section" id="contacto-c">
      <div class="ambient-glow ambient-magenta"></div>

      <div class="container" style="position: relative; z-index: 2;">
        ${renderContactSwitcher('c')}

        <div class="section-header">
          <span class="section-tag">CONECTA CON LA BANDA</span>
          <h1 class="section-title">
            <span>¿Qué escenario vamos a</span>
            <span class="text-reverb">prender juntos?</span>
          </h1>
          <p class="section-subtitle">
            Puro rocanrol sudaca desde ${bandData.location} para festivales, giras y producciones de gran formato. Sin vueltas ni intermediarios: elige por dónde arrancamos.
          </p>
        </div>

        <div class="contact-lab-grid-3">
          <article class="contact-lab-card contact-lab-card-featured card-glass">
            <span class="badge badge-sancocho">BOOKING &amp; PRODUCCIÓN</span>
            <h2 class="contact-card-title">¿Quieres a Cumbia Reverb en tu festival, gira o gran escenario?</h2>
            <p class="contact-card-desc">
              Llevamos un show de alto voltaje pensado para festivales, salas de conciertos, teatros, giras compartidas y eventos culturales o de marca. Cuéntanos tu ciudad, fecha y producción, y lo cuadramos directo.
            </p>
            <div class="contact-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-booking>
                <span>Proponer una fecha</span>
              </button>
              <a href="mailto:${bookingEmail}" class="btn btn-secondary btn-sm">
                <span>${bookingEmail}</span>
              </a>
            </div>
          </article>

          <article class="contact-lab-card card-glass">
            <span class="badge badge-cromo">COMUNIDAD</span>
            <h2 class="contact-card-title">¿Quieres enterarte antes que los demás?</h2>
            <p class="contact-card-desc">
              Únete a la comunidad de Cumbia Reverb. Recibe primero anuncios de lanzamientos, fechas en vivo, preventas y todo lo que viene en camino antes de que salga en redes.
            </p>
            <div class="contact-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-community>
                <span>Entrar a la comunidad</span>
              </button>
            </div>
          </article>

          <article class="contact-lab-card card-glass">
            <span class="badge badge-cromo">PRENSA &amp; MEDIOS</span>
            <h2 class="contact-card-title">¿Eres medio, radio o prensa?</h2>
            <p class="contact-card-desc">
              Entrevistas, reseñas, sesiones en vivo, cobertura de festivales y material oficial de la banda.
            </p>
            <div class="contact-card-actions">
              <a href="mailto:${pressEmail}" class="btn btn-secondary btn-sm">
                <span>${pressEmail}</span>
              </a>
            </div>
          </article>
        </div>

        ${renderSocialStrip()}
      </div>
    </section>
  `;
}

export function initContactProposalPage() {
  document.querySelectorAll('[data-open-booking]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('bookingModal')?.classList.add('open');
    });
  });
}
