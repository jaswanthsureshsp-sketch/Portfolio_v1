/**
 * Hero.js — Two-column hero matching the dark minimal template:
 * Left: Name, uppercase blue role, description, primary & secondary CTAs.
 * Right: Avatar inside a rounded frame with a subtle blue radial glow.
 */

import { escapeHtml, externalLinkAttrs } from '../utils/html.js';

export function renderHero({ hero }, featureStripHtml) {
  return `
    <section class="hero-section" id="hero" aria-labelledby="hero-heading">
      <div class="container">
        <div class="hero-grid">
          <div class="hero-copy reveal">
            <h1 id="hero-heading" class="hero-name">${escapeHtml(hero.name)}</h1>
            <p class="hero-role">${escapeHtml(hero.role)}</p>
            <p class="hero-desc">${escapeHtml(hero.description)}</p>

            <div class="hero-actions">
              <a
                class="btn btn-primary"
                href="${escapeHtml(hero.primaryCta.href)}"
                ${externalLinkAttrs(hero.primaryCta.external)}
              >${escapeHtml(hero.primaryCta.label)}</a>

              <a
                class="btn btn-secondary"
                href="${escapeHtml(hero.secondaryCta.href)}"
                ${externalLinkAttrs(hero.secondaryCta.external)}
              >${escapeHtml(hero.secondaryCta.label)}</a>
            </div>
          </div>

          <div class="hero-visual reveal reveal-delay-1">
            <div class="hero-avatar-frame">
              <div class="hero-avatar-glow" aria-hidden="true"></div>
              <img
                class="hero-avatar-img"
                src="${escapeHtml(hero.avatar.src)}"
                alt="${escapeHtml(hero.avatar.alt)}"
                width="${Number(hero.avatar.width) || 671}"
                height="${Number(hero.avatar.height) || 900}"
                decoding="async"
                fetchpriority="high"
              />
            </div>
          </div>
        </div>

        ${featureStripHtml}
      </div>
    </section>
  `;
}
