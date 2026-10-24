/**
 * SceneIntro.js — Scene 1: Foggy icy landscape with procedural igloo dome landmark,
 * falling fluffy snow, glowing apex halo, floating ice shards, and crosshair HUD markers.
 * Designed to match igloo.inc's icy foggy grey-white aesthetic (#C9CDD6, #8E94A3, #3A3F4B).
 *
 * Extended with dual-transform flight mechanics that smoothly deconstruct the igloo
 * into a solid snow bear holding a rectangular message slab, driven by scroll progress.
 * Supports prefers-reduced-motion with direct linear interpolation.
 */

import * as THREE from 'three';
import { gsap } from 'gsap';
import { CONTENT, USE_PARTICLE_STAGE } from '../data/content.js';
import { generateBearTransforms, getSlabMetrics } from './bearLayout.js';

export class SceneIntro {
  constructor(sharedScene, camera) {
    this.scene   = sharedScene;
    this.camera  = camera;
    this.group   = new THREE.Group();
    this.scene.add(this.group);

    this.blocks = [];
    this._shards = [];
    this._snowPositions = null;
    this._snowVelocities = null;
    this._snowSway = null;
    this._clock = new THREE.Clock();
    this._transformProgress = 0.0;

    this._build();
    this._initBearTransforms();
  }

  /* ══════════════════════════════════════════
     BUILD
  ══════════════════════════════════════════ */
  _build() {
    this._buildFog();
    this._buildGround();
    this._buildIglooDome();
    this._buildFloatingShards();
    this._buildSnow();
    this._buildMistPlanes();
    this._buildLights();
    this._setupMarkerPositions();
  }

  _buildFog() {
    // Soft, pale icy grey-white fog matching igloo.inc palette
    this.scene.fog = new THREE.FogExp2(0xB8BEC9, 0.038);
    this.scene.background = new THREE.Color(0xB8BEC9);
  }

  _buildGround() {
    // Expansive terrain with subtle snowdrift undulations
    const geo = new THREE.PlaneGeometry(90, 90, 70, 70);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Soft organic snow dunes
      const dune =
        Math.sin(x * 0.18) * 0.22 +
        Math.cos(z * 0.22) * 0.18 +
        Math.sin(x * 0.45 + z * 0.35) * 0.08;
      pos.setY(i, dune - 0.25);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: 0xA6AEBA,
      roughness: 0.72,
      metalness: 0.06,
      flatShading: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    this.group.add(mesh);

    // Fine tech / architectural ground grid overlay in #8E94A3
    const gridGeo = new THREE.PlaneGeometry(80, 80, 32, 32);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x8E94A3,
      wireframe: true,
      transparent: true,
      opacity: 0.07,
    });
    const grid = new THREE.Mesh(gridGeo, gridMat);
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = -0.22;
    this.group.add(grid);
  }

  /* ══════════════════════════════════════════
     IGLOO-STYLE DOME LANDMARK
  ══════════════════════════════════════════ */
  _buildIglooDome() {
    this.iglooGroup = new THREE.Group();
    this.blocks = [];

    // Dome parameters
    const DOME_RADIUS = 2.45;
    const DOME_HEIGHT = 2.4;

    // ─── Ground plinth / base mound ───
    const moundGeo = new THREE.CylinderGeometry(DOME_RADIUS + 0.6, DOME_RADIUS + 1.2, 0.28, 36);
    const moundMat = new THREE.MeshStandardMaterial({
      color: 0xB0B7C4,
      roughness: 0.65,
      metalness: 0.05,
    });
    const mound = new THREE.Mesh(moundGeo, moundMat);
    mound.position.y = -0.12;
    this.iglooGroup.add(mound);

    // ─── Concentric Ground Rings (HUD / Architectural aesthetics) ───
    const ringRadii = [3.4, 4.4, 5.6, 7.2];
    ringRadii.forEach((r, idx) => {
      const ringGeo = new THREE.RingGeometry(r - 0.015, r, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x8E94A3,
        transparent: true,
        opacity: 0.22 - idx * 0.04,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = -0.21 + idx * 0.002;
      this.iglooGroup.add(ringMesh);
    });

    // ─── Procedural Igloo Blocks (7 Tiers of Masonry) ───
    const tiers = [
      { phi: 0.10, count: 22, height: 0.38, depth: 0.44 },
      { phi: 0.26, count: 20, height: 0.36, depth: 0.42 },
      { phi: 0.44, count: 18, height: 0.36, depth: 0.40 },
      { phi: 0.62, count: 15, height: 0.34, depth: 0.38 },
      { phi: 0.80, count: 12, height: 0.32, depth: 0.36 },
      { phi: 0.98, count: 9,  height: 0.30, depth: 0.34 },
      { phi: 1.18, count: 6,  height: 0.28, depth: 0.32 },
    ];

    // Shared block palette variations around #C9CDD6
    const blockColors = [0xC9CDD6, 0xD4D8E2, 0xBFC4CF, 0xC4C9D3];

    tiers.forEach((tier, tierIdx) => {
      const rAtTier = Math.cos(tier.phi) * DOME_RADIUS;
      const yAtTier = Math.sin(tier.phi) * DOME_HEIGHT;
      const arcPerBlock = (Math.PI * 2) / tier.count;
      const blockWidth = (arcPerBlock * rAtTier) * 0.93; // 7% gap for mortar lines
      const staggerOffset = (tierIdx % 2) * (arcPerBlock * 0.5);

      for (let i = 0; i < tier.count; i++) {
        const theta = i * arcPerBlock + staggerOffset;

        // Create opening for entrance tunnel on bottom 2 tiers (front facing camera: theta near PI/2)
        const angleFromFront = Math.abs(theta - Math.PI / 2);
        if (tierIdx === 0 && angleFromFront < 0.45) continue;
        if (tierIdx === 1 && angleFromFront < 0.35) continue;

        const bx = Math.cos(theta) * rAtTier;
        const bz = Math.sin(theta) * rAtTier;
        const by = yAtTier;

        // Block geometry
        const bGeo = new THREE.BoxGeometry(blockWidth, tier.height, tier.depth);

        // Subtle vertex chamfer / jitter for stylized chiseled ice look
        const bPos = bGeo.attributes.position;
        for (let k = 0; k < bPos.count; k++) {
          bPos.setX(k, bPos.getX(k) + (Math.sin(k * 3.1) * 0.012));
          bPos.setY(k, bPos.getY(k) + (Math.cos(k * 2.7) * 0.010));
        }
        bGeo.computeVertexNormals();

        // Material with frosty subtle variation
        const cVal = blockColors[(tierIdx * 3 + i) % blockColors.length];
        const bMat = new THREE.MeshStandardMaterial({
          color: cVal,
          roughness: 0.52,
          metalness: 0.08,
          emissive: new THREE.Color(0x8E94A3),
          emissiveIntensity: 0.05,
        });

        const blockMesh = new THREE.Mesh(bGeo, bMat);
        blockMesh.position.set(bx, by, bz);

        // Orient block tangentially & tilted with dome curve
        blockMesh.rotation.y = -theta + Math.PI / 2;
        blockMesh.rotation.x = -tier.phi * 0.35;

        // Radial vector outward from dome center for explosive burst transition
        const radialDir = new THREE.Vector3(bx, by + 0.3, bz).normalize();
        blockMesh.userData.radialDir = radialDir;
        blockMesh.userData.origPos   = blockMesh.position.clone();
        blockMesh.userData.origRot   = blockMesh.rotation.clone();
        blockMesh.userData.tier      = tierIdx;

        this.iglooGroup.add(blockMesh);
        this.blocks.push(blockMesh);
      }
    });

    // ─── Apex Oculus / Keystone Cap Block ───
    const capGeo = new THREE.CylinderGeometry(0.35, 0.48, 0.24, 8);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xDDE2EC,
      roughness: 0.45,
      metalness: 0.12,
      emissive: new THREE.Color(0xC9CDD6),
      emissiveIntensity: 0.15,
    });
    this.capBlock = new THREE.Mesh(capGeo, capMat);
    this.capBlock.position.set(0, DOME_HEIGHT + 0.14, 0);
    this.capBlock.userData.radialDir = new THREE.Vector3(0, 1, 0);
    this.capBlock.userData.origPos   = this.capBlock.position.clone();
    this.capBlock.userData.origRot   = this.capBlock.rotation.clone();
    this.capBlock.userData.tier      = 7;
    this.iglooGroup.add(this.capBlock);
    this.blocks.push(this.capBlock);

    // ─── Arched Entrance Tunnel (Vestibule) ───
    const archRings = 4;
    const tunnelRadius = 0.72;
    const tunnelHeight = 0.85;

    for (let r = 0; r < archRings; r++) {
      const zPos = DOME_RADIUS - 0.2 + r * 0.32;
      const numArchBlocks = 7;
      for (let a = 0; a < numArchBlocks; a++) {
        const archAngle = ((a + 0.5) / numArchBlocks) * Math.PI - Math.PI / 2;
        const ax = Math.sin(archAngle) * tunnelRadius;
        const ay = Math.cos(archAngle) * tunnelHeight * 0.65 + 0.32;

        const archGeo = new THREE.BoxGeometry(0.26, 0.24, 0.30);
        const archMat = new THREE.MeshStandardMaterial({
          color: blockColors[(r + a) % blockColors.length],
          roughness: 0.54,
          metalness: 0.08,
          emissive: new THREE.Color(0x8E94A3),
          emissiveIntensity: 0.06,
        });

        const archBlock = new THREE.Mesh(archGeo, archMat);
        archBlock.position.set(ax, ay, zPos);
        archBlock.rotation.z = -archAngle;

        archBlock.userData.radialDir = new THREE.Vector3(ax, ay, zPos - DOME_RADIUS).normalize();
        archBlock.userData.origPos   = archBlock.position.clone();
        archBlock.userData.origRot   = archBlock.rotation.clone();
        archBlock.userData.tier      = 0;

        this.iglooGroup.add(archBlock);
        this.blocks.push(archBlock);
      }
    }

    // ─── Glowing Halo Ring (Apex Crown) ───
    const crownRingGeo = new THREE.TorusGeometry(0.68, 0.018, 16, 80);
    const crownRingMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: new THREE.Color(0xC9CDD6),
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.95,
    });
    this.crownRing = new THREE.Mesh(crownRingGeo, crownRingMat);
    this.crownRing.position.set(0, DOME_HEIGHT + 0.32, 0);
    this.crownRing.rotation.x = Math.PI / 2;
    this.iglooGroup.add(this.crownRing);

    // Inner subtle glow core
    const coreGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.85,
    });
    this.crownCore = new THREE.Mesh(coreGeo, coreMat);
    this.crownCore.position.set(0, DOME_HEIGHT + 0.32, 0);
    this.iglooGroup.add(this.crownCore);

    // ─── Interior Warm-Cool Glow Light ───
    this.interiorLight = new THREE.PointLight(0xD8EEFC, 3.2, 10);
    this.interiorLight.position.set(0, 0.6, 0.4);
    this.iglooGroup.add(this.interiorLight);

    // Position entire igloo in scene coordinates
    this.iglooGroup.position.set(0, 0, -8);
    this.group.add(this.iglooGroup);
  }

  /* ══════════════════════════════════════════
     BEAR DUAL-TRANSFORMS SETUP
  ══════════════════════════════════════════ */
  _initBearTransforms() {
    const bearTransforms = generateBearTransforms(this.blocks.length);

    this.blocks.forEach((b, i) => {
      // 1. Store igloo transforms
      b.userData.iglooPos   = b.position.clone();
      b.userData.iglooRot   = b.rotation.clone();
      b.userData.iglooScale = b.scale.clone();

      // 2. Store bear transforms
      const bt = bearTransforms[i] || bearTransforms[0];
      b.userData.bearPos   = bt.position.clone();
      b.userData.bearRot   = bt.rotation.clone();
      b.userData.bearScale = bt.scale.clone();
      b.userData.part      = bt.part;
      b.userData.isSlab    = bt.isSlab;

      // 3. Staggered construction timing:
      // High igloo tiers lift off first, base blocks lift off later.
      const tier = b.userData.tier ?? 2;
      const tierNorm = 1.0 - (tier / 7.0); // 0 (cap) to 1 (ground)
      const seedJitter = ((i * 37) % 100) / 100;

      // Upper blocks start earlier (0.02 to 0.18), lower blocks later (0.16 to 0.38)
      const start = 0.02 + tierNorm * 0.22 + seedJitter * 0.12;

      // Landing order:
      // Body & feet land first (~0.55 to 0.72)
      // Head & ears land next (~0.68 to 0.82)
      // Arms & slab land last (~0.80 to 0.95)
      let end = 0.68;
      if (bt.part === 'foot' || bt.part === 'body') {
        end = 0.55 + seedJitter * 0.16;
      } else if (bt.part === 'head' || bt.part === 'ear') {
        end = 0.68 + seedJitter * 0.14;
      } else if (bt.part === 'snout' || bt.part === 'nose') {
        end = 0.74 + seedJitter * 0.12;
      } else if (bt.part === 'arm') {
        end = 0.80 + seedJitter * 0.12;
      } else if (bt.isSlab) {
        end = 0.84 + seedJitter * 0.11;
      }

      const duration = Math.max(0.35, end - start);
      b.userData.flightStart    = start;
      b.userData.flightDuration = duration;

      // Flight parabolic arc height & lateral dispersal
      b.userData.liftY = 1.4 + (((i * 19) % 50) / 50) * 1.6;
      b.userData.lateralX = (b.userData.iglooPos.x * 0.35) + ((((i * 43) % 40) / 40 - 0.5) * 1.8);
      b.userData.lateralZ = (b.userData.iglooPos.z * 0.35) + ((((i * 29) % 40) / 40 - 0.5) * 1.8);

      // Tumbling rotation during mid-flight
      b.userData.tumbleX = ((((i * 31) % 50) / 50 - 0.5) * 3.6);
      b.userData.tumbleY = ((((i * 23) % 50) / 50 - 0.5) * 4.2);
      b.userData.tumbleZ = ((((i * 17) % 50) / 50 - 0.5) * 3.6);
    });
  }

  /**
   * Returns world coordinates of all 125 igloo bricks for particle streaming origins.
   * @returns {THREE.Vector3[]}
   */
  getBrickPositions() {
    const list = [];
    const iglooZ = this.iglooGroup ? this.iglooGroup.position.z : -8.0;
    for (let i = 0; i < this.blocks.length; i++) {
      const b = this.blocks[i];
      if (b.userData && b.userData.iglooPos) {
        list.push(new THREE.Vector3(
          b.userData.iglooPos.x,
          b.userData.iglooPos.y,
          b.userData.iglooPos.z + iglooZ
        ));
      }
    }
    return list;
  }

  /**
   * Continuous scrubbable transform driver.
   * When USE_PARTICLE_STAGE is active: dissolves the 125 bricks into snow particles that stream to the Stage.
   * When USE_PARTICLE_STAGE is false: interpolates bricks between igloo and bear states (legacy fallback).
   *
   * @param {number} p Progress from 0.0 (Igloo) to 1.0 (Contact Stage).
   */
  setTransformProgress(p) {
    this._transformProgress = Math.max(0, Math.min(1, p));
    const prg = this._transformProgress;

    const len = this.blocks.length;

    // Check prefers-reduced-motion
    const prefersReduced = typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (USE_PARTICLE_STAGE) {
      // ─── PARTICLE STAGE DISSOLVE MODE ───
      // Bricks agitate subtly, disperse radially into powder snow, and sublimate scale to 0
      for (let i = 0; i < len; i++) {
        const b = this.blocks[i];
        const ud = b.userData;
        if (!ud.iglooPos) continue;

        // Higher tiers dissolve first, base plinth last
        const tier = typeof ud.tier === 'number' ? ud.tier : 3;
        const tierRatio = tier / 7.0; // 0 (bottom) to 1 (top)
        const s_i = ((i * 17.31) % 1.0);

        // Staggered dissolve window across scroll progress
        const dStart = prefersReduced ? 0.20 : (0.20 + (1.0 - tierRatio) * 0.18 + s_i * 0.08); // 0.20 to 0.46
        const dEnd   = prefersReduced ? 0.40 : (dStart + 0.18); // 0.38 to 0.64

        if (prg <= dStart) {
          if (prg > 0.08 && !prefersReduced) {
            // Subtle frosty vibration / ice bond agitation before sublimation
            const vibMag = (prg - 0.08) * 0.04;
            const vib = Math.sin(prg * 45.0 + i * 2.3) * vibMag;
            const rx = ud.radialDir ? ud.radialDir.x : 0;
            const ry = ud.radialDir ? ud.radialDir.y : 1;
            const rz = ud.radialDir ? ud.radialDir.z : 0;
            b.position.set(ud.iglooPos.x + rx * vib, ud.iglooPos.y + ry * vib, ud.iglooPos.z + rz * vib);
          } else {
            b.position.copy(ud.iglooPos);
          }
          b.rotation.copy(ud.iglooRot);
          b.scale.copy(ud.iglooScale);
        } else if (prg < dEnd) {
          const u = (prg - dStart) / (dEnd - dStart);
          const e = u * u * (3 - 2 * u); // smoothstep

          if (prefersReduced) {
            const s = Math.max(0, 1.0 - e);
            b.scale.set(ud.iglooScale.x * s, ud.iglooScale.y * s, ud.iglooScale.z * s);
          } else {
            // Disperse outward radially and drift back along the flight corridor
            const rx = ud.radialDir ? ud.radialDir.x : 0;
            const ry = ud.radialDir ? ud.radialDir.y : 1;
            const rz = ud.radialDir ? ud.radialDir.z : 0;
            b.position.x = ud.iglooPos.x + rx * (e * 0.45) + (s_i - 0.5) * 0.25 * e;
            b.position.y = ud.iglooPos.y + ry * (e * 0.35) + e * 0.25;
            b.position.z = ud.iglooPos.z + rz * (e * 0.45) - e * 0.85;

            // Gentle tumbling as ice block disintegrates into snowflakes
            b.rotation.x = ud.iglooRot.x + e * 0.9 * (s_i - 0.5);
            b.rotation.y = ud.iglooRot.y + e * 1.4 * (s_i - 0.5);
            b.rotation.z = ud.iglooRot.z + e * 0.9 * (s_i - 0.5);

            // Sublimate scale to 0
            const s = Math.max(0, 1.0 - e);
            b.scale.set(ud.iglooScale.x * s, ud.iglooScale.y * s, ud.iglooScale.z * s);
          }
        } else {
          // Fully dissolved into snow
          b.scale.set(0, 0, 0);
        }
      }

      // Hide whole igloo group when past igloo horizon (camera at Z <= -8)
      this.iglooGroup.visible = prg < 0.72;
    } else {
      // ─── LEGACY BEAR DUAL-TRANSFORM MODE ───
      if (prefersReduced) {
        for (let i = 0; i < len; i++) {
          const b = this.blocks[i];
          const ud = b.userData;
          if (!ud.iglooPos || !ud.bearPos) continue;

          b.position.lerpVectors(ud.iglooPos, ud.bearPos, prg);
          b.rotation.x = THREE.MathUtils.lerp(ud.iglooRot.x, ud.bearRot.x, prg);
          b.rotation.y = THREE.MathUtils.lerp(ud.iglooRot.y, ud.bearRot.y, prg);
          b.rotation.z = THREE.MathUtils.lerp(ud.iglooRot.z, ud.bearRot.z, prg);
          b.scale.lerpVectors(ud.iglooScale, ud.bearScale, prg);
        }
      } else {
        for (let i = 0; i < len; i++) {
          const b = this.blocks[i];
          const ud = b.userData;
          if (!ud.iglooPos || !ud.bearPos) continue;

          const u = Math.max(0, Math.min(1, (prg - ud.flightStart) / ud.flightDuration));
          const e = u * u * u * (u * (u * 6 - 15) + 10);
          const arc = Math.sin(Math.PI * u);

          b.position.x = ud.iglooPos.x + (ud.bearPos.x - ud.iglooPos.x) * e + arc * ud.lateralX;
          b.position.y = ud.iglooPos.y + (ud.bearPos.y - ud.iglooPos.y) * e + arc * ud.liftY;
          b.position.z = ud.iglooPos.z + (ud.bearPos.z - ud.iglooPos.z) * e + arc * ud.lateralZ;

          b.rotation.x = ud.iglooRot.x + (ud.bearRot.x - ud.iglooRot.x) * e + arc * ud.tumbleX;
          b.rotation.y = ud.iglooRot.y + (ud.bearRot.y - ud.iglooRot.y) * e + arc * ud.tumbleY;
          b.rotation.z = ud.iglooRot.z + (ud.bearRot.z - ud.iglooRot.z) * e + arc * ud.tumbleZ;

          b.scale.x = ud.iglooScale.x + (ud.bearScale.x - ud.iglooScale.x) * e;
          b.scale.y = ud.iglooScale.y + (ud.bearScale.y - ud.iglooScale.y) * e;
          b.scale.z = ud.iglooScale.z + (ud.bearScale.z - ud.iglooScale.z) * e;
        }
      }
    }

    // 2. Apex halo ring & core fade out during initial lift-off
    const haloFade = Math.max(0, 1 - prg * 3.2);
    if (this.crownRing) {
      this.crownRing.material.opacity = haloFade * 0.95;
      const s = 1 + prg * 1.5;
      this.crownRing.scale.set(s, s, s);
    }
    if (this.crownCore) {
      this.crownCore.material.opacity = haloFade * 0.85;
    }
    if (this.interiorLight) {
      this.interiorLight.intensity = Math.max(0, 3.2 * (1 - prg * 2.5));
    }

    // 3. Hotspot markers only visible in igloo state
    const isIglooOnly = prg < 0.05;
    const hasProjects = Boolean(CONTENT.projects && CONTENT.projects.length > 0);
    this._markers.forEach(m => {
      if (!m.el || (m.id === 'marker-1' && !hasProjects)) return;
      if (isIglooOnly) {
        m.el.classList.add('visible');
      } else {
        m.el.classList.remove('visible');
      }
    });
  }

  /**
   * Projects the 3D slab front face onto 2D screen coordinates.
   * Returns exact pixel center { x, y } and projected width.
   */
  getSlabScreenBounds(camera) {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Center of slab front surface in iglooGroup coordinates
    const localCenter = new THREE.Vector3(0, 1.28, 1.34);
    const worldCenter = localCenter.clone();
    if (this.iglooGroup) this.iglooGroup.localToWorld(worldCenter);

    const ndcCenter = worldCenter.clone().project(camera);
    const screenX = (ndcCenter.x * 0.5 + 0.5) * w;
    const screenY = (ndcCenter.y * -0.5 + 0.5) * h;

    // Projected width of slab
    const localLeft  = new THREE.Vector3(-1.08, 1.28, 1.34);
    const localRight = new THREE.Vector3( 1.08, 1.28, 1.34);
    if (this.iglooGroup) {
      this.iglooGroup.localToWorld(localLeft);
      this.iglooGroup.localToWorld(localRight);
    }

    const ndcLeft  = localLeft.project(camera);
    const ndcRight = localRight.project(camera);
    const pixelWidth = Math.abs((ndcRight.x - ndcLeft.x) * 0.5 * w);

    return {
      x: screenX,
      y: screenY,
      width: pixelWidth,
      inFront: ndcCenter.z < 1,
    };
  }

  /**
   * Returns current 3D world position of the slab center.
   */
  getSlabWorldPosition() {
    const metrics = getSlabMetrics();
    const wp = metrics.center.clone();
    if (this.iglooGroup) {
      this.iglooGroup.localToWorld(wp);
    }
    return wp;
  }

  /* ══════════════════════════════════════════
     FLOATING ICE CRYSTAL SHARDS
  ══════════════════════════════════════════ */
  _buildFloatingShards() {
    this._shards = [];
    const shardCount = 12;

    for (let i = 0; i < shardCount; i++) {
      const angle = (i / shardCount) * Math.PI * 2 + Math.random() * 0.4;
      const radius = 3.2 + Math.random() * 2.5;
      const x = Math.cos(angle) * radius;
      const z = -8 + Math.sin(angle) * radius;
      const y = 0.5 + Math.random() * 2.8;

      const scale = 0.08 + Math.random() * 0.12;
      const geo = new THREE.OctahedronGeometry(scale, 0);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xC9CDD6,
        roughness: 0.25,
        metalness: 0.65,
        emissive: new THREE.Color(0x8E94A3),
        emissiveIntensity: 0.15,
        transparent: true,
        opacity: 0.85,
      });

      const shard = new THREE.Mesh(geo, mat);
      shard.position.set(x, y, z);
      shard.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

      shard.userData = {
        baseY: y,
        speedY: 0.8 + Math.random() * 0.8,
        rotSpeed: {
          x: (Math.random() - 0.5) * 0.8,
          y: (Math.random() - 0.5) * 1.0,
          z: (Math.random() - 0.5) * 0.6,
        },
        phase: Math.random() * Math.PI * 2,
      };

      this.group.add(shard);
      this._shards.push(shard);
    }
  }

  /* ══════════════════════════════════════════
     FALLING SNOW PARTICLES (Soft fluffy flakes)
  ══════════════════════════════════════════ */
  _buildSnow() {
    const snowTexture = this._createSnowflakeTexture();
    const COUNT = window.innerWidth < 768 ? 2200 : 4500;
    const geo = new THREE.BufferGeometry();

    const positions = new Float32Array(COUNT * 3);
    const velocities = new Float32Array(COUNT * 3);
    const sways = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = Math.random() * 28 - 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50 - 5;

      velocities[i * 3 + 0] = (Math.random() - 0.5) * 0.006;
      velocities[i * 3 + 1] = -(Math.random() * 0.022 + 0.012);
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.006;

      sways[i * 3 + 0] = Math.random() * 1.5 + 0.8;
      sways[i * 3 + 1] = Math.random() * 0.008 + 0.003;
      sways[i * 3 + 2] = Math.random() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      map: snowTexture,
      color: 0xFFFFFF,
      size: 0.16,
      transparent: true,
      opacity: 0.78,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    this.snowMesh = new THREE.Points(geo, mat);
    this._snowPositions = positions;
    this._snowVelocities = velocities;
    this._snowSway = sways;
    this.group.add(this.snowMesh);
  }

  _createSnowflakeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.3, 'rgba(235, 240, 248, 0.85)');
    grad.addColorStop(0.7, 'rgba(201, 205, 214, 0.35)');
    grad.addColorStop(1, 'rgba(201, 205, 214, 0.0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    return new THREE.CanvasTexture(canvas);
  }

  /* ══════════════════════════════════════════
     ATMOSPHERE / MIST PLANES
  ══════════════════════════════════════════ */
  _buildMistPlanes() {
    const mistGeo = new THREE.PlaneGeometry(60, 6);
    const mistMat = new THREE.MeshBasicMaterial({
      color: 0xC9CDD6,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < 4; i++) {
      const plane = new THREE.Mesh(mistGeo, mistMat);
      plane.position.set(
        (Math.random() - 0.5) * 16,
        0.4 + i * 0.4,
        -12 - i * 4
      );
      plane.rotation.y = (Math.random() - 0.5) * 0.4;
      this.group.add(plane);
    }
  }

  /* ══════════════════════════════════════════
     LIGHTING (Polar daylight overcast)
  ══════════════════════════════════════════ */
  _buildLights() {
    const ambient = new THREE.AmbientLight(0x9EA8B6, 1.15);
    this.group.add(ambient);

    const sun = new THREE.DirectionalLight(0xF6F9FC, 1.85);
    sun.position.set(7, 14, 6);
    this.group.add(sun);

    const rim = new THREE.DirectionalLight(0xC9CDD6, 0.85);
    rim.position.set(-6, 5, -15);
    this.group.add(rim);

    const bounce = new THREE.DirectionalLight(0x8E94A3, 0.35);
    bounce.position.set(0, -5, 0);
    this.group.add(bounce);
  }

  /* ══════════════════════════════════════════
     HUD MARKER POSITIONS
  ══════════════════════════════════════════ */
  _setupMarkerPositions() {
    const hasProjects = Boolean(CONTENT.projects && CONTENT.projects.length > 0);
    const marker1 = document.getElementById('marker-1');
    if (marker1) marker1.hidden = !hasProjects;

    this._markers = [
      { id: 'marker-0', pos: new THREE.Vector3(-3.2, 1.1, -7.0), el: document.getElementById('marker-0') },
      { id: 'marker-1', pos: new THREE.Vector3(3.2,  1.7, -7.5), el: marker1 },
      { id: 'marker-2', pos: new THREE.Vector3(0,    3.6, -8.0), el: document.getElementById('marker-2') },
    ];
  }

  /* ══════════════════════════════════════════
     SHOW / HIDE
  ══════════════════════════════════════════ */
  show() {
    this._isTransitioning = false;
    this.group.visible = true;
    this.scene.fog = new THREE.FogExp2(0xB8BEC9, 0.038);
    this.scene.background = new THREE.Color(0xB8BEC9);

    gsap.to(this.camera.position, { x: 0, y: 1.8, z: 0, duration: 0.9, ease: 'power3.out' });
    gsap.to(this.camera.rotation, { x: 0, y: 0, z: 0, duration: 0.9, ease: 'power3.out' });

    this.setTransformProgress(0.0);
  }

  killTimelines() {
    if (this._transitionTl) {
      this._transitionTl.kill();
      this._transitionTl = null;
    }
    this._isTransitioning = false;
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.camera.rotation);
  }

  hide() {
    this.killTimelines();
    this.group.visible = false;
    this._markers.forEach(m => m.el?.classList.remove('visible'));
  }

  /* ══════════════════════════════════════════
     TRANSITION OUT (Fly-in burst + Glitch)
  ══════════════════════════════════════════ */
  triggerTransition(onComplete) {
    this.killTimelines();
    this._isTransitioning = true;
    const tl = gsap.timeline({ onComplete });
    this._transitionTl = tl;

    this.blocks.forEach((b) => {
      const dir = b.userData.radialDir || new THREE.Vector3(0, 1, 0);
      const burstDist = 6.0 + Math.random() * 4.5;

      tl.to(b.position, {
        x: b.userData.origPos.x + dir.x * burstDist + (Math.random() - 0.5) * 2,
        y: b.userData.origPos.y + dir.y * burstDist + Math.random() * 2,
        z: b.userData.origPos.z + dir.z * burstDist + (Math.random() - 0.5) * 2,
        duration: 0.95,
        ease: 'power3.out',
        delay: Math.random() * 0.12,
      }, 0.05);

      tl.to(b.rotation, {
        x: b.userData.origRot.x + (Math.random() - 0.5) * 8,
        y: b.userData.origRot.y + (Math.random() - 0.5) * 8,
        z: b.userData.origRot.z + (Math.random() - 0.5) * 8,
        duration: 0.95,
        ease: 'power2.out',
      }, 0.05);

      tl.to(b.scale, {
        x: 0, y: 0, z: 0,
        duration: 0.45,
        ease: 'power2.in',
      }, 0.65 + Math.random() * 0.15);
    });

    if (this.crownRing) {
      tl.to(this.crownRing.scale, { x: 5.5, y: 5.5, z: 5.5, duration: 1.1, ease: 'power4.out' }, 0.1);
      tl.to(this.crownRing.material, { opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.7);
    }
    if (this.crownCore) {
      tl.to(this.crownCore.scale, { x: 4, y: 4, z: 4, duration: 0.8, ease: 'power3.out' }, 0.1);
      tl.to(this.crownCore.material, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.6);
    }

    if (this.interiorLight) {
      tl.to(this.interiorLight, { intensity: 20, duration: 0.4, ease: 'power3.out' }, 0.1);
      tl.to(this.interiorLight, { intensity: 0,  duration: 0.5, ease: 'power2.in'  }, 0.6);
    }

    tl.to(this.camera.position, {
      x: 0,
      y: 1.5,
      z: -6.5,
      duration: 1.35,
      ease: 'power3.inOut',
    }, 0);

    tl.to(this.group, {
      duration: 0.01,
      onComplete: () => { this.group.visible = false; },
    }, 1.4);
  }

  /* ══════════════════════════════════════════
     UPDATE (called every frame)
  ══════════════════════════════════════════ */
  update(delta, elapsed) {
    if (!this.group.visible) return;

    // 1. Animate falling snow with wind sway
    const p = this._snowPositions;
    const v = this._snowVelocities;
    const s = this._snowSway;
    const N = p.length / 3;

    for (let i = 0; i < N; i++) {
      const freq = s[i * 3 + 0];
      const amp  = s[i * 3 + 1];
      const ph   = s[i * 3 + 2];

      p[i * 3 + 0] += v[i * 3 + 0] + Math.sin(elapsed * freq + ph) * amp;
      p[i * 3 + 1] += v[i * 3 + 1];
      p[i * 3 + 2] += v[i * 3 + 2] + Math.cos(elapsed * freq * 0.8 + ph) * amp;

      if (p[i * 3 + 1] < -1.5) {
        p[i * 3 + 1] = 26;
        p[i * 3 + 0] = (Math.random() - 0.5) * 60;
        p[i * 3 + 2] = (Math.random() - 0.5) * 50 - 5;
      }
    }
    this.snowMesh.geometry.attributes.position.needsUpdate = true;

    // 2. Halo ring slow spin and pulse (when in igloo state)
    if (this._transformProgress < 0.25) {
      if (this.crownRing) {
        this.crownRing.rotation.z = elapsed * 0.35;
        const pulse = 1 + 0.05 * Math.sin(elapsed * 2.0);
        this.crownRing.scale.set(pulse, pulse, pulse);
      }
      if (this.crownCore) {
        const cp = 1 + 0.12 * Math.sin(elapsed * 2.5);
        this.crownCore.scale.set(cp, cp, cp);
      }
    }

    // 3. Floating crystal shards bob & rotate
    for (let i = 0; i < this._shards.length; i++) {
      const shard = this._shards[i];
      const ud = shard.userData;
      shard.position.y = ud.baseY + Math.sin(elapsed * ud.speedY + ud.phase) * 0.18;
      shard.rotation.x += ud.rotSpeed.x * delta;
      shard.rotation.y += ud.rotSpeed.y * delta;
      shard.rotation.z += ud.rotSpeed.z * delta;
    }

    // 4. Update HUD marker positions in screen space
    if (this._transformProgress < 0.05) {
      this._updateMarkers();
    }
  }

  _updateMarkers() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!this._projVec) this._projVec = new THREE.Vector3();
    const vec = this._projVec;
    const hasProjects = Boolean(CONTENT.projects && CONTENT.projects.length > 0);
    const isMobile = w < 768;

    this._markers.forEach(m => {
      if (!m.el || (m.id === 'marker-1' && !hasProjects)) return;
      vec.copy(m.pos);
      if (isMobile && m.id === 'marker-0') {
        vec.x = -2.2;
      }
      vec.project(this.camera);

      if (vec.z < 1) {
        const x = (vec.x * 0.5 + 0.5) * w;
        const y = (vec.y * -0.5 + 0.5) * h;
        const clampedX = Math.max(50, Math.min(w - 50, x));
        m.el.style.left = `${clampedX}px`;
        m.el.style.top  = `${y}px`;
      }
    });
  }

  dispose() {
    this.group.clear();
    this.scene.remove(this.group);
  }
}
