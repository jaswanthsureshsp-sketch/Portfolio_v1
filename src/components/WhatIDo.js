/**
 * WhatIDo.js — "What I Do" section (#skills) reusing the 3 core feature pillars
 * from content.js in expanded detail cards.
 */

import { renderIcon } from './icons.js';
import { escapeHtml } from '../utils/html.js';

export function renderWhatIDo({ whatIDo, features }) {
  const cardsHtml = features
    .map(
      (item, index) => `
      <article class="surface-card skill-card reveal ${index > 0 ? `reveal-delay-${index}` : ''}">
        <div class="icon-tile icon-tile-lg" aria-hidden="true">
          ${renderIcon(item.icon)}
        </div>
        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-desc">${escapeHtml(item.detailDescription)}</p>
        <ul class="tag-list" aria-label="${escapeHtml(item.title)} technologies">
          ${item.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join('')}
        </ul>
      </article>`
    )
    .join('');

  return `
    <section class="section" id="skills" aria-labelledby="skills-heading">
      <div class="container">
        <div class="section-header reveal">
          <p class="section-eyebrow">${escapeHtml(whatIDo.eyebrow)}</p>
          <h2 id="skills-heading" class="section-title">${escapeHtml(whatIDo.heading)}</h2>
          <p class="section-subtitle">${escapeHtml(whatIDo.subtitle)}</p>
        </div>

        <div class="card-grid card-grid-3">
          ${cardsHtml}
        </div>
      </div>
    </section>
  `;
}
