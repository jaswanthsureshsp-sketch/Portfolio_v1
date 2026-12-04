/**
 * Footer.js — Minimal dark footer preserving the CHENNAI, IN location tag.
 */

import { renderIcon } from './icons.js';
import { escapeHtml } from '../utils/html.js';

export function renderFooter({ footer, identity }) {
  const year = new Date().getFullYear();

  return `
    <div class="container footer-inner">
      <div class="footer-brand">
        <span class="footer-monogram" aria-hidden="true">${renderIcon('monogram')}</span>
        <span class="footer-copy">&copy; ${year} ${escapeHtml(footer.copyright)}</span>
      </div>

      <div class="footer-location" aria-label="Location: ${escapeHtml(identity.location)}">
        ${renderIcon('pin')}
        <span>${escapeHtml(footer.location)}</span>
      </div>
    </div>
  `;
}
