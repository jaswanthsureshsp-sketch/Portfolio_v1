/**
 * SceneContact.js — Scene 3: Glowing ring portal with orbital particle halo.
 * Heading and contact information are centered inside the ring with zero particle overlap.
 */

import * as THREE from 'three';
import { gsap } from 'gsap';

export class SceneContact {
  constructor(sharedScene, camera) {
    this.scene  = sharedScene;
    this.camera = camera;
    this.group  = new THREE.Group();
    // Position framed behind the bear landmark on the base platform
    this.group.position.set(0, 1.6, -8.3);
    this.scene.add(this.group);
    this.group.visible = false;

    this._portalOpen     = false;
    this._portalTimeline = null;
    this._raycaster      = new THREE.Raycaster();
    this._mouse          = new THREE.Vector2();

    this._build();
    this._bindEvents();
  }

  /* ══════════════════════════════════════════
     BUILD
  ══════════════════════════════════════════ */
  _build() {
    this._buildBackground();
    this._buildPortal();
    this._buildParticleHalo();
    this._buildLights();
  }

  _buildBackground() {
    // Keep foggy atmosphere consistent with world
    this.scene.fog = new THREE.FogExp2(0x8E94A3, 0.045);
    this.scene.background = new THREE.Color(0x8E94A3);
  }

  _buildPortal() {
    this.portalGroup = new THREE.Group();

    // ─── Outer glowing ring ───
    const outerGeo = new THREE.TorusGeometry(1.85, 0.05, 32, 120);
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: new THREE.Color(0xC9CDD6),
      emissiveIntensity: 3.2,
      roughness: 0.25,
      metalness: 0.7,
      transparent: true,
      opacity: 0.95,
    });
    this.outerRing = new THREE.Mesh(outerGeo, outerMat);
    this.portalGroup.add(this.outerRing);

    // ─── Mid counter-rotating accent ring ───
    const midGeo = new THREE.TorusGeometry(1.45, 0.02, 24, 100);
    const midMat = new THREE.MeshStandardMaterial({
      color: 0xC9CDD6,
      emissive: new THREE.Color(0x8E94A3),
      emissiveIntensity: 1.5,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.7,
    });
    this.midRing = new THREE.Mesh(midGeo, midMat);
    this.portalGroup.add(this.midRing);

    // ─── Inner subtle glow disc ───
    const discGeo = new THREE.CircleGeometry(1.35, 64);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0xC9CDD6,
      transparent: true,
      opacity: 0.04,
      side: THREE.DoubleSide,
    });
    this.portalDisc = new THREE.Mesh(discGeo, discMat);
    this.portalGroup.add(this.portalDisc);

    // ─── Hit target for interactive click ───
    const hitGeo = new THREE.CircleGeometry(2.0, 32);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
    this.hitTarget = new THREE.Mesh(hitGeo, hitMat);
    this.portalGroup.add(this.hitTarget);

    this.group.add(this.portalGroup);
  }

  /**
   * Orbital Particle Halo:
   * Particles orbit strictly in a band between radius 1.45 and 1.95 around the ring perimeter.
   * The inner center (radius < 1.35) is completely HOLLOW with 0 particles,
   * guaranteeing that the heading, email, and links NEVER overlap the particle core.
   */
  _buildParticleHalo() {
    const COUNT = window.innerWidth < 768 ? 500 : 1000;
    const positions = new Float32Array(COUNT * 3);
    const sizes     = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      // Hollow center: particles stay between 1.45 and 1.95
      const rad = 1.46 + Math.random() * 0.46;
      const zSpread = (Math.random() - 0.5) * 0.45;

      positions[i * 3 + 0] = Math.cos(theta) * rad;
      positions[i * 3 + 1] = Math.sin(theta) * rad;
      positions[i * 3 + 2] = zSpread;

      sizes[i] = Math.random() * 2 + 0.8;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      color: 0xFFFFFF,
      size: 0.04,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.haloParticles = new THREE.Points(geo, mat);
    this.group.add(this.haloParticles);

    this._haloPositions = positions;
    this._haloCount     = COUNT;
  }

  _buildLights() {
    const ambient = new THREE.AmbientLight(0x9EA8B6, 1.1);
    this.group.add(ambient);

    this.portalLight = new THREE.PointLight(0xFFFFFF, 3.5, 12);
    this.portalLight.position.set(0, 0, 0.5);
    this.group.add(this.portalLight);

    const back = new THREE.DirectionalLight(0xC9CDD6, 0.8);
    back.position.set(0, 4, -4);
    this.group.add(back);
  }

  _bindEvents() {
    this._clickHandler = (e) => {
      if (!this.group.visible) return;
      this._mouse.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this._raycaster.setFromCamera(this._mouse, this.camera);
      const hits = this._raycaster.intersectObject(this.hitTarget);
      if (hits.length > 0) {
        this.pulseRing();
      }
    };
    window.addEventListener('click', this._clickHandler);
  }

  /**
   * Interactive ring pulse on click
   */
  pulseRing() {
    if (!this.group.visible) return;
    this._portalTimeline?.kill();
    this._portalTimeline = gsap.timeline();
    this._portalTimeline.to(this.portalGroup.scale, { x: 1.25, y: 1.25, z: 1.25, duration: 0.35, ease: 'power2.out' });
    this._portalTimeline.to(this.portalGroup.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.6, ease: 'power3.out' });
    if (this.outerRing?.material) {
      this._portalTimeline.to(this.outerRing.material, { emissiveIntensity: 5.5, duration: 0.25 }, 0);
      this._portalTimeline.to(this.outerRing.material, { emissiveIntensity: 3.2, duration: 0.6 }, 0.25);
    }
  }

  /* ══════════════════════════════════════════
     TIMELINE MANAGEMENT & SHOW / HIDE
  ══════════════════════════════════════════ */
  killTimelines() {
    if (this._portalTimeline) {
      this._portalTimeline.kill();
      this._portalTimeline = null;
    }
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.camera.rotation);
    if (this.portalGroup) gsap.killTweensOf(this.portalGroup.scale);
    if (this.outerRing?.material) gsap.killTweensOf(this.outerRing.material);
    if (this.portalLight) gsap.killTweensOf(this.portalLight);
  }

  show() {
    this.killTimelines();
    this.group.visible = true;
    this._portalOpen   = true;

    // Camera framed centered on portal
    gsap.to(this.camera.position, { x: 0, y: 1.55, z: -3.2, duration: 1.0, ease: 'power3.out' });
    gsap.to(this.camera.rotation, { x: 0, y: 0, z: 0, duration: 1.0, ease: 'power3.out' });

    if (this.portalGroup) this.portalGroup.scale.set(1.15, 1.15, 1.15);
    if (this.outerRing?.material) this.outerRing.material.emissiveIntensity = 3.2;
  }

  hide() {
    this.killTimelines();
    this.group.visible = false;
    this._portalOpen   = false;
    if (this.portalGroup) this.portalGroup.scale.set(1, 1, 1);
  }

  /* ══════════════════════════════════════════
     UPDATE (called every frame)
  ══════════════════════════════════════════ */
  update(delta, elapsed) {
    if (!this.group.visible) return;

    // Counter-rotate rings
    if (this.outerRing) this.outerRing.rotation.z = elapsed * 0.25;
    if (this.midRing) {
      this.midRing.rotation.z = -elapsed * 0.45;
      this.midRing.rotation.x = elapsed * 0.15;
    }

    // Pulse portal light
    if (this.portalLight) {
      this.portalLight.intensity = 3.5 + Math.sin(elapsed * 2.2) * 0.8;
    }

    // Gently rotate particle halo around perimeter
    if (this.haloParticles) {
      this.haloParticles.rotation.z = elapsed * 0.15;
      this.haloParticles.rotation.y = Math.sin(elapsed * 0.2) * 0.08;
    }
  }

  dispose() {
    window.removeEventListener('click', this._clickHandler);
    this.killTimelines();
    this.group.clear();
    this.scene.remove(this.group);
  }
}
