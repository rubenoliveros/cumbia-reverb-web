// src/pages/PrivacyPage.js
// Aviso de Privacidad (#/privacidad): conciso, honesto y alineado a la Ley 1581 de 2012 (Colombia).

import { bandData } from '../data/bandData.js';

export function renderPrivacyPage() {
  const bookingEmail = bandData.social.email;
  const pressEmail = bandData.contacts.find(c => c.id === 'prensa')?.email ?? bookingEmail;
  const domain = bandData.officialUrl.replace('https://', '');

  return `
    <section class="section" id="privacidad">
      <div class="ambient-glow ambient-magenta"></div>

      <div class="container privacy-content" style="position: relative; z-index: 2;">
        <div class="section-header">
          <span class="section-tag">AVISO LEGAL</span>
          <h1 class="section-title">
            <span>Aviso de</span>
            <span class="text-reverb">Privacidad</span>
          </h1>
          <p class="section-subtitle">
            Última actualización: diciembre de 2026 · ${bandData.location}
          </p>
        </div>

        <article class="privacy-card card-glass">
          <div class="privacy-block">
            <h2>1. Responsable del sitio</h2>
            <p>
              Este sitio web oficial (<strong>${domain}</strong>) es operado por
              <strong>${bandData.name}</strong> desde ${bandData.location}. Para cualquier consulta relacionada con datos
              personales o privacidad, puedes escribir a
              <a href="mailto:${bookingEmail}" class="privacy-link">${bookingEmail}</a> o
              <a href="mailto:${pressEmail}" class="privacy-link">${pressEmail}</a>.
            </p>
          </div>

          <div class="privacy-block">
            <h2>2. Qué datos tratamos y para qué</h2>
            <p>
              <strong>Comunidad Cumbia Reverb (lista de novedades):</strong> si te registras voluntariamente en nuestro
              aviso de novedades, guardamos tu <strong>correo electrónico</strong> y, si decides compartirlo, tu
              <strong>número de teléfono/WhatsApp</strong> en nuestra base de datos (<strong>Cloudflare D1</strong>)
              únicamente para avisarte de próximos lanzamientos, conciertos y novedades de la banda.
            </p>
            <p>
              <strong>Contacto y cotizaciones:</strong> cuando envías el formulario <em>Contáctanos</em>,
              guardamos los datos de tu evento y contacto en <strong>Cloudflare D1</strong> y los reenviamos a nuestro
              correo oficial (<a href="mailto:${bookingEmail}" class="privacy-link">${bookingEmail}</a>) únicamente para
              responder tu solicitud de show. Si también nos escribes directo a
              <a href="mailto:${bookingEmail}" class="privacy-link">${bookingEmail}</a> o
              <a href="mailto:${pressEmail}" class="privacy-link">${pressEmail}</a>, usamos tu información solo para
              atender tu mensaje.
            </p>
          </div>

          <div class="privacy-block">
            <h2>3. Cookies, preferencias locales y analítica</h2>
            <p>
              No utilizamos cookies de rastreo ni publicidad personalizada. El sitio puede usar
              <strong>Cloudflare Web Analytics</strong> para medir métricas agregadas de visitas y rendimiento técnico
              sin cookies ni identificadores personales entre sitios.
            </p>
            <p>
              Además, guardamos una preferencia técnica local en tu navegador (<code>localStorage</code>) para recordar
              si ya te registraste o cerraste el aviso de novedades y no volver a mostrártelo de forma repetitiva.
            </p>
          </div>

          <div class="privacy-block">
            <h2>4. Seguridad anti-bots y servicios de terceros</h2>
            <p>
              Los formularios de novedades y cotización de conciertos utilizan <strong>Cloudflare Turnstile</strong> para
              verificar que las solicitudes provengan de personas reales y prevenir envíos automáticos. Otras secciones
              integran o enlazan servicios externos independientes (Spotify, YouTube, YouTube Music, Google Fonts,
              Instagram y TikTok), sujetos a sus propias políticas de privacidad.
            </p>
          </div>

          <div class="privacy-block">
            <h2>5. Tus derechos (Ley 1581 de 2012 — Colombia)</h2>
            <p>
              Como titular de la información que nos hayas compartido en la lista de novedades o por correo electrónico,
              tienes derecho a conocer, actualizar, rectificar o solicitar la supresión y baja definitiva de tus datos
              en cualquier momento escribiendo a
              <a href="mailto:${bookingEmail}" class="privacy-link">${bookingEmail}</a>.
            </p>
          </div>
        </article>

        <div class="privacy-actions">
          <a href="#/contacto" class="btn btn-secondary"><span>Ir a Contacto</span></a>
          <a href="#/" class="btn btn-primary"><span>Volver al inicio</span></a>
        </div>
      </div>
    </section>
  `;
}
