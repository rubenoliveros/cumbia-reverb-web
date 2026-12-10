// src/components/CommunityPopup.js
// Pop-up cercano y no intrusivo para unir fans a la lista de novedades (D1 + Turnstile).

import { community } from '../data/siteConfig.js';

const STORAGE_KEY = 'cr_community_state';
const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let openPopupHandler = null;
let turnstileScriptPromise = null;

function readStorageState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStorageState(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignorar en navegación privada estricta
  }
}

function shouldAutoOpen() {
  if (window.location.hash.startsWith('#/privacidad')) return false;
  const state = readStorageState();
  if (state.subscribed) return false;
  if (typeof state.dismissedUntil === 'number' && Date.now() < state.dismissedUntil) return false;
  return true;
}

function loadTurnstileApi() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-turnstile-api]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.turnstile), { once: true });
      existing.addEventListener('error', () => reject(new Error('No se pudo cargar Turnstile.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-turnstile-api', 'true');
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error('Turnstile no disponible.'));
    };
    script.onerror = () => reject(new Error('No se pudo cargar Turnstile.'));
    document.head.appendChild(script);
  });

  turnstileScriptPromise.catch(() => {
    turnstileScriptPromise = null;
  });

  return turnstileScriptPromise;
}

export function renderCommunityPopup() {
  return `
    <div class="modal-overlay" id="communityModal" role="dialog" aria-modal="true" aria-labelledby="communityModalTitle">
      <div class="modal-window community-modal-window">
        <button class="modal-close-btn" id="closeCommunityModalBtn" type="button" aria-label="Cerrar">&times;</button>

        <div class="community-header">
          <span class="badge badge-cromo">COMUNIDAD CUMBIA REVERB</span>
          <h3 class="community-title" id="communityModalTitle">Se vienen cositas</h3>
          <p class="community-subtitle">
            Queremos estar más cerca de ti. Déjanos tu correo —y tu número si quieres— para enterarte antes que nadie de nuevos temas, toques y sorpresas.
          </p>
        </div>

        <form id="communityForm" autocomplete="on">
          <div class="form-group">
            <label class="form-label" for="communityEmail">Tu correo *</label>
            <input
              type="email"
              id="communityEmail"
              name="email"
              class="form-control"
              autocomplete="email"
              inputmode="email"
              placeholder="tu@correo.com"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="communityPhone">Teléfono / WhatsApp (opcional)</label>
            <input
              type="tel"
              id="communityPhone"
              name="tel"
              class="form-control"
              autocomplete="tel"
              inputmode="tel"
              placeholder="+57 300 000 0000"
            />
          </div>

          <div class="community-turnstile-wrap">
            <div id="communityTurnstile"></div>
          </div>

          <label class="community-consent" for="communityConsent">
            <input type="checkbox" id="communityConsent" required />
            <span>
              Acepto el <a href="#/privacidad" id="communityPrivacyLink">Aviso de Privacidad</a> para recibir novedades de Cumbia Reverb.
            </span>
          </label>

          <p class="community-feedback" id="communityFeedback" role="alert" aria-live="polite"></p>

          <div class="community-actions">
            <button type="submit" class="btn btn-primary" id="communitySubmitBtn">
              <span>Quiero enterarme primero</span>
            </button>
            <button type="button" class="community-dismiss-btn" id="communityDismissBtn">
              Ahora no
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function openCommunityPopup(source = 'manual') {
  openPopupHandler?.(source);
}

export function initCommunityPopup() {
  const modal = document.getElementById('communityModal');
  const form = document.getElementById('communityForm');
  const closeBtn = document.getElementById('closeCommunityModalBtn');
  const dismissBtn = document.getElementById('communityDismissBtn');
  const privacyLink = document.getElementById('communityPrivacyLink');
  const emailInput = document.getElementById('communityEmail');
  const phoneInput = document.getElementById('communityPhone');
  const feedbackEl = document.getElementById('communityFeedback');
  const submitBtn = document.getElementById('communitySubmitBtn');
  const submitLabel = submitBtn?.querySelector('span');
  const turnstileMount = document.getElementById('communityTurnstile');

  if (!modal || !form || !submitBtn) return;

  let widgetId;
  let currentToken = '';
  let activeSource = 'popup';
  let toastTimer = null;
  let autoTimer = null;
  let autoCancelled = false;

  const setFeedback = (msg = '') => {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.classList.toggle('visible', Boolean(msg));
  };

  const showToast = (msg) => {
    const toast = document.getElementById('globalToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  };

  const cancelAutoTriggers = () => {
    autoCancelled = true;
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
    window.removeEventListener('scroll', onScrollTrigger);
  };

  const closeModal = ({ saveDismiss = true } = {}) => {
    modal.classList.remove('open');
    if (saveDismiss) {
      const current = readStorageState();
      if (!current.subscribed) {
        writeStorageState({
          ...current,
          dismissedUntil: Date.now() + community.dismissDays * 86_400_000
        });
      }
    }
  };

  async function ensureTurnstileWidget() {
    if (!turnstileMount || widgetId !== undefined) return;
    try {
      const turnstile = await loadTurnstileApi();
      if (widgetId !== undefined) return;
      widgetId = turnstile.render('#communityTurnstile', {
        sitekey: community.turnstileSiteKey,
        action: 'subscribe',
        theme: 'dark',
        callback: (token) => {
          currentToken = token;
          setFeedback('');
        },
        'expired-callback': () => {
          currentToken = '';
        },
        'error-callback': () => {
          currentToken = '';
          setFeedback('No pudimos cargar la verificación anti-bots. Recarga e intenta de nuevo.');
        }
      });
    } catch {
      setFeedback('No pudimos cargar la verificación de seguridad. Intenta más tarde.');
    }
  }

  function openModal(source = 'popup') {
    cancelAutoTriggers();
    activeSource = source;
    setFeedback('');
    modal.classList.add('open');
    ensureTurnstileWidget();
    setTimeout(() => emailInput?.focus(), 60);
  }

  openPopupHandler = openModal;

  function anotherModalIsOpen() {
    const bookingOpen = document.getElementById('bookingModal')?.classList.contains('open');
    const lyricsOpen = document.getElementById('lyricsModal')?.classList.contains('open');
    return Boolean(bookingOpen || lyricsOpen || modal.classList.contains('open'));
  }

  function triggerAutoOpen() {
    if (autoCancelled || !shouldAutoOpen() || anotherModalIsOpen()) return;
    openModal('popup');
  }

  function onScrollTrigger() {
    if (autoCancelled) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const ratio = window.scrollY / maxScroll;
    if (ratio >= 0.35) {
      triggerAutoOpen();
    }
  }

  if (shouldAutoOpen()) {
    autoTimer = setTimeout(triggerAutoOpen, community.popupDelayMs);
    window.addEventListener('scroll', onScrollTrigger, { passive: true });
  }

  closeBtn?.addEventListener('click', () => closeModal({ saveDismiss: true }));
  dismissBtn?.addEventListener('click', () => closeModal({ saveDismiss: true }));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal({ saveDismiss: true });
  });

  privacyLink?.addEventListener('click', () => {
    closeModal({ saveDismiss: false });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal({ saveDismiss: true });
    }
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-community]');
    if (!trigger) return;
    e.preventDefault();
    openModal('footer');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setFeedback('');

    if (!form.reportValidity()) return;

    if (!currentToken) {
      setFeedback('Espera un momento a que se complete la verificación de seguridad.');
      return;
    }

    submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Guardando...';

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput?.value ?? '',
          phone: phoneInput?.value ?? '',
          turnstileToken: currentToken,
          source: activeSource
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setFeedback(data?.error || 'No pudimos guardar tus datos. Intenta de nuevo.');
        return;
      }

      writeStorageState({ subscribed: true, updatedAt: Date.now() });
      form.reset();
      closeModal({ saveDismiss: false });
      showToast(
        data.alreadySubscribed
          ? '¡Ya estabas en la lista! Actualizamos tus datos.'
          : '¡Listo! Ya haces parte de la lista de Cumbia Reverb.'
      );
    } catch {
      setFeedback('Error de conexión. Intenta nuevamente en unos segundos.');
    } finally {
      submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Quiero enterarme primero';
      currentToken = '';
      if (widgetId !== undefined && window.turnstile) {
        window.turnstile.reset(widgetId);
      }
    }
  });
}
