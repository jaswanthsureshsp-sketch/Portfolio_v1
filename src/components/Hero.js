/**
 * Hero.js — BCG-style interactive service & outcome spotlight carousel
 * with hover-to-reveal summary cards and a slide-over service details drawer.
 */

import { heroServices } from '../data/content.js';
import { escapeHtml } from '../utils/html.js';

export function renderHero({ hero }, _featureStripHtml = '') {
  return `
    <section id="hero" class="hero-bcg" aria-labelledby="hero-heading">
      <div class="container">
        <header class="hero-bcg-header reveal">
          <h1 id="hero-heading" class="hero-bcg-title">${escapeHtml(hero.name)}</h1>
          <p class="hero-bcg-subtitle">${escapeHtml(hero.role)}</p>
        </header>

        <div
          class="bcg-carousel reveal reveal-delay-1"
          role="region"
          aria-roledescription="carousel"
          aria-label="Services and Client Outcomes"
        >
          <div class="bcg-stage" id="bcg-stage"></div>

          <div class="bcg-controls-bar">
            <div class="bcg-playback">
              <button
                type="button"
                class="bcg-ctrl-btn bcg-pause-btn"
                id="bcg-pause-btn"
                aria-pressed="false"
                aria-label="Pause automatic rotation"
              >
                <span class="bcg-pause-icon" aria-hidden="true">||</span>
                <span class="bcg-pause-label">Pause</span>
              </button>
              <button
                type="button"
                class="bcg-ctrl-btn bcg-arrow-btn"
                id="bcg-prev-btn"
                aria-label="Previous service"
              >
                &lsaquo;
              </button>
              <button
                type="button"
                class="bcg-ctrl-btn bcg-arrow-btn"
                id="bcg-next-btn"
                aria-label="Next service"
              >
                &rsaquo;
              </button>
            </div>

            <nav class="bcg-filters" aria-label="Service categories">
              <button type="button" class="bcg-filter-tab is-active" data-filter="all">All</button>
              <button type="button" class="bcg-filter-tab" data-filter="backend">Backend &amp; Data</button>
              <button type="button" class="bcg-filter-tab" data-filter="performance">Speed &amp; Security</button>
              <button type="button" class="bcg-filter-tab" data-filter="design">Design &amp; Pitch</button>
            </nav>
          </div>
        </div>
      </div>

      <!-- Service Details Slide-Over Modal Drawer -->
      <div class="service-drawer-backdrop" id="service-drawer-backdrop" hidden>
        <aside
          class="service-drawer"
          id="service-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
        >
          <div class="service-drawer-top">
            <span class="service-drawer-badge" id="drawer-category"></span>
            <button
              type="button"
              class="service-drawer-close"
              id="drawer-close-btn"
              aria-label="Close service details"
            >
              &times;
            </button>
          </div>

          <div class="service-drawer-body" id="service-drawer-body"></div>

          <div class="service-drawer-footer">
            <a href="#contact" class="btn btn-primary service-drawer-cta" id="drawer-contact-btn">
              Start This Project &rarr;
            </a>
          </div>
        </aside>
      </div>
    </section>
  `;
}

export function initHeroCarousel() {
  const stage = document.getElementById('bcg-stage');
  const pauseBtn = document.getElementById('bcg-pause-btn');
  const prevBtn = document.getElementById('bcg-prev-btn');
  const nextBtn = document.getElementById('bcg-next-btn');
  const filterTabs = document.querySelectorAll('.bcg-filter-tab');

  const backdrop = document.getElementById('service-drawer-backdrop');
  const drawerBody = document.getElementById('service-drawer-body');
  const drawerCategory = document.getElementById('drawer-category');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const drawerContactBtn = document.getElementById('drawer-contact-btn');

  if (!stage) return;

  let activeIndex = 0;
  let isPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isHovered = false;
  let timerId = null;

  const total = heroServices.length;

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function updatePauseButtonUI() {
    if (!pauseBtn) return;
    pauseBtn.setAttribute('aria-pressed', String(isPaused));
    pauseBtn.setAttribute(
      'aria-label',
      isPaused ? 'Resume automatic rotation' : 'Pause automatic rotation'
    );
    pauseBtn.querySelector('.bcg-pause-icon').textContent = isPaused ? '▶' : '||';
    pauseBtn.querySelector('.bcg-pause-label').textContent = isPaused ? 'Play' : 'Pause';
  }

  function syncFilterHighlight() {
    const currentGroup = heroServices[activeIndex].filterGroup;
    filterTabs.forEach((tab) => {
      const f = tab.dataset.filter;
      tab.classList.toggle('is-current-group', f === currentGroup);
    });
  }

  function renderStage() {
    const offsets = [-2, -1, 0, 1, 2];
    const slotClasses = {
      '-2': 'is-outer-left',
      '-1': 'is-near-left',
      '0': 'is-center',
      '1': 'is-near-right',
      '2': 'is-outer-right',
    };

    stage.innerHTML = offsets
      .map((offset) => {
        const idx = mod(activeIndex + offset, total);
        const item = heroServices[idx];
        const isCenter = offset === 0;
        const slotClass = slotClasses[String(offset)];

        return `
          <article
            class="bcg-card ${slotClass}"
            data-index="${idx}"
            tabindex="0"
            role="button"
            aria-label="${escapeHtml(item.title)}${isCenter ? ' (Active service)' : ' — Click to focus'}"
            style="background: ${item.fallbackGradient};"
          >
            <img
              class="bcg-card-img"
              src="${escapeHtml(item.image)}"
              alt="${escapeHtml(item.title)}"
              loading="eager"
              onerror="this.style.display='none'"
            />
            <div class="bcg-card-scrim"></div>

            <!-- Default Photo Overlay -->
            <div class="bcg-card-front">
              ${
                isCenter
                  ? `<span class="bcg-pill-badge">${escapeHtml(item.category)}</span>`
                  : ''
              }
              <div class="bcg-glass-box">
                <h2 class="bcg-card-title">${escapeHtml(item.title)}</h2>
                ${
                  isCenter
                    ? `<p class="bcg-card-outcome">${escapeHtml(item.shortOutcome)}</p>`
                    : ''
                }
              </div>
            </div>

            <!-- Hover Outcome Panel (Active Center Card Only) -->
            ${
              isCenter
                ? `
              <div class="bcg-card-hover-panel">
                <span class="bcg-hover-eyebrow">${escapeHtml(item.category)}</span>
                <h2 class="bcg-hover-title">${escapeHtml(item.title)}</h2>
                <p class="bcg-hover-desc">${escapeHtml(item.hoverSummary)}</p>
                <button
                  type="button"
                  class="bcg-learn-btn"
                  data-open-drawer="${idx}"
                >
                  LEARN MORE &rarr;
                </button>
              </div>
            `
                : ''
            }
          </article>
        `;
      })
      .join('');

    syncFilterHighlight();
  }

  function goTo(newIndex) {
    activeIndex = mod(newIndex, total);
    renderStage();
  }

  function startTimer() {
    stopTimer();
    if (isPaused) return;
    timerId = window.setInterval(() => {
      if (!isPaused && !isHovered && backdrop?.hidden) {
        goTo(activeIndex + 1);
      }
    }, 5500);
  }

  function stopTimer() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function openDrawer(serviceIndex) {
    const service = heroServices[serviceIndex];
    if (!service || !backdrop || !drawerBody) return;

    drawerCategory.textContent = service.category;
    drawerBody.innerHTML = `
      <h2 id="drawer-title" class="drawer-heading">${escapeHtml(service.title)}</h2>
      <p class="drawer-lead">${escapeHtml(service.hoverSummary)}</p>

      <div class="drawer-section">
        <h3 class="drawer-section-label">Client Outcomes &amp; Business Impact</h3>
        <ul class="drawer-list drawer-list-outcomes">
          ${service.outcomes.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}
        </ul>
      </div>

      <div class="drawer-section">
        <h3 class="drawer-section-label">What You Receive (Deliverables)</h3>
        <ul class="drawer-list drawer-list-deliverables">
          ${service.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
        </ul>
      </div>

      <div class="drawer-section">
        <h3 class="drawer-section-label">Tech Stack &amp; Tools</h3>
        <div class="drawer-tags">
          ${service.techStack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    `;

    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    drawerCloseBtn?.focus();
  }

  function closeDrawer() {
    if (!backdrop) return;
    backdrop.hidden = true;
    document.body.style.overflow = '';
  }

  stage.addEventListener('click', (e) => {
    const learnBtn = e.target.closest('[data-open-drawer]');
    if (learnBtn) {
      e.stopPropagation();
      openDrawer(Number(learnBtn.dataset.openDrawer));
      return;
    }

    const card = e.target.closest('.bcg-card');
    if (card) {
      const clickedIdx = Number(card.dataset.index);
      if (clickedIdx === activeIndex) {
        openDrawer(clickedIdx);
      } else {
        goTo(clickedIdx);
        startTimer();
      }
    }
  });

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.bcg-card');
      if (card) {
        e.preventDefault();
        const clickedIdx = Number(card.dataset.index);
        if (clickedIdx === activeIndex) {
          openDrawer(clickedIdx);
        } else {
          goTo(clickedIdx);
        }
      }
    } else if (e.key === 'ArrowLeft') {
      goTo(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      goTo(activeIndex + 1);
    }
  });

  stage.addEventListener('mouseenter', () => {
    isHovered = true;
  });

  stage.addEventListener('mouseleave', () => {
    isHovered = false;
  });

  pauseBtn?.addEventListener('click', () => {
    isPaused = !isPaused;
    updatePauseButtonUI();
    if (isPaused) {
      stopTimer();
    } else {
      startTimer();
    }
  });

  prevBtn?.addEventListener('click', () => {
    goTo(activeIndex - 1);
    startTimer();
  });

  nextBtn?.addEventListener('click', () => {
    goTo(activeIndex + 1);
    startTimer();
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');

      if (filter === 'all') {
        goTo(0);
      } else {
        const matchIdx = heroServices.findIndex((s) => s.filterGroup === filter);
        if (matchIdx !== -1) goTo(matchIdx);
      }
      startTimer();
    });
  });

  drawerCloseBtn?.addEventListener('click', closeDrawer);
  drawerContactBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeDrawer();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop && !backdrop.hidden) {
      closeDrawer();
    }
  });

  updatePauseButtonUI();
  renderStage();
  startTimer();
}