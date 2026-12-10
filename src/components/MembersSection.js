// src/components/MembersSection.js
// Sección interactiva de integrantes con micro-interacciones inspiradas en Pato el Pez

import { bandData, isPending } from '../data/bandData.js';
import { flag } from './flags.js';

export function renderMembersSection() {
  return `
    <section class="section" id="integrantes">
      <div class="ambient-glow ambient-gold"></div>

      <div class="container" style="position: relative; z-index: 2;">
        <div class="section-header">
          <span class="section-tag">ALINEACIÓN OFICIAL</span>
          <h2 class="section-title">
            <span>Los Músicos de</span>
            <span class="text-reverb">Cumbia Reverb</span>
          </h2>
          <p class="section-subtitle">
            Cuatro músicos de Colombia, Argentina y Venezuela, desde ${bandData.location}.
          </p>
        </div>

        <div class="members-grid">
          ${bandData.members.map(member => `
            <article class="member-card" id="member-${member.id}">
              <div class="member-photo-wrap">
                <img src="${member.image}" alt="${member.name} - ${member.role}" class="member-photo" width="${member.width ?? 682}" height="${member.height ?? 1024}" loading="lazy" decoding="async" />
                <div class="member-photo-overlay"></div>
                
                <div class="member-flag-badge">
                  <span>${flag(member.flag)}</span>
                  <span>${member.country}</span>
                </div>
              </div>

              <div class="member-info">
                <h3 class="member-name">${member.name}</h3>
                <p class="member-role">${member.role}</p>
                ${isPending(member.bio) ? '' : `<p class="member-bio">${member.bio}</p>`}
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}
