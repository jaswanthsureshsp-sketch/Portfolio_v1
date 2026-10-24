/**
 * main.js — Root orchestrator.
 * Sets up Three.js, EffectComposer, scenes, StageEnvironment, SnowIconMorph,
 * Stage Carousel UI (Module 4), continuous scrubbable scroll driver, audio manager (Module 5),
 * responsive mobile camera framing (Module 5), and the 60fps render loop.
 */

import './style.css';
import * as THREE from 'three';
import { gsap } from 'gsap';

import { createRenderer, createComposer, onResize } from './renderer.js';
import { CONTENT, USE_PARTICLE_STAGE } from './data/content.js';
import { SceneIntro }        from './scenes/SceneIntro.js';
import { SceneShowcase }      from './scenes/SceneShowcase.js';
import { SceneContact }       from './scenes/SceneContact.js';
import { StageEnvironment }   from './scenes/StageEnvironment.js';
import { SnowIconMorph, ICON_INDEX } from './scenes/SnowIconMorph.js';
import { SceneStateMachine, SCENE_INDEX } from './scenes/stateMachine.js';
import { AudioManager }       from './ui/audio.js';
import { Loader }             from './ui/loader.js';

/* ─────────────────────────────────────────
   WebGL capability check
───────────────────────────────────────── */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch { return false; }
}

if (!hasWebGL()) {
  document.getElementById('loader')?.remove();
  const noW = document.getElementById('no-webgl');
  if (noW) noW.hidden = false;
  throw new Error('WebGL not supported — showing fallback.');
}

/* ─────────────────────────────────────────
   Core Three.js setup
───────────────────────────────────────── */
const canvas = document.getElementById('canvas');

const scene  = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(0, 1.8, 0);
camera.lookAt(0, 1.8, -8);

const renderer = createRenderer(canvas);
const { composer, bloomPass, filmPass } = createComposer(renderer, scene, camera);

/* ─────────────────────────────────────────
   Reduced-motion check
───────────────────────────────────────── */
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReduced) gsap.globalTimeline.timeScale(0.1);

/* ─────────────────────────────────────────
   Audio & Procedural Haptic Chimes (Module 5)
───────────────────────────────────────── */
const audio = new AudioManager();
let soundOn = true;

const soundBtn   = document.getElementById('sound-toggle');
const soundLabel = document.getElementById('sound-label');

soundBtn?.addEventListener('click', () => {
  soundOn = !soundOn;
  if (soundLabel) soundLabel.textContent = soundOn ? 'SOUND: ON' : 'SOUND: OFF';
  soundBtn.classList.toggle('active', soundOn);
  soundOn ? audio.play() : audio.pause();
});

// Resume Web Audio cleanly on first user gesture (Safari & mobile autoplay compliance)
const unlockAudio = () => {
  if (audio && audio.isSuspended) {
    audio.resume();
  }
  window.removeEventListener('pointerdown', unlockAudio);
  window.removeEventListener('keydown', unlockAudio);
  window.removeEventListener('touchstart', unlockAudio);
};
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('keydown', unlockAudio, { passive: true });
window.addEventListener('touchstart', unlockAudio, { passive: true });

/* ─────────────────────────────────────────
   Scenes, Stage & Snow Icon Morph System
───────────────────────────────────────── */
const sceneIntro    = new SceneIntro(scene, camera);
const sceneShowcase = new SceneShowcase(scene, camera);
const sceneContact  = new SceneContact(scene, camera);

// Module 1: The isolated Stage Environment (platform, wireframe glass cylinder, overhead ring, dust)
const stageEnv = USE_PARTICLE_STAGE ? new StageEnvironment(scene) : null;

// Module 2 & 3: The GPU Snow Particle Icon Cloud & Continuous Scroll Streaming System
const snowIconMorph = USE_PARTICLE_STAGE && stageEnv
  ? new SnowIconMorph(scene, stageEnv.getChamberCenter(), sceneIntro.getBrickPositions())
  : null;

// Expose testing helpers on window
window.__snowIconMorph = snowIconMorph;
window.__switchIcon    = (index) => snowIconMorph?.switchIcon(index);
window.__nextIcon      = () => snowIconMorph?.nextIcon();
window.__prevIcon      = () => snowIconMorph?.prevIcon();
window.__getIconIndex  = () => snowIconMorph?.currentIndex;

const stateMachine = new SceneStateMachine({
  sceneIntro,
  sceneShowcase,
  sceneContact,
  canvas,
  camera,
  filmPass,
  bloomPass,
});

/* ─────────────────────────────────────────
   Module 4 & 5: Stage Carousel UI & Interactive Controls
───────────────────────────────────────── */
const stageCarousel   = document.getElementById('stage-carousel');
const stageItems      = [
  document.getElementById('stage-item-0'),
  document.getElementById('stage-item-1'),
  document.getElementById('stage-item-2'),
];
const stageArrowPrev  = document.getElementById('stage-arrow-prev');
const stageArrowNext  = document.getElementById('stage-arrow-next');
const stageActionLink = document.getElementById('stage-action-link');
const stageActionText = document.getElementById('stage-action-text');
const stageCopyPill   = document.getElementById('stage-copy-pill');
const stageCopyBtn    = document.getElementById('stage-copy-btn');
const stageCopyLabel  = document.getElementById('stage-copy-label');
const stageReturnBtn  = document.getElementById('stage-return-btn');

const STAGE_ITEMS_DATA = [
  {
    name: 'GitHub',
    chime: 'github',
    href: CONTENT.links.github,
    actionText: 'OPEN GITHUB',
    isExternal: true,
    showCopy: false,
  },
  {
    name: 'LinkedIn',
    chime: 'linkedin',
    href: CONTENT.links.linkedin,
    actionText: 'OPEN LINKEDIN',
    isExternal: true,
    showCopy: false,
  },
  {
    name: 'Email',
    chime: 'email',
    href: `mailto:${CONTENT.links.email}`,
    actionText: 'SEND EMAIL',
    isExternal: false,
    showCopy: true,
  },
];

function updateCarouselUI(index) {
  if (index < 0 || index > 2) return;
  const data = STAGE_ITEMS_DATA[index];

  // 1. Update active tab classes & accessibility attributes
  stageItems.forEach((btn, i) => {
    if (!btn) return;
    const isActive = i === index;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  // 2. Update action button link & target
  if (stageActionLink && stageActionText) {
    stageActionLink.href = data.href;
    stageActionText.textContent = data.actionText;
    if (data.isExternal) {
      stageActionLink.target = '_blank';
      stageActionLink.rel = 'noopener noreferrer';
    } else {
      stageActionLink.removeAttribute('target');
      stageActionLink.removeAttribute('rel');
    }
  }

  // 3. Update copy email pill visibility
  if (stageCopyPill) {
    stageCopyPill.hidden = !data.showCopy;
  }
}

// Hook up snowIconMorph to update carousel on any icon change
if (snowIconMorph) {
  snowIconMorph.onIconChange = (idx) => updateCarouselUI(idx);
  updateCarouselUI(snowIconMorph.currentIndex);
}

// Click on carousel items
stageItems.forEach((btn, i) => {
  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (snowIconMorph) {
      snowIconMorph.switchIcon(i);
      const chimes = ['github', 'linkedin', 'email'];
      audio.playChime(chimes[i] || 'github');
    }
  });
});

// Arrow buttons
stageArrowPrev?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (snowIconMorph) {
    snowIconMorph.prevIcon();
    audio.playClick(820);
  }
});

stageArrowNext?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (snowIconMorph) {
    snowIconMorph.nextIcon();
    audio.playClick(860);
  }
});

// Return to igloo hero button
stageReturnBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  smoothScrollTo(0.0);
  audio.playChime('return');
});

// Action link click
stageActionLink?.addEventListener('click', () => {
  audio.playClick(960);
});

// Email copy button with affirmative two-tone chime
let copyTimeout = null;
stageCopyBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (navigator.clipboard && CONTENT.links.email) {
    navigator.clipboard.writeText(CONTENT.links.email).then(() => {
      audio.playChime('copy');
      if (stageCopyBtn && stageCopyLabel) {
        stageCopyBtn.classList.add('copied');
        stageCopyLabel.textContent = 'COPIED! ✓';
        clearTimeout(copyTimeout);
        copyTimeout = setTimeout(() => {
          stageCopyBtn.classList.remove('copied');
          stageCopyLabel.textContent = 'COPY';
        }, 2000);
      }
    }).catch(() => {});
  }
});

// Touch / pointer horizontal swipe gestures on carousel
let carouselTouchStartX = 0;
let carouselTouchStartY = 0;
stageCarousel?.addEventListener('touchstart', (e) => {
  carouselTouchStartX = e.touches[0].clientX;
  carouselTouchStartY = e.touches[0].clientY;
}, { passive: true });

stageCarousel?.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - carouselTouchStartX;
  const dy = e.changedTouches[0].clientY - carouselTouchStartY;
  if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) {
      snowIconMorph?.nextIcon();
    } else {
      snowIconMorph?.prevIcon();
    }
    audio.playClick(840);
  }
}, { passive: true });

// Expose testing helpers
window.__setCarouselIndex = updateCarouselUI;
window.__stageCarousel = stageCarousel;

/* ─────────────────────────────────────────
   Debug Toggle for Stage & Snow Icons (Modules 1, 2 & 4)
   Press 'D' key or invoke window.__toggleStageDebug()
───────────────────────────────────────── */
let stageDebugActive = false;
window.__toggleStageDebug = () => {
  stageDebugActive = !stageDebugActive;
  if (stageDebugActive) {
    if (stageEnv) stageEnv.show();
    if (snowIconMorph) snowIconMorph.setDebugMode(true);
    sceneIntro.group.visible = false;
    sceneContact.group.visible = false;
    const markers = document.getElementById('markers');
    if (markers) markers.style.opacity = '0';
    if (stageCarousel) {
      stageCarousel.hidden = false;
      stageCarousel.classList.add('visible');
      stageCarousel.style.opacity = '1';
      stageCarousel.style.pointerEvents = 'all';
      stageCarousel.style.transform = 'translateX(-50%) translateY(0)';
    }
    camera.position.set(0, 2.20, -15);
    camera.lookAt(0, 2.20, -20);
  } else {
    if (stageEnv) stageEnv.setProgress(scrollProgress);
    if (snowIconMorph) {
      snowIconMorph.setDebugMode(false);
      snowIconMorph.setProgress(scrollProgress);
    }
    sceneIntro.group.visible = true;
    const markers = document.getElementById('markers');
    if (markers) markers.style.opacity = '1';
    if (stageCarousel && scrollProgress < 0.65) {
      stageCarousel.classList.remove('visible');
      stageCarousel.style.opacity = '0';
      stageCarousel.style.pointerEvents = 'none';
      stageCarousel.hidden = true;
    }
    camera.position.set(0, 1.8, 0);
    camera.lookAt(0, 1.8, -8);
  }
  console.log(`[Stage Debug] ${stageDebugActive ? 'ACTIVE — Inspecting Stage & Snow Icons (Keys: 1=GitHub, 2=LinkedIn, 3=Email, Arrows=Cycle, D=Exit)' : 'INACTIVE — Returned to normal view'}`);
  return stageDebugActive;
};

/* ─────────────────────────────────────────
   Continuous Scrubbable Scroll Driver
   progress: 0.0 (Igloo Hero) <──> 1.0 (Contact Stage)
───────────────────────────────────────── */
let scrollProgress       = 0.0;
let targetScrollProgress = 0.0;
let isTweening           = false;
const tweenObj           = { p: 0.0 };

function smoothScrollTo(dest, duration = 1.35) {
  gsap.killTweensOf(tweenObj);
  isTweening = true;
  tweenObj.p = scrollProgress;

  gsap.to(tweenObj, {
    p: dest,
    duration: prefersReduced ? 0.05 : duration,
    ease: 'power2.inOut',
    onUpdate: () => {
      targetScrollProgress = tweenObj.p;
    },
    onComplete: () => {
      isTweening = false;
      targetScrollProgress = dest;
      scrollProgress = dest;
    },
  });
}

// Connect stateMachine click transitions to smooth scrub driver
stateMachine.onScrollRequest = (targetIndex) => {
  if (targetIndex === SCENE_INDEX.CONTACT) {
    smoothScrollTo(1.0);
  } else if (targetIndex === SCENE_INDEX.INTRO) {
    smoothScrollTo(0.0);
  }
};

/* ─────────────────────────────────────────
   Wheel & Touch scrubbing
───────────────────────────────────────── */
window.addEventListener('wheel', (e) => {
  if (stageDebugActive) return;
  if (isTweening) {
    gsap.killTweensOf(tweenObj);
    isTweening = false;
    targetScrollProgress = scrollProgress;
  }
  const delta = e.deltaY * 0.0012;
  targetScrollProgress = THREE.MathUtils.clamp(targetScrollProgress + delta, 0, 1);
}, { passive: true });

let touchStartY = 0;
let touchLastY  = 0;
window.addEventListener('touchstart', (e) => {
  touchStartY = e.touches[0].clientY;
  touchLastY  = touchStartY;
  if (isTweening) {
    gsap.killTweensOf(tweenObj);
    isTweening = false;
    targetScrollProgress = scrollProgress;
  }
}, { passive: true });

window.addEventListener('touchmove', (e) => {
  if (stageDebugActive) return;
  const currentY = e.touches[0].clientY;
  const dy = touchLastY - currentY;
  touchLastY = currentY;
  targetScrollProgress = THREE.MathUtils.clamp(targetScrollProgress + dy * 0.0024, 0, 1);
}, { passive: true });

/* ─────────────────────────────────────────
   Keyboard & Click navigation
───────────────────────────────────────── */
window.addEventListener('keydown', (e) => {
  // Debug toggle for Stage inspection
  if (e.key === 'd' || e.key === 'D') {
    window.__toggleStageDebug();
    return;
  }

  // Snow Icon switching shortcuts (Module 2 test & Stage exploration)
  if (snowIconMorph && (stageDebugActive || scrollProgress > 0.65)) {
    if (e.key === '1') {
      snowIconMorph.switchIcon(ICON_INDEX.GITHUB);
      audio.playChime('github');
      return;
    } else if (e.key === '2') {
      snowIconMorph.switchIcon(ICON_INDEX.LINKEDIN);
      audio.playChime('linkedin');
      return;
    } else if (e.key === '3') {
      snowIconMorph.switchIcon(ICON_INDEX.EMAIL);
      audio.playChime('email');
      return;
    } else if (e.key === 'ArrowRight') {
      snowIconMorph.nextIcon();
      audio.playClick(850);
      return;
    } else if (e.key === 'ArrowLeft') {
      snowIconMorph.prevIcon();
      audio.playClick(750);
      return;
    }
  }

  if (stageDebugActive) return;

  if (['ArrowDown', 'PageDown'].includes(e.key)) {
    smoothScrollTo(1.0);
  } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
    smoothScrollTo(0.0);
  } else if (e.key === 'Enter' && scrollProgress < 0.5) {
    smoothScrollTo(1.0);
  }
});

document.getElementById('scene-dot-0')?.addEventListener('click', () => smoothScrollTo(0.0));
document.getElementById('scene-dot-2')?.addEventListener('click', () => smoothScrollTo(1.0));
document.getElementById('marker-2')?.addEventListener('click', () => smoothScrollTo(1.0));
document.getElementById('contact-back')?.addEventListener('click', () => smoothScrollTo(0.0));
document.getElementById('scroll-hint')?.addEventListener('click', () => {
  smoothScrollTo(targetScrollProgress < 0.5 ? 1.0 : 0.0);
});

/* ─────────────────────────────────────────
   Mouse parallax
───────────────────────────────────────── */
const mouse = { x: 0, y: 0 };
window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2;
  mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

/* ─────────────────────────────────────────
   Resize (Module 5)
───────────────────────────────────────── */
window.addEventListener('resize', () => {
  onResize(renderer, composer, camera);
  snowIconMorph?.onResize();
});

/* ─────────────────────────────────────────
   Render loop (60fps target, zero per-frame JS allocations)
───────────────────────────────────────── */
const clock = new THREE.Clock();
let elapsed = 0;

function tick() {
  requestAnimationFrame(tick);
  const delta = clock.getDelta();
  elapsed += delta;

  // Film grain time
  if (filmPass?.uniforms?.uTime) filmPass.uniforms.uTime.value = elapsed;

  if (!stageDebugActive) {
    // 1. Smoothly interpolate scroll progress towards target
    const damp = prefersReduced ? 1.0 : 0.085;
    scrollProgress += (targetScrollProgress - scrollProgress) * damp;
    if (Math.abs(targetScrollProgress - scrollProgress) < 0.0001) {
      scrollProgress = targetScrollProgress;
    }

    // 2. Drive igloo per-brick transformation
    sceneIntro.setTransformProgress(scrollProgress);

    // 3. Stage environment emergence or legacy ring
    if (USE_PARTICLE_STAGE && stageEnv) {
      stageEnv.setProgress(scrollProgress);
      if (snowIconMorph) snowIconMorph.setProgress(scrollProgress);
      sceneContact.group.visible = false;

      // Sync overlay dots & markers
      const isIntro = scrollProgress < 0.25;
      const isContact = scrollProgress > 0.75;
      document.getElementById('scene-dot-0')?.classList.toggle('active', isIntro);
      document.getElementById('scene-dot-2')?.classList.toggle('active', isContact);
      const markers = document.getElementById('markers');
      if (markers) {
        markers.style.opacity = Math.max(0, 1.0 - scrollProgress * 3.5).toString();
        markers.style.pointerEvents = scrollProgress < 0.1 ? 'all' : 'none';
      }

      // Dynamic scroll hint feedback
      const scrollHint = document.getElementById('scroll-hint');
      if (scrollHint) {
        if (scrollProgress < 0.25) {
          scrollHint.textContent = 'SCROLL TO EXPLORE ↓';
        } else if (scrollProgress > 0.75) {
          scrollHint.textContent = 'SCROLL TO RETURN ↑';
        } else {
          scrollHint.textContent = 'STREAMING TO STAGE ↓';
        }
      }

      // Module 4: Dynamic Stage Carousel emergence
      if (stageCarousel) {
        if (scrollProgress >= 0.65) {
          stageCarousel.hidden = false;
          const stageAlpha = Math.min(1.0, Math.max(0.0, (scrollProgress - 0.65) / 0.22));
          stageCarousel.style.opacity = stageAlpha.toFixed(3);
          stageCarousel.style.pointerEvents = stageAlpha > 0.65 ? 'all' : 'none';
          const translateY = (1.0 - stageAlpha) * 16;
          stageCarousel.style.transform = `translateX(-50%) translateY(${translateY.toFixed(1)}px)`;
          if (stageAlpha > 0.1) {
            stageCarousel.classList.add('visible');
          } else {
            stageCarousel.classList.remove('visible');
          }
        } else {
          stageCarousel.style.opacity = '0';
          stageCarousel.style.pointerEvents = 'none';
          stageCarousel.classList.remove('visible');
          if (scrollProgress < 0.60) {
            stageCarousel.hidden = true;
          }
        }
      }
    } else {
      sceneContact.group.visible = scrollProgress > 0.02;
      const slabBounds = sceneIntro.getSlabScreenBounds(camera);
      stateMachine.syncProgress(scrollProgress, slabBounds);
    }

    // 4. Smooth Camera tracking from Hero into Stage (Module 5 Responsive Mobile Framing)
    const isMobile = window.innerWidth < 768;
    const aspect = window.innerWidth / window.innerHeight;
    const mobileZOffset = isMobile ? (aspect < 0.65 ? 1.25 : 0.85) : 0;
    const mobileHeroZOffset = isMobile ? (aspect < 0.65 ? 1.10 : 0.60) : 0;

    if (USE_PARTICLE_STAGE) {
      // Cinematic cubic ease for camera flight
      const easeP = scrollProgress * scrollProgress * (3.0 - 2.0 * scrollProgress);
      const camTargetY = THREE.MathUtils.lerp(1.8, isMobile ? 2.28 : 2.20, easeP);
      const camTargetZ = THREE.MathUtils.lerp(mobileHeroZOffset, -14.8 + mobileZOffset, easeP);
      const lookTargetY = THREE.MathUtils.lerp(1.8, isMobile ? 2.14 : 2.20, easeP);
      const lookTargetZ = THREE.MathUtils.lerp(-8.0, -20.0, easeP);

      const parallaxFactor = Math.max(0, 1.0 - scrollProgress * 3.0);
      const targetCamX = -mouse.x * 0.25 * parallaxFactor;
      const targetCamY = camTargetY + mouse.y * 0.12 * parallaxFactor;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.08);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.08);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 0.08);

      camera.lookAt(0, lookTargetY, lookTargetZ);
    } else {
      const camTargetY = THREE.MathUtils.lerp(1.8, isMobile ? 1.6 : 1.55, scrollProgress);
      const camTargetZ = THREE.MathUtils.lerp(0.0, -3.2 + mobileZOffset, scrollProgress);
      const parallaxFactor = Math.max(0, 1.0 - scrollProgress * 3.0);
      const targetCamX = -mouse.x * 0.25 * parallaxFactor;
      const targetCamY = camTargetY + mouse.y * 0.12 * parallaxFactor;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.08);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.08);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 0.08);

      camera.lookAt(0, camTargetY, -8);
    }
  } else {
    // Stage Debug active
    camera.position.set(0, 2.20, -15);
    camera.lookAt(0, 2.20, -20);
  }

  // 5. Update scene animations
  sceneIntro.update(delta, elapsed);
  if (USE_PARTICLE_STAGE && stageEnv) {
    stageEnv.update(delta, elapsed);
    if (snowIconMorph) snowIconMorph.update(delta, elapsed);
  } else {
    sceneContact.update(delta, elapsed);
  }

  composer.render();
}

/* ─────────────────────────────────────────
   Boot sequence
───────────────────────────────────────── */
async function boot() {
  const hudRole = document.querySelector('.hud-role');
  if (hudRole && CONTENT.role) {
    hudRole.textContent = CONTENT.role.toUpperCase();
  }

  const loader = new Loader();

  await loader.simulateProgress(2200);
  loader.setProgress(100);

  loader.hide(() => {
    soundBtn?.classList.add('active');
    audio.play();

    sceneIntro.show();
    stateMachine.syncOverlayVisibility(SCENE_INDEX.INTRO);

    gsap.from('#hud-tl', { opacity: 0, x: -20, duration: 1.0, delay: 0.3, ease: 'power3.out' });
    gsap.from('#hud-tr', { opacity: 0, x:  20, duration: 1.0, delay: 0.5, ease: 'power3.out' });
    gsap.from('#hud-bl', { opacity: 0, y:  20, duration: 1.0, delay: 0.7, ease: 'power3.out' });
    gsap.from('#hud-br', { opacity: 0, y:  20, duration: 1.0, delay: 0.7, ease: 'power3.out' });

    tick();
  });
}

boot();
