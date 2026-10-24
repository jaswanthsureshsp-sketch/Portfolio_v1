/**
 * bearLayout.js — Procedural, deterministic layout generator for the snow bear.
 * 
 * Maps all 125 igloo bricks into a recognizable, friendly sitting polar bear
 * holding a rectangular message slab in front of its chest/belly.
 *
 * Uses a seeded pseudo-random number generator (Mulberry32) for deterministic
 * reconstruction across all devices, reloads, and screen sizes.
 */

import * as THREE from 'three';

/**
 * Seeded PRNG (Mulberry32).
 * Returns a function yielding numbers in [0, 1).
 */
export function createSeededRandom(seed = 42) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns metrics describing the front slab where the HTML contact overlay anchors.
 */
export function getSlabMetrics() {
  const tiltX = -0.22; // ~12.6 degrees tilt back toward camera
  return {
    center: new THREE.Vector3(0, 1.28, 1.18),
    width: 2.16,
    height: 1.08,
    tiltX,
    normal: new THREE.Vector3(0, Math.sin(-tiltX), Math.cos(-tiltX)).normalize(),
  };
}

/**
 * Generates an array of target transforms for all igloo bricks.
 *
 * @param {number} totalCount Total number of bricks in the igloo (default 125).
 * @param {number} seed PRNG seed for deterministic jitter.
 * @returns {Array<{position: THREE.Vector3, rotation: THREE.Euler, scale: THREE.Vector3, part: string, isSlab: boolean}>}
 */
export function generateBearTransforms(totalCount = 125, seed = 2026) {
  const rand = createSeededRandom(seed);
  const transforms = [];

  /* ─────────────────────────────────────────────────────────────
     1. THE MESSAGE SLAB (18 bricks: 6 columns x 3 rows)
     Held in paws at chest height, tilted gently back toward camera
  ───────────────────────────────────────────────────────────── */
  const slabTilt = -0.22;
  const slabCols = 6;
  const slabRows = 3;
  const slabSpacingX = 0.36;
  const slabSpacingY = 0.35;
  const slabCenterY = 1.28;
  const slabCenterZ = 1.18;

  for (let r = 0; r < slabRows; r++) {
    for (let c = 0; c < slabCols; c++) {
      const u = (c - (slabCols - 1) * 0.5) * slabSpacingX;
      const v = (r - (slabRows - 1) * 0.5) * slabSpacingY;

      // Slab rotated by slabTilt around X
      const py = slabCenterY + v * Math.cos(slabTilt);
      const pz = slabCenterZ - v * Math.sin(slabTilt);

      transforms.push({
        position: new THREE.Vector3(u, py, pz),
        rotation: new THREE.Euler(slabTilt, 0, 0),
        scale: new THREE.Vector3(1.0, 1.0, 0.95),
        part: 'slab',
        isSlab: true,
        slabRow: r,
        slabCol: c,
      });
    }
  }

  /* ─────────────────────────────────────────────────────────────
     2. SNOUT / MUZZLE & NOSE (7 bricks)
     Protruding boxy muzzle with distinct black/dark nose tip
  ───────────────────────────────────────────────────────────── */
  const snoutPositions = [
    // Nose apex tip (prominent on top)
    { x: 0.0,   y: 2.14, z: 1.00, rx: -0.16, ry: 0,    rz: 0,    sx: 1.05, sy: 0.92, sz: 1.05, isNose: true },
    // Upper muzzle
    { x: -0.17, y: 2.06, z: 0.86, rx: -0.10, ry: -0.15, rz: 0.05,  sx: 0.95, sy: 0.95, sz: 0.95 },
    { x:  0.17, y: 2.06, z: 0.86, rx: -0.10, ry:  0.15, rz: -0.05, sx: 0.95, sy: 0.95, sz: 0.95 },
    // Mid snout cheeks
    { x: -0.24, y: 1.94, z: 0.80, rx: -0.05, ry: -0.25, rz: 0.05,  sx: 0.98, sy: 0.92, sz: 0.95 },
    { x:  0.0,  y: 1.96, z: 0.88, rx: -0.08, ry:  0.0,  rz: 0.0,   sx: 1.02, sy: 0.95, sz: 1.00 },
    { x:  0.24, y: 1.94, z: 0.80, rx: -0.05, ry:  0.25, rz: -0.05, sx: 0.98, sy: 0.92, sz: 0.95 },
    // Chin / lower muzzle
    { x:  0.0,  y: 1.80, z: 0.76, rx:  0.15, ry:  0.0,  rz: 0.0,   sx: 0.92, sy: 0.85, sz: 0.95 },
  ];

  snoutPositions.forEach(s => {
    transforms.push({
      position: new THREE.Vector3(s.x, s.y, s.z),
      rotation: new THREE.Euler(s.rx, s.ry, s.rz),
      scale: new THREE.Vector3(s.sx, s.sy, s.sz),
      part: s.isNose ? 'nose' : 'snout',
      isSlab: false,
    });
  });

  /* ─────────────────────────────────────────────────────────────
     3. EARS (6 bricks: 3 left, 3 right)
     Rounded arches sitting atop the head
  ───────────────────────────────────────────────────────────── */
  const earPositions = [
    // Left ear (viewer right: x < 0)
    { x: -0.60, y: 2.76, z: 0.22, rx: -0.2, ry: -0.4, rz: -0.35, sx: 0.85, sy: 0.85, sz: 0.85 },
    { x: -0.70, y: 2.92, z: 0.18, rx: -0.1, ry: -0.3, rz: -0.50, sx: 0.82, sy: 0.82, sz: 0.82 },
    { x: -0.52, y: 2.95, z: 0.16, rx:  0.0, ry: -0.2, rz: -0.20, sx: 0.82, sy: 0.82, sz: 0.82 },
    // Right ear (viewer left: x > 0)
    { x:  0.60, y: 2.76, z: 0.22, rx: -0.2, ry:  0.4, rz:  0.35, sx: 0.85, sy: 0.85, sz: 0.85 },
    { x:  0.70, y: 2.92, z: 0.18, rx: -0.1, ry:  0.3, rz:  0.50, sx: 0.82, sy: 0.82, sz: 0.82 },
    { x:  0.52, y: 2.95, z: 0.16, rx:  0.0, ry:  0.2, rz:  0.20, sx: 0.82, sy: 0.82, sz: 0.82 },
  ];

  earPositions.forEach(e => {
    transforms.push({
      position: new THREE.Vector3(e.x, e.y, e.z),
      rotation: new THREE.Euler(e.rx, e.ry, e.rz),
      scale: new THREE.Vector3(e.sx, e.sy, e.sz),
      part: 'ear',
      isSlab: false,
    });
  });

  /* ─────────────────────────────────────────────────────────────
     4. BASE FEET & TAIL (9 bricks)
     Chunky resting paws on the ground mound and small rear tail
  ───────────────────────────────────────────────────────────── */
  const feetPositions = [
    // Left foot (resting on platform)
    { x: -0.86, y: 0.14, z: 0.65, rx: 0.05, ry: -0.2, rz: 0.05 },
    { x: -1.06, y: 0.14, z: 0.72, rx: 0.05, ry: -0.3, rz: 0.08 },
    { x: -0.88, y: 0.16, z: 0.94, rx: 0.10, ry: -0.1, rz: 0.02 },
    { x: -1.10, y: 0.16, z: 0.98, rx: 0.10, ry: -0.2, rz: 0.05 },
    // Right foot (resting on platform)
    { x:  0.86, y: 0.14, z: 0.65, rx: 0.05, ry:  0.2, rz: -0.05 },
    { x:  1.06, y: 0.14, z: 0.72, rx: 0.05, ry:  0.3, rz: -0.08 },
    { x:  0.88, y: 0.16, z: 0.94, rx: 0.10, ry:  0.1, rz: -0.02 },
    { x:  1.10, y: 0.16, z: 0.98, rx: 0.10, ry:  0.2, rz: -0.05 },
    // Rear tail
    { x:  0.00, y: 0.28, z: -1.08, rx: -0.3, ry: 0, rz: 0 },
  ];

  feetPositions.forEach(f => {
    transforms.push({
      position: new THREE.Vector3(f.x, f.y, f.z),
      rotation: new THREE.Euler(f.rx, f.ry, f.rz),
      scale: new THREE.Vector3(1.0, 0.95, 1.0),
      part: 'foot',
      isSlab: false,
    });
  });

  /* ─────────────────────────────────────────────────────────────
     5. ARMS & PAWS (16 bricks: 8 left, 8 right)
     Shoulders swooping down, elbows bending forward, paws clasping slab
  ───────────────────────────────────────────────────────────── */
  const armPositions = [
    // Left arm / paw (viewer right, x < 0)
    { x: -1.18, y: 1.76, z: 0.10, rx: -0.10, ry: -0.35, rz:  0.25 }, // shoulder
    { x: -1.26, y: 1.62, z: 0.32, rx: -0.12, ry: -0.40, rz:  0.28 },
    { x: -1.34, y: 1.45, z: 0.54, rx: -0.15, ry: -0.45, rz:  0.30 }, // elbow
    { x: -1.30, y: 1.30, z: 0.76, rx: -0.18, ry: -0.50, rz:  0.20 },
    { x: -1.24, y: 1.20, z: 0.95, rx: -0.20, ry: -0.30, rz:  0.15 }, // forearm
    { x: -1.18, y: 1.18, z: 1.08, rx: -0.22, ry: -0.15, rz:  0.10 }, // wrist
    { x: -1.15, y: 1.28, z: 1.22, rx: -0.22, ry:  0.15, rz: -0.12 }, // paw clasping slab edge
    { x: -1.12, y: 1.14, z: 1.25, rx: -0.22, ry:  0.15, rz: -0.10 },

    // Right arm / paw (viewer left, x > 0)
    { x:  1.18, y: 1.76, z: 0.10, rx: -0.10, ry:  0.35, rz: -0.25 }, // shoulder
    { x:  1.26, y: 1.62, z: 0.32, rx: -0.12, ry:  0.40, rz: -0.28 },
    { x:  1.34, y: 1.45, z: 0.54, rx: -0.15, ry:  0.45, rz: -0.30 }, // elbow
    { x:  1.30, y: 1.30, z: 0.76, rx: -0.18, ry:  0.50, rz: -0.20 },
    { x:  1.24, y: 1.20, z: 0.95, rx: -0.20, ry:  0.30, rz: -0.15 }, // forearm
    { x:  1.18, y: 1.18, z: 1.08, rx: -0.22, ry:  0.15, rz: -0.10 }, // wrist
    { x:  1.15, y: 1.28, z: 1.22, rx: -0.22, ry: -0.15, rz:  0.12 }, // paw clasping slab edge
    { x:  1.12, y: 1.14, z: 1.25, rx: -0.22, ry: -0.15, rz:  0.10 },
  ];

  armPositions.forEach(a => {
    transforms.push({
      position: new THREE.Vector3(a.x, a.y, a.z),
      rotation: new THREE.Euler(a.rx, a.ry, a.rz),
      scale: new THREE.Vector3(0.98, 0.96, 0.98),
      part: 'arm',
      isSlab: false,
    });
  });

  /* ─────────────────────────────────────────────────────────────
     6. HEAD & CHEEKS (24 bricks)
     Solid round skull atop torso, providing a friendly silhouette
  ───────────────────────────────────────────────────────────── */
  const headCount = 24;
  const headCenter = new THREE.Vector3(0, 2.26, 0.16);
  const headRadiusX = 0.74;
  const headRadiusY = 0.68;
  const headRadiusZ = 0.70;

  // Fibonacci sphere sampling for uniform, solid head coverage
  const phiStep = Math.PI * (3 - Math.sqrt(5)); // Golden angle
  for (let i = 0; i < headCount; i++) {
    const yNorm = 1 - (i / (headCount - 1)) * 2; // -1 to +1
    const rAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = phiStep * i;

    // Slight bias away from snout area to avoid internal crowding
    const rawZ = Math.sin(theta) * rAtY;
    const rawX = Math.cos(theta) * rAtY;

    // Apply radii + subtle seed jitter
    const jitterX = (rand() - 0.5) * 0.05;
    const jitterY = (rand() - 0.5) * 0.05;
    const jitterZ = (rand() - 0.5) * 0.05;

    const hx = headCenter.x + rawX * headRadiusX + jitterX;
    const hy = headCenter.y + yNorm * headRadiusY + jitterY;
    const hz = headCenter.z + rawZ * headRadiusZ + jitterZ;

    // Tangential orientation
    const normal = new THREE.Vector3(rawX, yNorm * 0.9, rawZ).normalize();
    const rotY = Math.atan2(normal.x, normal.z);
    const rotX = -Math.asin(Math.max(-1, Math.min(1, normal.y)));

    transforms.push({
      position: new THREE.Vector3(hx, hy, hz),
      rotation: new THREE.Euler(rotX * 0.5, rotY, 0),
      scale: new THREE.Vector3(0.92, 0.92, 0.92),
      part: 'head',
      isSlab: false,
    });
  }

  /* ─────────────────────────────────────────────────────────────
     7. SITTING BODY / TORSO / BELLY (All remaining bricks)
     Typically 45 bricks for 125 total.
     Forms a sturdy, plump pear-shaped torso resting on the ground mound.
  ───────────────────────────────────────────────────────────── */
  const allocated = transforms.length;
  const bodyCount = Math.max(0, totalCount - allocated);

  // 3 distinct tiers of the torso for a stable, chunky masonry look
  // Tier 1: Lower sitting base (wide base sitting on platform)
  // Tier 2: Mid plump belly
  // Tier 3: Upper chest & back
  const bodyTiers = [
    { y: 0.38, rx: 1.25, rz: 1.08, countRatio: 0.38 },
    { y: 0.85, rx: 1.20, rz: 1.02, countRatio: 0.36 },
    { y: 1.35, rx: 1.04, rz: 0.90, countRatio: 0.26 },
  ];

  let bodyAssigned = 0;
  bodyTiers.forEach((tier, tierIdx) => {
    const tierBlocks = tierIdx === bodyTiers.length - 1
      ? (bodyCount - bodyAssigned)
      : Math.round(bodyCount * tier.countRatio);

    const arcStep = (Math.PI * 2) / tierBlocks;
    const stagger = (tierIdx % 2) * (arcStep * 0.5);

    for (let i = 0; i < tierBlocks; i++) {
      const angle = i * arcStep + stagger;

      // Flatten front slightly where slab is held
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const frontIndent = (sinA > 0.4 && tierIdx >= 1) ? 0.88 : 1.0;

      const jX = (rand() - 0.5) * 0.05;
      const jY = (rand() - 0.5) * 0.05;
      const jZ = (rand() - 0.5) * 0.05;

      const bx = cosA * tier.rx * frontIndent + jX;
      const by = tier.y + jY;
      const bz = sinA * tier.rz * frontIndent - 0.12 + jZ; // slightly offset backward

      const rotY = -angle + Math.PI / 2;
      const rotX = (tierIdx === 0 ? 0.08 : -0.05);

      transforms.push({
        position: new THREE.Vector3(bx, by, bz),
        rotation: new THREE.Euler(rotX, rotY, 0),
        scale: new THREE.Vector3(1.0, 1.0, 1.0),
        part: 'body',
        isSlab: false,
      });

      bodyAssigned++;
    }
  });

  return transforms;
}
