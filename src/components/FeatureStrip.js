/**
 * FeatureStrip.js — Bottom hero rounded card containing the 3 backend feature pillars
 * separated by subtle hairlines, plus the inline "TECHNOLOGIES:" bar below.
 */

import { renderIcon } from './icons.js';
import { escapeHtml } from '../utils/html.js';

export function renderFeatureStrip({ features, technologiesLabel, technologies }) {
  const featureItemsHtml = features
    .map(
      (item) => `
      <div class="feature-strip-item">
        <div class="icon-tile" aria-hidden="true">
          ${renderIcon(item.icon)}
        </div>
        <div class="feature-strip-copy">
          <h2 class="feature-strip-title">${escapeHtml(item.title)}</h2>
          <p class="feature-strip-desc">${escapeHtml(item.shortDescription)}</p>
        </div>
      </div>`
    )
    .join('');

  const techItemsHtml = technologies
    .map(
      (tech, index) => `
      <li class="tech-list-item">
        <span>${escapeHtml(tech)}</span>${index < technologies.length - 1 ? '<span class="tech-dot" aria-hidden="true">&middot;</span>' : ''}
      </li>`
    )
    .join('');

  return `
    <div class="feature-strip reveal reveal-delay-2">
      <div class="feature-strip-grid">
        ${featureItemsHtml}
      </div>

      <div class="feature-strip-tech">
        <span class="tech-label">${escapeHtml(technologiesLabel)}</span>
        <ul class="tech-list" aria-label="Core backend technologies">
          ${techItemsHtml}
        </ul>
      </div>
    </div>
  `;
}
