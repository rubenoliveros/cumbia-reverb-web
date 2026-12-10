// src/data/siteConfig.js
// Interruptores de la versión de prueba (preview en *.workers.dev).
// Producción activa en cumbiareverb.com: preview.enabled = false.

export const preview = {
  enabled: false,
  // Se muestra en la etiqueta flotante solo si enabled = true.
  label: 'Semana 1',
  // Enlace de invitación del grupo de WhatsApp (https://chat.whatsapp.com/...). Mientras sea null, no hay botón.
  feedbackUrl: null
};

export const community = {
  turnstileSiteKey: '0x4AAAAAAGoxQisMTY628Kng',
  popupDelayMs: 5000,
  dismissDays: 14
};
