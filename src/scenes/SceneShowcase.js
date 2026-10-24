/**
 * SceneShowcase.js — Scene 2: Circular platform with concentric rings,
 * floating particle-built project shapes, skill labels, social links.
 */

import * as THREE from 'three';
import { gsap } from 'gsap';
import { CONTENT } from '../data/content.js';

/* ─── Helpers: generate point clouds ─── */
function sphereCloud(n, r = 1.2) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const phi   = Math.acos(2 * Math.random() - 1);
    const theta = 2 * Math.PI * Math.random();
    const rad   = r * (0.85 + Math.random() * 0.3);
    p[i * 3]     = rad * Math.sin(phi) * Math.cos(theta);
    p[i * 3 + 1] = rad * Math.cos(phi);
    p[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
  }
  return p;
}

function cubeCloud(n, s = 1.1) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    // Bias toward edges / faces
    const face = Math.floor(Math.random() * 3);
    p[i * 3]     = face === 0 ? (Math.random() > 0.5 ? s : -s) : (Math.random() - 0.5) * 2 * s;
    p[i * 3 + 1] = face === 1 ? (Math.random() > 0.5 ? s : -s) : (Math.random() - 0.5) * 2 * s;
    p[i * 3 + 2] = face === 2 ? (Math.random() > 0.5 ? s : -s) : (Math.random() - 0.5) * 2 * s;
  }
  return p;
}

function torusCloud(n, R = 1.0, r = 0.35) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    p[i * 3]     = (R + r * Math.cos(v)) * Math.cos(u);
    p[i * 3 + 1] = r * Math.sin(v);
    p[i * 3 + 2] = (R + r * Math.cos(v)) * Math.sin(u);
  }
  return p;
}

function getCloud(shape, n) {
  if (shape === 'cube')  return cubeCloud(n);
  if (shape === 'torus') return torusCloud(n);
  return sphereCloud(n);
}

export class SceneShowcase {
  constructor(sharedScene, camera) {
    this.scene   = sharedScene;
    this.camera  = camera;
    this.group   = new THREE.Group();
    this.scene.add(this.group);
    this.group.visible = false;

    this._currentProject = 0;
    this._morphing        = false;
    this._particleSystems = [];
    this._skillLabels     = [];

    this.PARTICLE_COUNT = window.innerWidth < 768 ? 1500 : 3500;

    this._build();
  }

  /* ══════════════════════════════════════════
     BUILD
  ══════════════════════════════════════════ */
  _build() {
    this._buildPlatform();
    this._buildParticles();
    this._buildSkillLabels();
    this._buildLights();
    this._bindUI();
  }

  _buildPlatform() {
    // ─── Main disc ───
    const discGeo = new THREE.CylinderGeometry(3.8, 3.8, 0.12, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e26,
      roughness: 0.5,
      metalness: 0.6,
      emissive: new THREE.Color(0x78c8e6),
      emissiveIntensity: 0.06,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = -1.6;
    this.group.add(disc);

    // ─── Concentric rings ───
    const ringRadii = [1.2, 2.0, 2.8, 3.6];
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x78c8e6,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });
    ringRadii.forEach((r, i) => {
      const geo = new THREE.RingGeometry(r - 0.014, r, 64);
      const mat = ringMat.clone();
      mat.opacity = 0.22 - i * 0.04;
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.53;
      this.group.add(ring);

      // Animate slow rotation
      ring.userData.rotSpeed = (i % 2 === 0 ? 1 : -1) * 0.003;
      this._ringMeshes = this._ringMeshes || [];
      this._ringMeshes.push(ring);
    });

    // ─── Rim glow (torus) ───
    const rimGeo = new THREE.TorusGeometry(3.8, 0.04, 16, 120);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x78c8e6,
      emissive: new THREE.Color(0x78c8e6),
      emissiveIntensity: 2.5,
      transparent: true,
      opacity: 0.75,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -1.53;
    this.group.add(rim);
  }

  _buildParticles() {
    const N = this.PARTICLE_COUNT;

    if (!CONTENT.projects || CONTENT.projects.length === 0) {
      return;
    }

    // Pre-compute clouds for each project
    CONTENT.projects.forEach(proj => {
      const positions = getCloud(proj.shape, N);
      this._particleSystems.push(positions);
    });

    // Create single Points mesh (we'll morph between position arrays)
    const geo = new THREE.BufferGeometry();
    const randoms = new Float32Array(N);
    const sizes   = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      randoms[i] = Math.random();
      sizes[i]   = Math.random() * 2.5 + 0.8;
    }

    // Start with first project
    const initPos = new Float32Array(this._particleSystems[0]);
    geo.setAttribute('position', new THREE.BufferAttribute(initPos, 3));
    geo.setAttribute('aRandom',  new THREE.BufferAttribute(randoms, 1));
    geo.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      color: 0x78c8e6,
      size: 0.045,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.particleMesh = new THREE.Points(geo, mat);
    this.particleMesh.position.y = 1.2;
    this.group.add(this.particleMesh);

    // Store current positions for interpolation
    this._currentPositions = new Float32Array(initPos);
    this._targetPositions  = new Float32Array(initPos);
  }

  _buildSkillLabels() {
    // Create CSS2D-style skill labels as DOM elements positioned around platform
    const container = document.createElement('div');
    container.id = 'skill-labels';
    container.style.cssText = `
      position:fixed; inset:0; pointer-events:none;
      z-index:9; display:none;
    `;
    document.body.appendChild(container);
    this._skillContainer = container;

    const skills = CONTENT.skills;
    skills.forEach((skill, i) => {
      const el = document.createElement('div');
      el.textContent = `[ ${skill} ]`;
      el.style.cssText = `
        position: absolute;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.58rem;
        color: #8E94A3;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        white-space: nowrap;
        transform: translate(-50%, -50%);
        opacity: 0;
        transition: color 0.2s;
      `;
      // Arrange in arc
      const angle  = (i / skills.length) * Math.PI * 2;
      el.dataset.angle  = angle;
      el.dataset.radius = 4.5 + (i % 3) * 0.6;
      container.appendChild(el);
      this._skillLabels.push(el);
    });
  }

  _buildLights() {
    const ambient = new THREE.AmbientLight(0x8ea0b8, 0.5);
    this.group.add(ambient);

    const key = new THREE.DirectionalLight(0xC9CDD6, 1.0);
    key.position.set(3, 8, 3);
    this.group.add(key);

    // Glow from below the platform
    const under = new THREE.PointLight(0x78c8e6, 5, 12);
    under.position.set(0, -2, 0);
    this.group.add(under);

    // Top fill
    const top = new THREE.PointLight(0xffffff, 1.5, 15);
    top.position.set(0, 6, 0);
    this.group.add(top);
  }

  _bindUI() {
    document.getElementById('proj-prev')?.addEventListener('click', () => this.prevProject());
    document.getElementById('proj-next')?.addEventListener('click', () => this.nextProject());

    // Keyboard arrows
    this._keyHandler = (e) => {
      if (!this.group.visible || !CONTENT.projects?.length) return;
      if (e.key === 'ArrowLeft')  this.prevProject();
      if (e.key === 'ArrowRight') this.nextProject();
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  /* ══════════════════════════════════════════
     SHOW / HIDE
  ══════════════════════════════════════════ */
  show() {
    if (!CONTENT.projects || CONTENT.projects.length === 0) return;
    this.scene.fog = new THREE.FogExp2(0x0d0f13, 0.03);
    this.group.visible = true;
    if (this._skillContainer) this._skillContainer.style.display = 'block';

    // Camera position for showcase
    gsap.to(this.camera.position, { x: 0, y: 2.5, z: 7, duration: 1.2, ease: 'power3.out' });
    gsap.to(this.camera.rotation, { x: -0.18, y: 0, z: 0, duration: 1.2, ease: 'power3.out' });

    // Show UI elements
    const projNav = document.getElementById('proj-nav');
    const projInfo = document.getElementById('proj-info');
    const socialLinks = document.getElementById('social-links');
    if (projNav) projNav.hidden  = false;
    if (projInfo) projInfo.hidden = false;
    if (socialLinks) socialLinks.hidden = false;
    const scrollHint = document.getElementById('scroll-hint');
    if (scrollHint) scrollHint.textContent = 'SCROLL TO CONTINUE ↓';

    // Update project info
    this._updateProjectUI(this._currentProject, false);

    // Fade in skill labels
    this._skillLabels.forEach((el, i) => {
      gsap.to(el, { opacity: 1, delay: i * 0.06, duration: 0.4 });
    });

    // Update scene dot
    this._setSceneDot(1);
  }

  killTimelines() {
    this._morphing = false;
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.camera.rotation);
    if (this._skillLabels) {
      this._skillLabels.forEach(el => gsap.killTweensOf(el));
    }
  }

  hide() {
    this.killTimelines();
    this.group.visible = false;
    if (this._skillContainer) this._skillContainer.style.display = 'none';
    const nav = document.getElementById('proj-nav');
    const info = document.getElementById('proj-info');
    const soc = document.getElementById('social-links');
    if (nav) nav.hidden = true;
    if (info) info.hidden = true;
    if (soc) soc.hidden = true;
  }

  /* ══════════════════════════════════════════
     PROJECT SWITCHING
  ══════════════════════════════════════════ */
  nextProject() {
    if (this._morphing || !CONTENT.projects?.length) return;
    this._currentProject = (this._currentProject + 1) % CONTENT.projects.length;
    this._morphTo(this._currentProject);
  }

  prevProject() {
    if (this._morphing || !CONTENT.projects?.length) return;
    this._currentProject = (this._currentProject - 1 + CONTENT.projects.length) % CONTENT.projects.length;
    this._morphTo(this._currentProject);
  }

  _morphTo(idx) {
    if (!this._particleSystems[idx] || !this.particleMesh) return;
    this._morphing = true;
    const target = this._particleSystems[idx];
    const current = this._currentPositions;
    const geo = this.particleMesh.geometry;

    // GSAP morph via progress object
    const prog = { t: 0 };
    gsap.to(prog, {
      t: 1,
      duration: 1.2,
      ease: 'power3.inOut',
      onUpdate: () => {
        const pos = geo.attributes.position.array;
        for (let i = 0; i < pos.length; i++) {
          pos[i] = current[i] + (target[i] - current[i]) * prog.t;
        }
        geo.attributes.position.needsUpdate = true;
      },
      onComplete: () => {
        // Copy target into current
        for (let i = 0; i < current.length; i++) current[i] = target[i];
        this._morphing = false;
        this._updateProjectUI(idx, true);
      },
    });

    // Update UI with slight delay
    this._updateProjectUI(idx, false);
  }

  _updateProjectUI(idx, animated) {
    if (!CONTENT.projects || !CONTENT.projects.length) return;
    const proj = CONTENT.projects[idx];
    if (!proj) return;
    const delay = animated ? 0.3 : 0;

    gsap.to('#proj-info', { opacity: 0, duration: 0.2, onComplete: () => {
      const elIndex = document.getElementById('proj-index');
      const elTitle = document.getElementById('proj-title');
      const elDesc  = document.getElementById('proj-desc');
      const elLink  = document.getElementById('proj-link');
      const elCount = document.getElementById('proj-count');
      if (elIndex) elIndex.textContent = proj.index || '';
      if (elTitle) elTitle.textContent = proj.title || '';
      if (elDesc)  elDesc.textContent  = proj.desc || '';
      if (elLink)  elLink.href         = proj.link || '#';
      if (elCount) elCount.textContent = `0${idx + 1} / 0${CONTENT.projects.length}`;
      gsap.to('#proj-info', { opacity: 1, duration: 0.4, delay });
    }});
  }

  _setSceneDot(n) {
    document.querySelectorAll('.scene-dot').forEach((d, i) => {
      d.classList.toggle('active', i === n);
    });
  }

  /* ══════════════════════════════════════════
     UPDATE
  ══════════════════════════════════════════ */
  update(delta, elapsed) {
    if (!this.group.visible) return;

    // Slow rotate particle cloud
    if (this.particleMesh) {
      this.particleMesh.rotation.y = elapsed * 0.12;
    }

    // Rotate rings
    if (this._ringMeshes) {
      this._ringMeshes.forEach(r => { r.rotation.z += r.userData.rotSpeed; });
    }

    // Gentle camera bob
    this.camera.position.y = 2.5 + Math.sin(elapsed * 0.5) * 0.05;

    // Update skill labels (project to screen)
    const w = window.innerWidth;
    const h = window.innerHeight;
    const camProjMatrix = new THREE.Matrix4().multiplyMatrices(
      this.camera.projectionMatrix,
      this.camera.matrixWorldInverse
    );

    this._skillLabels.forEach((el, i) => {
      const angle  = parseFloat(el.dataset.angle) + elapsed * 0.04;
      const radius = parseFloat(el.dataset.radius);
      const worldPos = new THREE.Vector3(
        Math.cos(angle) * radius,
        -1.5,
        Math.sin(angle) * radius
      );
      worldPos.applyMatrix4(this.group.matrixWorld);

      const ndc = worldPos.clone().applyMatrix4(camProjMatrix);
      if (ndc.z > 1) { el.style.opacity = '0'; return; }

      const sx = (ndc.x * 0.5 + 0.5) * w;
      const sy = (ndc.y * -0.5 + 0.5) * h;
      el.style.left = `${sx}px`;
      el.style.top  = `${sy}px`;
    });
  }

  dispose() {
    window.removeEventListener('keydown', this._keyHandler);
    this._skillContainer.remove();
    this.group.clear();
    this.scene.remove(this.group);
  }
}
