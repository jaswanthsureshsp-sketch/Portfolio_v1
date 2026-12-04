/**
 * About.js — "Who am I" section with editable bio copy
 * and an automatic Resume button slot once links.resume is set in content.js.
 */

import { renderIcon } from './icons.js';
import { escapeHtml } from '../utils/html.js';

export function renderAbout({ about, identity, links }) {
  const paragraphsHtml = about.paragraphs
    .map((text) => `<p class="about-paragraph">${escapeHtml(text)}</p>`)
    .join('');

  const resumeSlot = links.resume
    ? `<a class="btn btn-secondary" href="${escapeHtml(links.resume)}" target="_blank" rel="noopener noreferrer">
         ${escapeHtml(about.resumeLabel)}
         ${renderIcon('arrowUpRight')}
       </a>`
    : '';

  return `
    <section class="section" id="about" aria-labelledby="about-heading">
      <div class="container">
        <div class="section-header reveal">
          <p class="section-eyebrow">${escapeHtml(about.eyebrow)}</p>
          <h2 id="about-heading" class="section-title">${escapeHtml(about.heading)}</h2>
        </div>

        <div class="surface-card about-card reveal">
          <div class="about-copy">
            ${paragraphsHtml}
          </div>
          <div class="about-meta">
            <div class="about-meta-item">
              <span class="about-meta-label">ROLE</span>
              <span class="about-meta-value">${escapeHtml(identity.role)}</span>
            </div>
            <div class="about-meta-item">
              <span class="about-meta-label">LOCATION</span>
              <span class="about-meta-value">${escapeHtml(identity.location)}</span>
            </div>
            ${resumeSlot}
          </div>
        </div>
      </div>
    </section>
  `;
}
