/**
 * Contact.js — Contact section rendering real GitHub, LinkedIn, and Email channels
 * from content.js.
 */

import { renderIcon } from './icons.js';
import { escapeHtml, externalLinkAttrs } from '../utils/html.js';

export function renderContact({ contact }) {
  const channelsHtml = contact.channels
    .map(
      (channel, index) => `
      <a
        class="surface-card contact-card reveal ${index > 0 ? `reveal-delay-${index}` : ''}"
        href="${escapeHtml(channel.href)}"
        ${externalLinkAttrs(channel.external)}
      >
        <div class="contact-card-head">
          <div class="icon-tile" aria-hidden="true">
            ${renderIcon(channel.icon)}
          </div>
          <span class="contact-arrow" aria-hidden="true">${renderIcon('arrowUpRight')}</span>
        </div>
        <span class="contact-label">${escapeHtml(channel.label)}</span>
        <span class="contact-value">${escapeHtml(channel.value)}</span>
      </a>`
    )
    .join('');

  return `
    <section class="section section-contact" id="contact" aria-labelledby="contact-heading">
      <div class="container">
        <div class="section-header reveal">
          <p class="section-eyebrow">${escapeHtml(contact.eyebrow)}</p>
          <h2 id="contact-heading" class="section-title">${escapeHtml(contact.heading)}</h2>
          <p class="section-subtitle">${escapeHtml(contact.description)}</p>
        </div>

        <div class="card-grid card-grid-3">
          ${channelsHtml}
        </div>
      </div>
    </section>
  `;
}
