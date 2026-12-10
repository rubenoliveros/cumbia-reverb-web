// src/pages/PrivacyPage.js
// Aviso de Privacidad (#/privacidad): conciso, honesto y alineado a la Ley 1581 de 2012 (Colombia).

import { bandData } from '../data/bandData.js';

export function renderPrivacyPage() {
  const email = bandData.social.email;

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
              Este sitio web oficial (<strong>${bandData.officialUrl.replace('https://', '')}</strong>) es operado por
              <strong>${bandData.name}</strong> desde ${bandData.location}. Para cualquier consulta relacionada con datos
              personales o privacidad, puedes escribir a
              <a href="mailto:${email}" class="privacy-link">${email}</a>.
            </p>
          </div>

          <div class="privacy-block">
            <h2>2. Qué datos tratamos (y cuáles no)</h2>
            <p>
              <strong>${bandData.officialUrl.replace('https://', '')}</strong> es un sitio estático informativo: no tiene
              registro de cuentas, base de datos de usuarios ni servidores propios que almacenen formularios.
            </p>
            <p>
              El modal <em>Cotizar Concierto</em> arma un borrador local en tu navegador y abre tu aplicación de correo
              (<code>mailto:</code>) para que tú decidas si envías el mensaje. Si nos escribes voluntariamente a
              <a href="mailto:${email}" class="privacy-link">${email}</a>, utilizaremos tu nombre, correo y detalles del
              evento únicamente para responder tu solicitud de booking, prensa o contacto.
            </p>
          </div>

          <div class="privacy-block">
            <h2>3. Cookies y analítica</h2>
            <p>
              No utilizamos cookies de rastreo ni publicidad personalizada. El sitio puede usar
              <strong>Cloudflare Web Analytics</strong> para medir métricas agregadas de visitas y rendimiento técnico
              sin emplear cookies ni almacenar identificadores personales entre sitios.
            </p>
          </div>

          <div class="privacy-block">
            <h2>4. Servicios de terceros</h2>
            <p>
              Algunas secciones integran o enlazan servicios externos independientes (como el reproductor embebido de
              Spotify, tipografías de Google Fonts y enlaces a Instagram o TikTok). Al interactuar con ellos, aplican
              las políticas de privacidad de cada plataforma.
            </p>
          </div>

          <div class="privacy-block">
            <h2>5. Tus derechos (Ley 1581 de 2012 — Colombia)</h2>
            <p>
              Como titular de la información que nos hayas enviado por correo electrónico, tienes derecho a conocer,
              actualizar, rectificar o solicitar la supresión de tus datos de contacto en cualquier momento escribiendo a
              <a href="mailto:${email}" class="privacy-link">${email}</a>.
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
