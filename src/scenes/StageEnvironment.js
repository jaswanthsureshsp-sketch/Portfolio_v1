/**
 * StageEnvironment.js — Isolated Stage Environment (Module 1).
 *
 * Implements a separate, cinematic room for the snow particle icon showcase:
 * - Circular stepped platform in silver/grey architectural materiality
 * - Concentric floor rings with edge glow
 * - Thin glass cylinder around the center (fine triangulated wireframe mesh with subtle additive shimmer)
 * - Overhead glowing ring of light & downlight illumination
 * - Floating micro-dust particles and atmospheric mist
 */

import * as THREE from 'three';

export class StageEnvironment {
  constructor(sharedScene, stageCenter = new THREE.Vector3(0, 0.4, -20)) {
    this.scene = sharedScene;
    this.center = stageCenter.clone();
    this.baseY = stageCenter.y;

    this.group = new THREE.Group();
    this.group.position.copy(this.center);
    this.scene.add(this.group);
    this.group.visible = false;

    this._dustPositions = null;
    this._dustVelocities = null;
    this._dustMesh = null;
    this._materials = [];

    this._build();
  }

  /* ══════════════════════════════════════════
     BUILD
  ══════════════════════════════════════════ */
  _build() {
    this._buildPlatform();
    this._buildGlassCylinder();
    this._buildOverheadRing();
    this._buildDust();
    this._buildLights();
  }

  /**
   * 1. Circular stepped platform with concentric architectural rings and edge glow.
   */
  _buildPlatform() {
    this.platformGroup = new THREE.Group();

    // ─── Base plinth (lower disc) ───
    const baseGeo = new THREE.CylinderGeometry(2.9, 3.1, 0.18, 64);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xA6AEBA,
      roughness: 0.68,
      metalness: 0.12,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = 0.09;
    baseMesh.receiveShadow = true;
    this.platformGroup.add(baseMesh);
    this._materials.push(baseMat);

    // ─── Main platform stage (upper disc) ───
    const topGeo = new THREE.CylinderGeometry(2.55, 2.65, 0.16, 64);
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xC4C9D3,
      roughness: 0.52,
      metalness: 0.20,
    });
    this.topMesh = new THREE.Mesh(topGeo, topMat);
    this.topMesh.position.y = 0.24;
    this.topMesh.receiveShadow = true;
    this.platformGroup.add(this.topMesh);
    this._materials.push(topMat);

    // ─── Concentric architectural rings on top surface ───
    const ringRadii = [1.1, 1.65, 2.1, 2.45];
    this.floorRings = [];
    ringRadii.forEach((r, idx) => {
      const ringGeo = new THREE.RingGeometry(r - 0.012, r, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0x8E94A3 : 0xDDE2EC,
        transparent: true,
        opacity: 0.28 - idx * 0.04,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.322 + idx * 0.001;
      this.platformGroup.add(ringMesh);
      this.floorRings.push(ringMesh);
      this._materials.push(ringMat);
    });

    // ─── Perimeter soft edge glow ring ───
    const edgeGlowGeo = new THREE.TorusGeometry(2.55, 0.022, 16, 80);
    const edgeGlowMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: new THREE.Color(0xC9CDD6),
      emissiveIntensity: 1.8,
      roughness: 0.25,
      metalness: 0.7,
      transparent: true,
      opacity: 0.9,
    });
    this.edgeGlow = new THREE.Mesh(edgeGlowGeo, edgeGlowMat);
    this.edgeGlow.rotation.x = Math.PI / 2;
    this.edgeGlow.position.y = 0.32;
    this.platformGroup.add(this.edgeGlow);
    this._materials.push(edgeGlowMat);

    this.group.add(this.platformGroup);
  }

  /**
   * 2. Thin glass cylinder around platform center.
   * Fine triangulated wireframe mesh with faint edge shimmer (low opacity, additive).
   */
  _buildGlassCylinder() {
    this.cylinderGroup = new THREE.Group();

    const CYL_RADIUS = 1.85;
    const CYL_HEIGHT = 3.3;
    const CYL_Y = 0.32 + CYL_HEIGHT * 0.5; // sits on platform surface

    // Triangulated wireframe mesh
    const wireGeo = new THREE.CylinderGeometry(CYL_RADIUS, CYL_RADIUS, CYL_HEIGHT, 36, 14, true);
    this.wireMat = new THREE.MeshBasicMaterial({
      color: 0xDDE2EC,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.wireMesh = new THREE.Mesh(wireGeo, this.wireMat);
    this.wireMesh.position.y = CYL_Y;
    this.cylinderGroup.add(this.wireMesh);
    this._materials.push(this.wireMat);

    // Subtle outer halo shell for depth shimmer
    const outerWireGeo = new THREE.CylinderGeometry(CYL_RADIUS + 0.04, CYL_RADIUS + 0.04, CYL_HEIGHT, 24, 8, true);
    this.outerWireMat = new THREE.MeshBasicMaterial({
      color: 0x8E94A3,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const outerWireMesh = new THREE.Mesh(outerWireGeo, this.outerWireMat);
    outerWireMesh.position.y = CYL_Y;
    this.cylinderGroup.add(outerWireMesh);
    this._materials.push(this.outerWireMat);

    // Base rim ring
    const baseRimGeo = new THREE.TorusGeometry(CYL_RADIUS, 0.018, 16, 72);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xC9CDD6,
      emissive: new THREE.Color(0x8E94A3),
      emissiveIntensity: 1.2,
      roughness: 0.3,
      metalness: 0.7,
      transparent: true,
      opacity: 0.75,
    });
    const baseRim = new THREE.Mesh(baseRimGeo, rimMat);
    baseRim.rotation.x = Math.PI / 2;
    baseRim.position.y = 0.32;
    this.cylinderGroup.add(baseRim);
    this._materials.push(rimMat);

    // Top rim ring
    const topRim = new THREE.Mesh(baseRimGeo, rimMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.32 + CYL_HEIGHT;
    this.cylinderGroup.add(topRim);

    this.group.add(this.cylinderGroup);
    this.cylinderCenterY = CYL_Y;
  }

  /**
   * 3. Overhead glowing ring of light & focused downlight.
   */
  _buildOverheadRing() {
    this.overheadGroup = new THREE.Group();

    const ringRadius = 1.85;
    const ringY = 0.32 + 3.3 + 0.12;

    const ringGeo = new THREE.TorusGeometry(ringRadius, 0.032, 16, 80);
    this.ringMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: new THREE.Color(0xDDE2EC),
      emissiveIntensity: 2.6,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.95,
    });
    this.overheadRing = new THREE.Mesh(ringGeo, this.ringMat);
    this.overheadRing.rotation.x = Math.PI / 2;
    this.overheadRing.position.y = ringY;
    this.overheadGroup.add(this.overheadRing);
    this._materials.push(this.ringMat);

    // Inner subtle glow core
    const coreGeo = new THREE.TorusGeometry(ringRadius, 0.012, 12, 60);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.85,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.rotation.x = Math.PI / 2;
    coreMesh.position.y = ringY;
    this.overheadGroup.add(coreMesh);
    this._materials.push(coreMat);

    this.group.add(this.overheadGroup);
  }

  /**
   * 4. Floating micro-dust particles drifting slowly in the chamber.
   */
  _buildDust() {
    const DUST_COUNT = 450;
    const positions = new Float32Array(DUST_COUNT * 3);
    const velocities = new Float32Array(DUST_COUNT * 3);

    for (let i = 0; i < DUST_COUNT; i++) {
      // Cylinder volume: radius <= 2.2, height: 0.3 to 3.8
      const angle = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * 2.1;
      const y = 0.4 + Math.random() * 3.4;

      positions[i * 3 + 0] = Math.cos(angle) * rad;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * rad;

      velocities[i * 3 + 0] = (Math.random() - 0.5) * 0.04;
      velocities[i * 3 + 1] = 0.02 + Math.random() * 0.04; // slow upward drift
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.04;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.dustMat = new THREE.PointsMaterial({
      color: 0xFFFFFF,
      size: 0.035,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this._dustMesh = new THREE.Points(geo, this.dustMat);
    this.group.add(this._dustMesh);
    this._materials.push(this.dustMat);

    this._dustPositions = positions;
    this._dustVelocities = velocities;
    this._dustCount = DUST_COUNT;
  }

  /**
   * 5. Lights dedicated to the stage chamber.
   */
  _buildLights() {
    this.lightGroup = new THREE.Group();

    // Overhead warm-cool point downlight
    this.downLight = new THREE.PointLight(0xFFFFFF, 3.2, 10);
    this.downLight.position.set(0, 3.6, 0);
    this.lightGroup.add(this.downLight);

    // Platform center upward bounce light
    this.bounceLight = new THREE.PointLight(0x8E94A3, 1.4, 6);
    this.bounceLight.position.set(0, 0.6, 0);
    this.lightGroup.add(this.bounceLight);

    // Subtle front key light
    this.frontLight = new THREE.DirectionalLight(0xDDE2EC, 0.7);
    this.frontLight.position.set(0, 2.5, 5);
    this.lightGroup.add(this.frontLight);

    this.group.add(this.lightGroup);
  }

  /* ══════════════════════════════════════════
     API & SCROLL PROGRESS
  ══════════════════════════════════════════ */

  /**
   * Returns the center coordinate of the stage in world space (where icons float).
   */
  getChamberCenter() {
    return new THREE.Vector3(this.center.x, this.center.y + 1.80, this.center.z);
  }

  /**
   * Returns the camera docking position at Stage focus (P = 1.0).
   */
  getFrontCameraPosition() {
    return new THREE.Vector3(this.center.x, this.center.y + 1.80, this.center.z + 5.0);
  }

  /**
   * Controls stage emergence during scroll progress.
   *
   * @param {number} p Overall scroll progress from 0.0 to 1.0.
   */
  setProgress(p) {
    if (p <= 0.28) {
      this.group.visible = false;
      return;
    }

    this.group.visible = true;

    if (p >= 0.75) {
      // Phase C: Fully arrived at stage
      this.group.position.y = this.baseY;
      this.setOpacity(1.0);
    } else {
      // Phase B: Emerging smoothly from fog (0.28 to 0.75)
      const u = (p - 0.28) / (0.75 - 0.28);
      const e = u * u * (3 - 2 * u); // smoothstep

      // Gentle vertical rise from below fog line
      this.group.position.y = this.baseY - (1 - e) * 1.6;
      this.setOpacity(e);
    }
  }

  /**
   * Modulates material opacities smoothly.
   */
  setOpacity(alpha) {
    if (this.wireMat) this.wireMat.opacity = 0.12 * alpha;
    if (this.outerWireMat) this.outerWireMat.opacity = 0.06 * alpha;
    if (this.dustMat) this.dustMat.opacity = 0.45 * alpha;
    if (this.edgeGlow?.material) this.edgeGlow.material.opacity = 0.9 * alpha;
    if (this.overheadRing?.material) this.overheadRing.material.opacity = 0.95 * alpha;
    if (this.downLight) this.downLight.intensity = 3.2 * alpha;
  }

  show() {
    this.group.visible = true;
    this.group.position.y = this.baseY;
    this.setOpacity(1.0);
  }

  hide() {
    this.group.visible = false;
  }

  /* ══════════════════════════════════════════
     UPDATE (called every frame in render loop)
  ══════════════════════════════════════════ */
  update(delta, elapsed) {
    if (!this.group.visible) return;

    // 1. Shimmer & slow rotation of wireframe glass cylinder
    if (this.wireMesh) {
      this.wireMesh.rotation.y = elapsed * 0.04;
      if (this.wireMat) {
        // Subtle edge breathing shimmer
        this.wireMat.opacity = 0.10 + Math.sin(elapsed * 1.8) * 0.03;
      }
    }

    // 2. Slow counter-rotation of overhead light ring
    if (this.overheadRing) {
      this.overheadRing.rotation.z = -elapsed * 0.08;
      if (this.ringMat) {
        this.ringMat.emissiveIntensity = 2.4 + Math.sin(elapsed * 2.2) * 0.4;
      }
    }

    // 3. Gentle pulse on platform edge glow
    if (this.edgeGlow?.material) {
      this.edgeGlow.material.emissiveIntensity = 1.6 + Math.sin(elapsed * 1.5) * 0.3;
    }

    // 4. Update drifting micro-dust particles
    if (this._dustMesh && this._dustPositions) {
      const p = this._dustPositions;
      const v = this._dustVelocities;
      const N = this._dustCount;

      for (let i = 0; i < N; i++) {
        p[i * 3 + 0] += v[i * 3 + 0] * delta;
        p[i * 3 + 1] += v[i * 3 + 1] * delta;
        p[i * 3 + 2] += v[i * 3 + 2] * delta;

        // Wrap around chamber bounds
        if (p[i * 3 + 1] > 3.8) {
          p[i * 3 + 1] = 0.4;
          const angle = Math.random() * Math.PI * 2;
          const rad = Math.sqrt(Math.random()) * 2.0;
          p[i * 3 + 0] = Math.cos(angle) * rad;
          p[i * 3 + 2] = Math.sin(angle) * rad;
        }
      }
      this._dustMesh.geometry.attributes.position.needsUpdate = true;
    }
  }

  dispose() {
    this.group.clear();
    this.scene.remove(this.group);
  }
}
