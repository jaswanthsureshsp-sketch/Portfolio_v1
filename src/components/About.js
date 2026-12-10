/**
 * About.js — Two-column editorial "Who am I" section:
 * Left: Eyebrow, bold heading, royal-blue lead subtitle, two bio paragraphs, and action/social pills.
 * Right: Vertical rounded portrait card (/images/about-visual.jpg).
 */

import { escapeHtml, externalLinkAttrs } from '../utils/html.js';

const SOCIAL_ICONS = {
  linkedin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z"/></svg>`,
  github: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg>`,
  x: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  instagram: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z"/></svg>`,
};
export function renderAbout({ about }) {
  const highlights = ['BSc in Cyber Security', 'MSc in Information Technology'];

  const paragraphsHtml = (about.paragraphs || [])
    .map((text) => {
      let html = escapeHtml(text);
      highlights.forEach((phrase) => {
        html = html.replace(phrase, `<strong class="about-highlight">${phrase}</strong>`);
      });
      return `<p class="about-paragraph">${html}</p>`;
    })
    .join('');

  const socialsHtml = (about.socials || [])
    .map((item) => {
      const iconSvg = SOCIAL_ICONS[item.icon] || '';
      const isExternal = item.href && item.href !== '#' && !item.href.startsWith('#');
      const labelHtml = item.iconOnly
        ? `<span class="sr-only">${escapeHtml(item.label)}</span>`
        : `<span>${escapeHtml(item.label)}</span>`;

      return `
        <a
          class="about-pill ${item.iconOnly ? 'about-pill-icon' : ''}"
          href="${escapeHtml(item.href)}"
          aria-label="${escapeHtml(item.label)}"
          ${externalLinkAttrs(isExternal)}
        >
          ${iconSvg}
          ${labelHtml}
        </a>
      `;
    })
    .join('');

  return `
    <section class="section" id="about" aria-labelledby="about-heading">
      <div class="container">
        <div class="about-split reveal">
          <div class="about-content">
            <p class="section-eyebrow">${escapeHtml(about.eyebrow)}</p>
            <h2 id="about-heading" class="about-heading">${escapeHtml(about.heading)}</h2>
            ${about.subtitle ? `<p class="about-lead">${escapeHtml(about.subtitle)}</p>` : ''}

            <div class="about-copy">
              ${paragraphsHtml}
            </div>

            <div class="about-pills-row">
              ${
                about.primaryAction
                  ? `<a class="about-pill about-pill-primary" href="${escapeHtml(about.primaryAction.href)}">${escapeHtml(about.primaryAction.label)}</a>`
                  : ''
              }
              ${socialsHtml}
            </div>
          </div>

          ${
            about.photo
              ? `
            <div class="about-media">
              <div class="about-photo-card">
                <img
                  class="about-photo-img"
                  src="${escapeHtml(about.photo.src)}"
                  alt="${escapeHtml(about.photo.alt)}"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          `
              : ''
          }
        </div>
      </div>
    </section>
  `;
}