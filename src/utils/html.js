/**
 * html.js — Small DOM & escaping utilities shared across components.
 */

const ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
}

export function externalLinkAttrs(external) {
  return external ? 'target="_blank" rel="noopener noreferrer"' : '';
}
