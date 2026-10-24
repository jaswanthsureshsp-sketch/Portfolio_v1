/**
 * stateMachine.js — Centralized Scene State Machine
 *
 * Guarantees that:
 * 1. Exactly one scene state is active at any time ('intro', 'showcase', 'contact').
 * 2. Overlays from one scene never leak or linger in another scene.
 * 3. Supports continuous scroll progress synchronization between Intro (Igloo) and Contact (Snow Bear).
 * 4. Strictly controls contact overlay appearance timing and 3D slab alignment.
 * 5. All running GSAP timelines across scenes and DOM overlays are terminated on every transition.
 */

import { gsap } from 'gsap';
import { CONTENT } from '../data/content.js';

export const SCENE_INDEX = {
  INTRO: 0,
  SHOWCASE: 1,
  CONTACT: 2,
};

export const SCENE_NAMES = ['intro', 'showcase', 'contact'];

export class SceneStateMachine {
  constructor({ sceneIntro, sceneShowcase, sceneContact, canvas, camera, filmPass, bloomPass }) {
    this.scenes = [sceneIntro, sceneShowcase, sceneContact];
    this.canvas = canvas;
    this.camera = camera;
    this.filmPass = filmPass;
    this.bloomPass = bloomPass;

    this.currentState = SCENE_INDEX.INTRO;
    this.isTransitioning = false;
    this.onScrollRequest = null;

    // Cache all overlay and HUD elements
    this.dom = {
      markers: document.getElementById('markers'),
      markerItems: document.querySelectorAll('.marker'),
      projNav: document.getElementById('proj-nav'),
      projInfo: document.getElementById('proj-info'),
      socialLinks: document.getElementById('social-links'),
      contactPanel: document.getElementById('contact-panel'),
      contactHint: document.getElementById('contact-hint'),
      scrollHint: document.getElementById('scroll-hint'),
      dots: document.querySelectorAll('.scene-dot'),
    };

    const hasProjects = Boolean(CONTENT.projects && CONTENT.projects.length > 0);
    const dot1 = document.getElementById('scene-dot-1');
    if (dot1) dot1.hidden = !hasProjects;
    const marker1 = document.getElementById('marker-1');
    if (marker1) marker1.hidden = !hasProjects;
    if (this.dom.projNav) this.dom.projNav.hidden = !hasProjects;
    if (this.dom.projInfo) this.dom.projInfo.hidden = !hasProjects;
  }

  getCurrentState() {
    return this.currentState;
  }

  getCurrentStateName() {
    return SCENE_NAMES[this.currentState];
  }

  isBusy() {
    return this.isTransitioning;
  }

  /**
   * Kills all running GSAP timelines and tweens across all scenes and DOM overlays.
   */
  killAllTimelines() {
    this.scenes.forEach(scene => {
      if (scene && typeof scene.killTimelines === 'function') {
        scene.killTimelines();
      }
    });

    gsap.killTweensOf(this.canvas);
    if (this.dom.contactPanel) gsap.killTweensOf(this.dom.contactPanel);
    if (this.dom.contactHint)  gsap.killTweensOf(this.dom.contactHint);
    if (this.dom.projNav)      gsap.killTweensOf(this.dom.projNav);
    if (this.dom.projInfo)     gsap.killTweensOf(this.dom.projInfo);
    if (this.dom.socialLinks)  gsap.killTweensOf(this.dom.socialLinks);
    if (this.dom.scrollHint)   gsap.killTweensOf(this.dom.scrollHint);
    this.dom.markerItems.forEach(m => gsap.killTweensOf(m));
  }

  /**
   * Real-time progress synchronization with the continuous scroll driver and 3D slab projection.
   *
   * @param {number} p Progress from 0.0 (Igloo) to 1.0 (Bear).
   * @param {{x: number, y: number, width: number, inFront: boolean}} [slabBounds] Projected slab screen coordinates.
   */
  syncProgress(p, slabBounds) {
    const isContactHalf = p >= 0.5;
    this.currentState = isContactHalf ? SCENE_INDEX.CONTACT : SCENE_INDEX.INTRO;

    // Update scene dots
    if (this.dom.dots) {
      this.dom.dots.forEach((dot, idx) => {
        if (idx === 0) dot.classList.toggle('active', !isContactHalf);
        if (idx === 2) dot.classList.toggle('active', isContactHalf);
      });
    }

    // Update scroll hint text
    if (this.dom.scrollHint) {
      this.dom.scrollHint.hidden = false;
      this.dom.scrollHint.textContent = isContactHalf ? 'SCROLL TO RETURN ↑' : 'SCROLL TO EXPLORE ↓';
    }

    // Strict contact overlay timing and positioning on the slab
    const panel = this.dom.contactPanel;
    if (panel) {
      // Strictly hidden until bear has settled (p >= 0.90)
      if (p >= 0.90 && slabBounds && slabBounds.inFront) {
        const u = Math.min(1, (p - 0.90) / 0.10);
        panel.hidden = false;
        panel.style.left = `${slabBounds.x}px`;
        panel.style.top = `${slabBounds.y}px`;
        panel.style.width = `${Math.min(460, Math.max(280, slabBounds.width * 0.88))}px`;
        panel.style.opacity = String(Math.max(0, Math.min(1, u * 1.5)));
        panel.style.pointerEvents = u > 0.65 ? 'all' : 'none';
        const translateY = (1 - u) * 8;
        panel.style.transform = `translate(-50%, calc(-50% + ${translateY}px)) scale(${0.96 + u * 0.04})`;
      } else {
        // Immediately hidden when scrolling back up (p < 0.90) before bear deconstruction starts
        panel.hidden = true;
        panel.style.opacity = '0';
        panel.style.pointerEvents = 'none';
      }
    }
  }

  /**
   * Strictly enforces visibility of overlays based on the active scene index.
   */
  syncOverlayVisibility(sceneIndex) {
    const {
      markers, markerItems,
      projNav, projInfo, socialLinks,
      contactPanel, contactHint, scrollHint,
      dots
    } = this.dom;

    const hasProjects = Boolean(CONTENT.projects && CONTENT.projects.length > 0);

    const dot1 = document.getElementById('scene-dot-1');
    if (dot1) dot1.hidden = !hasProjects;

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === sceneIndex);
    });

    // 1. INTRO OVERLAYS
    const isIntro = sceneIndex === SCENE_INDEX.INTRO;
    if (markers) markers.hidden = !isIntro;
    const marker1 = document.getElementById('marker-1');
    if (marker1) marker1.hidden = !hasProjects;
    markerItems.forEach(m => {
      if (m.id === 'marker-1' && !hasProjects) {
        m.classList.remove('visible');
      } else {
        m.classList.toggle('visible', isIntro);
      }
    });

    // 2. SHOWCASE OVERLAYS
    const isShowcase = sceneIndex === SCENE_INDEX.SHOWCASE && hasProjects;
    if (projNav) projNav.hidden = !isShowcase;
    if (projInfo) projInfo.hidden = !isShowcase;
    if (socialLinks) socialLinks.hidden = !isShowcase;

    // 3. CONTACT OVERLAYS
    const isContact = sceneIndex === SCENE_INDEX.CONTACT;
    if (contactPanel) {
      if (isContact) {
        contactPanel.hidden = false;
        contactPanel.style.opacity = '1';
        panel.style.pointerEvents = 'all';
      } else {
        contactPanel.hidden = true;
        contactPanel.style.opacity = '0';
        contactPanel.style.pointerEvents = 'none';
      }
    }
    if (contactHint) {
      contactHint.hidden = true;
    }

    // 4. SCROLL HINT TEXT
    if (scrollHint) {
      if (isIntro) {
        scrollHint.hidden = false;
        scrollHint.textContent = 'SCROLL TO EXPLORE ↓';
      } else if (isShowcase) {
        scrollHint.hidden = false;
        scrollHint.textContent = 'SCROLL TO CONTINUE ↓';
      } else if (isContact) {
        scrollHint.hidden = false;
        scrollHint.textContent = 'SCROLL TO RETURN ↑';
      } else {
        scrollHint.hidden = true;
      }
    }
  }

  /**
   * Trigger transition to target scene index (0, 1, or 2).
   */
  transitionTo(targetIndex) {
    const hasProjects = Boolean(CONTENT.projects && CONTENT.projects.length > 0);
    if (!hasProjects && targetIndex === SCENE_INDEX.SHOWCASE) {
      targetIndex = this.currentState === SCENE_INDEX.INTRO ? SCENE_INDEX.CONTACT : SCENE_INDEX.INTRO;
    }

    // If a continuous scroll delegate is attached, let it drive the transformation smoothly
    if (this.onScrollRequest && (targetIndex === SCENE_INDEX.INTRO || targetIndex === SCENE_INDEX.CONTACT)) {
      this.onScrollRequest(targetIndex);
      return;
    }

    if (targetIndex === this.currentState || this.isTransitioning) return;
    this.isTransitioning = true;

    const fromIndex = this.currentState;
    this.currentState = targetIndex;

    this.killAllTimelines();

    // Glitch chroma & bloom spike for transition burst
    if (this.filmPass?.uniforms?.uChroma) {
      const origChroma = this.filmPass.uniforms.uChroma.value;
      this.filmPass.uniforms.uChroma.value = 0.022;
      setTimeout(() => {
        gsap.to(this.filmPass.uniforms.uChroma, { value: origChroma, duration: 0.8 });
      }, 120);
    }
    if (this.bloomPass) {
      const origBloom = this.bloomPass.strength;
      this.bloomPass.strength = 1.8;
      gsap.to(this.bloomPass, { strength: origBloom, duration: 0.9 });
    }

    this.syncOverlayVisibility(-1);

    const fromScene = this.scenes[fromIndex];
    const toScene = this.scenes[targetIndex];

    if (fromIndex === SCENE_INDEX.INTRO && targetIndex === SCENE_INDEX.SHOWCASE) {
      fromScene.triggerTransition(() => {
        fromScene.hide();
        toScene.show();
        this.syncOverlayVisibility(targetIndex);
        this.isTransitioning = false;
      });
    } else {
      gsap.to(this.canvas, {
        opacity: 0,
        duration: 0.38,
        ease: 'power2.in',
        onComplete: () => {
          fromScene.hide();
          toScene.show();
          this.syncOverlayVisibility(targetIndex);
          gsap.to(this.canvas, {
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            onComplete: () => {
              this.isTransitioning = false;
            }
          });
        }
      });
    }
  }
}
