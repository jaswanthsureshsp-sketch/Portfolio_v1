/**
 * main.js — Portfolio entry point.
 * Mounts components from content.js, initializes navigation & subtle scroll reveals.
 */

import './styles/tokens.css';
import './styles/main.css';

import { CONTENT } from './data/content.js';
import { renderNavbar, initNavbar, initActiveSectionHighlight } from './components/Navbar.js';
import { renderHero, initHeroCarousel } from './components/Hero.js';
import { renderFeatureStrip } from './components/FeatureStrip.js';
import { renderAbout } from './components/About.js';
import { renderWhatIDo } from './components/WhatIDo.js';
import { renderContact } from './components/Contact.js';
import { renderFooter } from './components/Footer.js';

function initRevealObserver() {
  const revealNodes = document.querySelectorAll('.reveal');
  if (!revealNodes.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
  );

  revealNodes.forEach((node) => observer.observe(node));
}

function mount() {
  const headerEl = document.getElementById('site-header');
  const mainEl = document.getElementById('main-content');
  const footerEl = document.getElementById('site-footer');

  if (headerEl) {
    headerEl.innerHTML = renderNavbar(CONTENT);
    initNavbar(headerEl);

    const onScroll = () => {
      headerEl.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (mainEl) {
    const featureStripHtml = renderFeatureStrip(CONTENT);
    mainEl.innerHTML = [
      renderHero(CONTENT, featureStripHtml),
      renderAbout(CONTENT),
      renderWhatIDo(CONTENT),
      renderContact(CONTENT),
    ].join('');
    initHeroCarousel();
  }

  if (footerEl) {
    footerEl.innerHTML = renderFooter(CONTENT);
  }

  // Trigger initial reveal right after layout so above-the-fold hero fades in smoothly
  requestAnimationFrame(() => {
    initRevealObserver();
    if (headerEl) initActiveSectionHighlight(headerEl);
  });
}

mount();