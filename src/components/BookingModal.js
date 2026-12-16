// src/components/BookingModal.js
// Modal híbrido de contratación: envío directo (Worker + D1 + Email) y atajos a Gmail / copiar correo.

import { bandData } from '../data/bandData.js';
import { community } from '../data/siteConfig.js';
import { loadTurnstileApi } from '../utils/turnstile.js';

export function renderBookingModal() {
  return `
    <div class="modal-overlay" id="bookingModal" role="dialog" aria-modal="true" aria-labelledby="bookingModalTitle">
      <div class="modal-window booking-modal-window">
        <button class="modal-close-btn" id="closeBookingModalBtn" type="button" aria-label="Cerrar">&times;</button>

        <div class="booking-header">
          <span class="badge badge-cromo">BOOKING &amp; PRODUCCIÓN</span>
          <h3 class="booking-title" id="bookingModalTitle">Cuéntanos qué escenario estás armando</h3>
          <p class="booking-subtitle">
            Festivales, salas de conciertos, giras compartidas, eventos culturales y producciones de marca. Déjanos los datos clave y te respondemos directo desde ${bandData.location}.
          </p>
        </div>

        <form id="bookingForm" autocomplete="on" novalidate>
          <div class="form-group">
            <label class="form-label" for="bookingEventName">Nombre del Evento o Festival *</label>
            <input type="text" id="bookingEventName" name="eventName" class="form-control" placeholder="Ej: Festival Selva Viva / Gira Nacional" required />
          </div>

          <div class="booking-grid-2">
            <div class="form-group">
              <label class="form-label" for="bookingCity">Ciudad y País *</label>
              <input type="text" id="bookingCity" name="city" class="form-control" placeholder="Ej: Bogotá, Colombia" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="bookingDate">Fecha Estimada *</label>
              <input type="date" id="bookingDate" name="eventDate" class="form-control" required />
            </div>
          </div>

          <div class="booking-grid-2">
            <div class="form-group">
              <label class="form-label" for="bookingType">Tipo de Evento *</label>
              <select id="bookingType" name="eventType" class="form-control">
                <option value="Festival al Aire Libre / Masivo">Festival al Aire Libre / Masivo</option>
                <option value="Sala de Conciertos / Teatro">Sala de Conciertos / Teatro</option>
                <option value="Gira / Fecha Compartida">Gira / Fecha Compartida</option>
                <option value="Evento Cultural o Universitario">Evento Cultural o Universitario</option>
                <option value="Evento Corporativo / de Marca">Evento Corporativo / de Marca</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="bookingContactName">Tu Nombre o Productora *</label>
              <input type="text" id="bookingContactName" name="name" class="form-control" autocomplete="name" placeholder="Ej: Juan Producciones" required />
            </div>
          </div>

          <div class="booking-grid-2">
            <div class="form-group">
              <label class="form-label" for="bookingEmail">Tu Correo Electrónico *</label>
              <input type="email" id="bookingEmail" name="email" class="form-control" autocomplete="email" inputmode="email" placeholder="tu@correo.com" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="bookingPhone">Teléfono / WhatsApp *</label>
              <input type="tel" id="bookingPhone" name="tel" class="form-control" autocomplete="tel" inputmode="tel" placeholder="+57 300 000 0000" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="bookingMessage">Detalles Adicionales / Requerimientos</label>
            <textarea id="bookingMessage" name="message" class="form-control" rows="2" placeholder="Aforo estimado, escenario y rider técnico disponible, cartel, horarios..."></textarea>
          </div>

          <div class="booking-turnstile-wrap">
            <div id="bookingTurnstile"></div>
          </div>

          <p class="booking-feedback" id="bookingFeedback" role="alert" aria-live="polite"></p>

          <div class="booking-primary-actions">
            ${bandData.social.whatsappNumber ? `
            <button type="button" class="btn btn-whatsapp" id="sendBookingWhatsappBtn" style="flex: 1;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.634.07-.941.07-1.579-.001-3.056-.902-3.856-2.285-.027-.047-.052-.095-.076-.144-.457-.919-.472-1.928-.041-2.774.135-.266.39-.427.674-.427.102 0 .204.021.299.066.257.121.573.743.64 1.002.045.176.023.364-.061.517-.058.106-.134.195-.213.289-.092.109-.19.224-.135.39.117.352.535 1.01 1.085 1.488.584.507 1.139.73 1.472.842.148.05.297.027.4-.083.129-.138.314-.407.452-.619.123-.189.289-.226.471-.157.17.065 1.077.507 1.263.599.186.092.311.138.356.216.045.078.045.452-.099.858z"/>
              </svg>
              <span>Enviar por WhatsApp</span>
            </button>` : ''}

            <button type="submit" class="btn btn-primary" id="submitBookingBtn" style="flex: 1;">
              <span>Enviar propuesta</span>
            </button>
          </div>

          <p class="booking-privacy-note">
            Al enviar aceptas el <a href="#/privacidad" id="bookingPrivacyLink">Aviso de Privacidad</a> de Cumbia Reverb.
          </p>

          <div class="booking-copy-row">
            <span>¿Prefieres escribir desde tu cuenta?</span>
            <div class="booking-alt-actions">
              <button type="button" class="booking-copy-btn" id="openBookingGmailBtn">Abrir en Gmail</button>
              <button type="button" class="booking-copy-btn" id="copyBookingEmailBtn">Copiar ${bandData.social.email}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function initBookingModal() {
  const modal = document.getElementById('bookingModal');
  const form = document.getElementById('bookingForm');
  const closeBtn = document.getElementById('closeBookingModalBtn');
  const sendWhatsappBtn = document.getElementById('sendBookingWhatsappBtn');
  const submitBtn = document.getElementById('submitBookingBtn');
  const submitLabel = submitBtn?.querySelector('span');
  const feedbackEl = document.getElementById('bookingFeedback');
  const turnstileMount = document.getElementById('bookingTurnstile');
  const openGmailBtn = document.getElementById('openBookingGmailBtn');
  const copyEmailBtn = document.getElementById('copyBookingEmailBtn');
  const privacyLink = document.getElementById('bookingPrivacyLink');

  if (!modal || !form) return;

  let bookingWidgetId;
  let bookingToken = '';
  let toastTimer = null;

  const setFeedback = (msg = '') => {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.classList.toggle('visible', Boolean(msg));
  };

  const closeModal = () => {
    setFeedback('');
    modal.classList.remove('open');
  };

  function showToast(message) {
    const toast = document.getElementById('globalToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  }

  async function ensureBookingTurnstile() {
    if (!turnstileMount || bookingWidgetId !== undefined) return;
    try {
      const turnstile = await loadTurnstileApi();
      if (bookingWidgetId !== undefined) return;
      bookingWidgetId = turnstile.render('#bookingTurnstile', {
        sitekey: community.turnstileSiteKey,
        action: 'booking',
        theme: 'dark',
        callback: (token) => {
          bookingToken = token;
          setFeedback('');
        },
        'expired-callback': () => {
          bookingToken = '';
        },
        'error-callback': () => {
          bookingToken = '';
          setFeedback('No pudimos cargar la verificación anti-bots. Usa "Abrir en Gmail" o copia el correo.');
        }
      });
    } catch {
      setFeedback('No pudimos cargar la verificación anti-bots. Usa "Abrir en Gmail" o copia el correo.');
    }
  }

  const classObserver = new MutationObserver(() => {
    if (modal.classList.contains('open')) {
      setFeedback('');
      ensureBookingTurnstile();
    }
  });
  classObserver.observe(modal, { attributes: true, attributeFilter: ['class'] });
  if (modal.classList.contains('open')) ensureBookingTurnstile();

  closeBtn?.addEventListener('click', closeModal);
  privacyLink?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  function getFormData() {
    const eventName = document.getElementById('bookingEventName')?.value.trim() || '';
    const city = document.getElementById('bookingCity')?.value.trim() || '';
    const eventDate = document.getElementById('bookingDate')?.value.trim() || '';
    const eventType = document.getElementById('bookingType')?.value.trim() || 'Otro Formato';
    const contactName = document.getElementById('bookingContactName')?.value.trim() || '';
    const email = document.getElementById('bookingEmail')?.value.trim() || '';
    const phone = document.getElementById('bookingPhone')?.value.trim() || '';
    const message = document.getElementById('bookingMessage')?.value.trim() || '';

    return { eventName, city, eventDate, eventType, contactName, email, phone, message };
  }

  form.addEventListener('input', () => setFeedback(''));
  form.addEventListener('change', () => setFeedback(''));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setFeedback('');

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      const isEmailError = firstInvalid?.type === 'email' && !firstInvalid.validity.valueMissing;
      setFeedback(
        isEmailError
          ? 'Ingresa un correo electrónico válido para poder responderte.'
          : 'Completa los campos obligatorios marcados con * antes de enviar.'
      );
      firstInvalid?.focus();
      return;
    }

    if (!bookingToken) {
      setFeedback('Espera un momento a que se complete la verificación de seguridad.');
      return;
    }

    const data = getFormData();
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Enviando...';

    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          turnstileToken: bookingToken
        })
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result?.ok) {
        setFeedback(result?.error || 'No pudimos enviar tu solicitud. Puedes usar "Abrir en Gmail" o copiar el correo.');
        return;
      }

      form.reset();
      closeModal();
      showToast(`¡Solicitud enviada! Te responderemos pronto desde ${bandData.social.email}.`);
    } catch {
      setFeedback('Error de conexión. Puedes usar "Abrir en Gmail" o copiar el correo.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Enviar propuesta';
      bookingToken = '';
      if (bookingWidgetId !== undefined && window.turnstile) {
        window.turnstile.reset(bookingWidgetId);
      }
    }
  });

  sendWhatsappBtn?.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const data = getFormData();
    const text = `¡Hola Cumbia Reverb! 🎸🌴 Deseo cotizar una fecha con la banda:\n\n• Evento: ${data.eventName}\n• Tipo: ${data.eventType}\n• Ciudad/País: ${data.city}\n• Fecha tentativa: ${data.eventDate}\n• Contacto: ${data.contactName} (${data.email} / ${data.phone})\n• Notas: ${data.message || 'Sin notas adicionales'}\n\nQuedo atento a disponibilidad y propuesta económica. ¡Gracias!`;

    const url = `https://wa.me/${bandData.social.whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    closeModal();
  });

  openGmailBtn?.addEventListener('click', () => {
    const data = getFormData();
    const eventLabel = data.eventName || 'Evento';
    const cityLabel = data.city || 'Por definir';
    const subject = `Solicitud de Concierto: ${eventLabel} (${cityLabel})`;
    const body = `Estimado equipo de Cumbia Reverb,\n\nMe pongo en contacto para solicitar disponibilidad y cotización para el siguiente evento:\n\nEvento: ${eventLabel}\nTipo: ${data.eventType}\nCiudad/País: ${cityLabel}\nFecha: ${data.eventDate || 'Por definir'}\nContacto: ${data.contactName || 'Promotor'}\nCorreo: ${data.email || 'Por definir'}\nTeléfono: ${data.phone || 'Por definir'}\n\nDetalles adicionales:\n${data.message || 'Sin notas adicionales'}\n\nSaludos cordiales,\n${data.contactName || 'Promotor'}`;

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(bandData.social.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  });

  copyEmailBtn?.addEventListener('click', async () => {
    const email = bandData.social.email;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = email;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(tempInput);
        if (!copied) throw new Error('execCommand copy failed');
      }
      showToast(`Correo copiado: ${email}`);
    } catch {
      showToast(`Copia manualmente: ${email}`);
    }
  });
}
