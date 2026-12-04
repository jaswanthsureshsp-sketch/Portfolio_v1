/**
 * Navbar.js — Sticky top navigation bar with JS monogram + name on left,
 * smooth-scroll links on right, accessible mobile drawer, and subtle active-section highlight.
 */

import { renderIcon } from './icons.js';
import { escapeHtml, externalLinkAttrs } from '../utils/html.js';

export function renderNavbar({ identity, nav }) {
  const linkMarkup = nav.items
    .map(
      (item) => `
      <a
        class="nav-link"
        href="${escapeHtml(item.href)}"
        ${externalLinkAttrs(item.external)}
      >${escapeHtml(item.label)}</a>`
    )
    .join('');

  return `
    <div class="container nav-inner">
      <a class="nav-brand" href="#hero" aria-label="${escapeHtml(identity.name)} home">
        <span class="nav-monogram" aria-hidden="true">${renderIcon('monogram')}</span>
        <span class="nav-name">${escapeHtml(identity.name)}</span>
      </a>

      <nav class="nav-desktop" aria-label="Primary navigation">
        ${linkMarkup}
      </nav>

      <button
        type="button"
        class="nav-toggle"
        id="nav-toggle"
        aria-expanded="false"
        aria-controls="nav-mobile"
        aria-label="Toggle navigation menu"
      >
        <span class="nav-toggle-open">${renderIcon('menu')}</span>
        <span class="nav-toggle-close" hidden>${renderIcon('close')}</span>
      </button>
    </div>

    <nav class="nav-mobile" id="nav-mobile" aria-label="Mobile navigation" hidden>
      <div class="container nav-mobile-inner">
        ${linkMarkup}
      </div>
    </nav>
  `;
}

export function initNavbar(root) {
  const toggleBtn = root.querySelector('#nav-toggle');
  const mobileNav = root.querySelector('#nav-mobile');
  const openIcon = root.querySelector('.nav-toggle-open');
  const closeIcon = root.querySelector('.nav-toggle-close');
  if (!toggleBtn || !mobileNav) return;

  const isOpen = () => toggleBtn.getAttribute('aria-expanded') === 'true';

  const setOpen = (open) => {
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
    if (openIcon) openIcon.hidden = open;
    if (closeIcon) closeIcon.hidden = !open;
  };

  toggleBtn.addEventListener('click', () => {
    setOpen(!isOpen());
  });

  mobileNav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });

  // Close drawer when tapping/clicking anywhere outside the header
  document.addEventListener('click', (e) => {
    if (isOpen() && !root.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  // Close mobile drawer automatically if viewport widens to tablet/desktop
  const wideQuery = window.matchMedia('(min-width: 640px)');
  const onWideChange = (e) => {
    if (e.matches && isOpen()) setOpen(false);
  };
  wideQuery.addEventListener('change', onWideChange);
}

export function initActiveSectionHighlight(headerEl) {
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(headerEl.querySelectorAll('.nav-link[href^="#"]'));
  if (!sections.length || !navLinks.length || typeof IntersectionObserver === 'undefined') return;

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', matches);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        const activeId = visible[0].target.id;
        if (activeId === 'hero') {
          setActive('');
        } else {
          setActive(activeId);
        }
      }
    },
    { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.25, 0.5] }
  );

  sections.forEach((sec) => observer.observe(sec));
}
