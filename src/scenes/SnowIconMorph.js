/**
 * SnowIconMorph.js — Snow Particle Icon Cloud & 3D Morphing System (Modules 2, 3 & Polish).
 *
 * Implements a unified GPU-accelerated snow particle universe:
 * - Phase A (P: 0.0 -> 0.20): 40,000 particles situated at the 125 igloo bricks at Z = -8.
 * - Phase B (P: 0.20 -> 0.85): As igloo dissolves, particles burst into a 3D blizzard vortex,
 *   streaming along the camera corridor from Z = -8 to Z = -20 into the stage chamber.
 * - Phase C (P: 0.85 -> 1.0): Particles gather into the active sculptural icon badge
 *   (GitHub default) inside the glass wireframe cylinder at (0, 2.20, -20).
 * - Full scrubbability: Scrolling back (1.0 -> 0.0) reverses the blizzard back into the bricks.
 * - In-stage switching: Keys 1 (GitHub), 2 (LinkedIn), 3 (Email) or arrows trigger fluid
 *   curl-noise vortex morphing between icon shapes.
 * - Visual Polish: High edge point density (72%), bold cutout channels, cooler silver core,
 *   crisp specular crystalline highlights, and subtle dark particle rims for maximum readability.
 */

import * as THREE from 'three';
import gsap from 'gsap';

export const ICON_INDEX = {
  GITHUB:   0,
  LINKEDIN: 1,
  EMAIL:    2,
};

export class SnowIconMorph {
  /**
   * @param {THREE.Scene} sharedScene
   * @param {THREE.Vector3} chamberCenter - Stage chamber center in world space (0, 2.20, -20)
   * @param {THREE.Vector3[]} brickPositions - Array of 125 igloo brick world coordinates
   */
  constructor(sharedScene, chamberCenter = new THREE.Vector3(0, 2.20, -20), brickPositions = null) {
    this.scene = sharedScene;
    this.chamberCenter = chamberCenter.clone();
    this.brickPositions = brickPositions;

    // 40k desktop / 15k mobile for optimal 60fps
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    this.particleCount = isMobile ? 15000 : 40000;

    this.currentIndex = ICON_INDEX.GITHUB;
    this.targetIndex  = ICON_INDEX.GITHUB;
    this.isMorphing   = false;
    this.isDebugMode  = false;
    this.onIconChange = null;

    // Group situated at world origin so particles travel freely between Z = -8 and Z = -20
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 0);
    this.scene.add(this.group);
    this.group.visible = false;

    // Mouse tracking for subtle 3D tilt inside the stage
    this.mouse = { x: 0, y: 0 };
    this._tilt = new THREE.Vector2(0, 0);
    this._bindEvents();

    this._init();
  }

  /* ══════════════════════════════════════════
     INITIALIZATION
  ══════════════════════════════════════════ */
  _init() {
    // 1. Generate icon shape targets in world stage space
    this.iconTargets = this._generateAllIconTargets(this.particleCount);

    // 2. Build GPU particle geometry and custom shaders
    this._buildParticleSystem();
  }

  _bindEvents() {
    if (typeof window === 'undefined') return;
    this._onMouseMove = (e) => {
      this.mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', this._onMouseMove, { passive: true });
  }

  /* ══════════════════════════════════════════
     ICON TARGET GENERATION (Canvas Rasterizer)
  ══════════════════════════════════════════ */
  _generateAllIconTargets(count) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    return [
      this._sampleGitHubIcon(canvas, ctx, count),
      this._sampleLinkedInIcon(canvas, ctx, count),
      this._sampleEmailIcon(canvas, ctx, count),
    ];
  }

  /**
   * 1. GitHub Mark: Isolated Octocat silhouette (ears, head, tentacles) — NOT a circle.
   */
  _sampleGitHubIcon(canvas, ctx, count) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = '#FFFFFF';

    // Official GitHub mark path
    const svgPath = 'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z';
    const path = new Path2D(svgPath);

    ctx.save();
    ctx.translate(256, 256);
    // Scaled generously so the Octocat figure is prominent and unmistakable
    ctx.scale(416 / 24, 416 / 24);
    ctx.translate(-12, -12);

    // 1. Draw circular background matching path bounding disk
    ctx.beginPath();
    ctx.arc(12, 12, 10.02, 0, Math.PI * 2);
    ctx.fill();

    // 2. Subtract the outer circle portion: leaves strictly the Octocat silhouette
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fill(path, 'evenodd');

    ctx.restore();

    // 3. Cleanly erase any outer donut rim remnants so ONLY the pure Octocat silhouette remains
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(256, 256, 400, 0, Math.PI * 2);
    ctx.arc(256, 256, 154, 0, Math.PI * 2, true);
    ctx.fill();
    ctx.restore();

    ctx.globalCompositeOperation = 'source-over';

    return this._rasterizeCanvasToWorldPoints(canvas, ctx, count, 0.40);
  }

  /**
   * 2. LinkedIn Mark: Rounded square badge with bold, clearly legible "in" cutout.
   */
  _sampleLinkedInIcon(canvas, ctx, count) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = '#FFFFFF';

    // 1. Draw rounded rectangle tile
    const pad = 42;
    const size = 428;
    const radius = 64;

    ctx.beginPath();
    ctx.roundRect(pad, pad, size, size, radius);
    ctx.fill();

    // 2. Punch out the "in" letters with bold, generous negative-space channels
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000000';

    // Dot of the "i"
    ctx.beginPath();
    ctx.arc(148, 168, 30, 0, Math.PI * 2);
    ctx.fill();

    // Stem of the "i"
    ctx.beginPath();
    ctx.roundRect(122, 222, 52, 154, 10);
    ctx.fill();

    // The "n": left stem
    ctx.beginPath();
    ctx.roundRect(206, 222, 50, 154, 10);
    ctx.fill();

    // The "n": curved arch and right stem
    ctx.beginPath();
    ctx.moveTo(236, 250);
    ctx.bezierCurveTo(260, 214, 310, 208, 342, 236);
    ctx.bezierCurveTo(366, 256, 368, 286, 368, 318);
    ctx.lineTo(368, 376);
    ctx.lineTo(316, 376);
    ctx.lineTo(316, 316);
    ctx.bezierCurveTo(316, 290, 312, 264, 280, 264);
    ctx.bezierCurveTo(248, 264, 242, 292, 242, 320);
    ctx.lineTo(242, 376);
    ctx.lineTo(206, 376);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';

    return this._rasterizeCanvasToWorldPoints(canvas, ctx, count, 0.38);
  }

  /**
   * 3. Email Envelope Mark: Modern sleek envelope with bold fold channels.
   */
  _sampleEmailIcon(canvas, ctx, count) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = '#FFFFFF';

    const x = 44;
    const y = 104;
    const w = 424;
    const h = 304;
    const r = 32;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000000';

    ctx.beginPath();
    ctx.moveTo(x + 14, y + 14);
    ctx.lineTo(256, y + h * 0.58);
    ctx.lineTo(x + w - 14, y + 14);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 14, y + h - 14);
    ctx.lineTo(x + w * 0.36, y + h * 0.62);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + w - 14, y + h - 14);
    ctx.lineTo(x + w * 0.64, y + h * 0.62);
    ctx.stroke();

    ctx.globalCompositeOperation = 'source-over';

    return this._rasterizeCanvasToWorldPoints(canvas, ctx, count, 0.36);
  }

  /**
   * Scans canvas pixels, separates edges and interior, and maps points
   * to centered world coordinates with high outline point density (72%).
   */
  _rasterizeCanvasToWorldPoints(canvas, ctx, count, depth) {
    const w = canvas.width;
    const h = canvas.height;
    const imgData = ctx.getImageData(0, 0, w, h).data;

    const edgePixels = [];
    const filledPixels = [];

    for (let py = 2; py < h - 2; py++) {
      for (let px = 2; px < w - 2; px++) {
        const idx = (py * w + px) * 4;
        const a = imgData[idx + 3];
        if (a > 120) {
          const aTop = imgData[((py - 2) * w + px) * 4 + 3];
          const aBot = imgData[((py + 2) * w + px) * 4 + 3];
          const aLft = imgData[(py * w + (px - 2)) * 4 + 3];
          const aRgt = imgData[(py * w + (px + 2)) * 4 + 3];

          // Pixels bordering transparency (both outer edges and cutout inner boundaries)
          if (aTop < 80 || aBot < 80 || aLft < 80 || aRgt < 80) {
            edgePixels.push({ x: px, y: py });
          } else {
            filledPixels.push({ x: px, y: py });
          }
        }
      }
    }

    const positions = new Float32Array(count * 3);
    const totalFound = edgePixels.length + filledPixels.length;
    if (totalFound === 0) return positions;

    // High outline density: 72% edge points for razor-sharp contours, 28% interior
    const edgeCount = Math.floor(count * 0.72);
    const interiorCount = count - edgeCount;
    let outIdx = 0;

    const cx = this.chamberCenter.x;
    const cy = this.chamberCenter.y;
    const cz = this.chamberCenter.z;

    // Slightly increased icon scale (from 2.30 to 2.70) for commanding presence
    const scaleFactor = 2.70;

    const edgePool = edgePixels.length > 0 ? edgePixels : filledPixels;
    for (let i = 0; i < edgeCount; i++) {
      const p = edgePool[Math.floor(Math.random() * edgePool.length)];
      // Very tight jitter along edges for crisp definition
      const jx = p.x + (Math.random() - 0.5) * 0.32;
      const jy = p.y + (Math.random() - 0.5) * 0.32;

      const nx = (jx / w - 0.5) * scaleFactor;
      const ny = -(jy / h - 0.5) * scaleFactor;
      const nz = (Math.random() - 0.5) * (depth * 0.45);

      positions[outIdx * 3 + 0] = cx + nx;
      positions[outIdx * 3 + 1] = cy + ny;
      positions[outIdx * 3 + 2] = cz + nz;
      outIdx++;
    }

    const interiorPool = filledPixels.length > 0 ? filledPixels : edgePixels;
    for (let i = 0; i < interiorCount; i++) {
      const p = interiorPool[Math.floor(Math.random() * interiorPool.length)];
      const jx = p.x + (Math.random() - 0.5) * 0.75;
      const jy = p.y + (Math.random() - 0.5) * 0.75;

      const nx = (jx / w - 0.5) * scaleFactor;
      const ny = -(jy / h - 0.5) * scaleFactor;
      const nz = (Math.random() - 0.5) * depth;

      positions[outIdx * 3 + 0] = cx + nx;
      positions[outIdx * 3 + 1] = cy + ny;
      positions[outIdx * 3 + 2] = cz + nz;
      outIdx++;
    }

    return positions;
  }

  /* ══════════════════════════════════════════
     GPU PARTICLE SYSTEM & SHADERS
  ══════════════════════════════════════════ */
  _buildParticleSystem() {
    const N = this.particleCount;
    const geometry = new THREE.BufferGeometry();

    // ─── 1. Igloo Brick Origins (Z = -8) ───
    const iglooPositions = new Float32Array(N * 3);
    const hasBricks = Array.isArray(this.brickPositions) && this.brickPositions.length > 0;

    for (let i = 0; i < N; i++) {
      if (hasBricks) {
        const b = this.brickPositions[i % this.brickPositions.length];
        iglooPositions[i * 3 + 0] = b.x + (Math.random() - 0.5) * 0.35;
        iglooPositions[i * 3 + 1] = b.y + (Math.random() - 0.5) * 0.28;
        iglooPositions[i * 3 + 2] = b.z + (Math.random() - 0.5) * 0.35;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi   = Math.random() * (Math.PI * 0.48);
        const r     = 2.45 + (Math.random() - 0.5) * 0.3;
        iglooPositions[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * r;
        iglooPositions[i * 3 + 1] = Math.cos(phi) * r;
        iglooPositions[i * 3 + 2] = -8.0 + Math.sin(phi) * Math.sin(theta) * r;
      }
    }

    // ─── 2. Stage Icon Coordinates (Z = -20) ───
    const currentIconPositions = new Float32Array(this.iconTargets[this.currentIndex]);
    const prevIconPositions    = new Float32Array(this.iconTargets[this.currentIndex]);

    const delays       = new Float32Array(N);
    const seeds        = new Float32Array(N);
    const scales       = new Float32Array(N);
    const noiseOffsets = new Float32Array(N * 3);

    for (let i = 0; i < N; i++) {
      delays[i] = Math.random();
      seeds[i]  = Math.random();
      scales[i] = 0.75 + Math.random() * 0.5;

      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(Math.random() * 2 - 1);
      const rad   = 0.5 + Math.random() * 0.5;
      noiseOffsets[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * rad;
      noiseOffsets[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * rad;
      noiseOffsets[i * 3 + 2] = Math.cos(phi) * rad;
    }

    geometry.setAttribute('position',         new THREE.BufferAttribute(iglooPositions, 3));
    geometry.setAttribute('aIglooPos',        new THREE.BufferAttribute(iglooPositions, 3));
    geometry.setAttribute('aPrevIconPos',     new THREE.BufferAttribute(prevIconPositions, 3));
    geometry.setAttribute('aTargetIconPos',   new THREE.BufferAttribute(currentIconPositions, 3));
    geometry.setAttribute('aDelay',           new THREE.BufferAttribute(delays, 1));
    geometry.setAttribute('aSeed',            new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute('aScale',           new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aNoiseOffset',     new THREE.BufferAttribute(noiseOffsets, 3));

    this.geometry = geometry;

    // Custom GLSL Shader Material with enhanced contrast & dark micro-rims
    this.uniforms = {
      uScrollProgress:  { value: 0.0 },
      uMorphProgress:   { value: 1.0 },
      uTime:            { value: 0.0 },
      uBaseSize:        { value: 14.5 },
      uPixelRatio:      { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1.0 },
      uOpacity:         { value: 1.0 },
      uDisplacement:    { value: 0.95 },
      uChamberCenter:   { value: this.chamberCenter },
      uTilt:            { value: this._tilt },
      uColorPrimary:    { value: new THREE.Color(0xFFFFFF) }, // Pure crisp snow white
      uColorSecondary:  { value: new THREE.Color(0x566070) }, // Cooler, darker silver depth
    };

    const vertexShader = `
      attribute vec3 aIglooPos;
      attribute vec3 aPrevIconPos;
      attribute vec3 aTargetIconPos;
      attribute vec3 aNoiseOffset;
      attribute float aDelay;
      attribute float aSeed;
      attribute float aScale;

      uniform float uScrollProgress;
      uniform float uMorphProgress;
      uniform float uTime;
      uniform float uBaseSize;
      uniform float uPixelRatio;
      uniform float uOpacity;
      uniform float uDisplacement;
      uniform vec3 uChamberCenter;
      uniform vec2 uTilt;

      varying float vAlpha;
      varying float vShimmer;
      varying vec3 vWorldPos;

      float smoothEase(float t) {
        return t * t * (3.0 - 2.0 * t);
      }

      void main() {
        // ─── 1. Scroll-driven flight progress from Igloo to Stage ───
        float pStart = 0.18 + aDelay * 0.22; // staggered start between 0.18 and 0.40
        float pEnd   = 0.68 + aDelay * 0.22; // staggered arrival between 0.68 and 0.90
        float scrollT = clamp((uScrollProgress - pStart) / (pEnd - pStart), 0.0, 1.0);
        float easedScrollT = smoothEase(scrollT);

        // ─── 2. Icon morphing progress inside Stage ───
        float morphT = clamp((uMorphProgress - aDelay * 0.35) / 0.65, 0.0, 1.0);
        float easedMorphT = smoothEase(morphT);
        vec3 activeIconPos = mix(aPrevIconPos, aTargetIconPos, easedMorphT);

        // Mid-morph swirl when switching icons inside stage
        float iconFlight = sin(easedMorphT * 3.14159265);
        float iconAngle = iconFlight * (3.14159 * 1.35 + aSeed * 2.0);
        mat2 iconRot = mat2(cos(iconAngle), -sin(iconAngle), sin(iconAngle), cos(iconAngle));
        vec3 iconSwirl = vec3(0.0);
        iconSwirl.xy = iconRot * (activeIconPos.xy - uChamberCenter.xy) * (iconFlight * 0.30);
        activeIconPos += iconSwirl;

        // ─── 3. 3D Tilt around chamber center in stage ───
        vec3 relChamber = activeIconPos - uChamberCenter;
        mat2 rY = mat2(cos(uTilt.x * easedScrollT), -sin(uTilt.x * easedScrollT),
                       sin(uTilt.x * easedScrollT),  cos(uTilt.x * easedScrollT));
        relChamber.xz = rY * relChamber.xz;
        mat2 rX = mat2(cos(uTilt.y * easedScrollT), -sin(uTilt.y * easedScrollT),
                       sin(uTilt.y * easedScrollT),  cos(uTilt.y * easedScrollT));
        relChamber.yz = rX * relChamber.yz;
        vec3 stagePos = uChamberCenter + relChamber;

        // ─── 4. Base linear trajectory between Igloo and Stage ───
        vec3 basePos = mix(aIglooPos, stagePos, easedScrollT);

        // ─── 5. Corridor flight turbulence (blizzard stream down the hallway) ───
        float corridorFlight = sin(easedScrollT * 3.14159265);
        float corridorAngle  = easedScrollT * (3.14159 * 2.6 + aSeed * 3.14);
        vec3 corridorSwirl = vec3(
          cos(corridorAngle) * 0.65 + sin(basePos.y * 2.2 + uTime * 2.0) * 0.4,
          sin(corridorAngle) * 0.65 + cos(basePos.x * 2.2 + uTime * 2.0) * 0.4,
          sin(basePos.z * 0.8 + uTime * 2.2) * 0.6
        ) * aNoiseOffset * (corridorFlight * uDisplacement);

        // ─── 6. Ambient resting flutter ───
        vec3 flutter = vec3(
          sin(uTime * 1.5 + basePos.y * 3.0 + aSeed * 3.14),
          cos(uTime * 1.2 + basePos.x * 3.0 + aSeed * 3.14),
          sin(uTime * 1.8 + aSeed * 6.28)
        ) * (0.015 * easedScrollT);

        vec3 finalPos = basePos + corridorSwirl + flutter;
        vWorldPos = finalPos;

        vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // Natural snowflake size attenuation with perspective distance
        float size = uBaseSize * aScale * uPixelRatio;
        gl_PointSize = size * (2.2 / -mvPosition.z);

        // Fade in seamlessly as igloo bricks dissolve (0.14 -> 0.32)
        float scrollFade = smoothstep(0.14, 0.32, uScrollProgress);
        vShimmer = 0.72 + 0.28 * sin(uTime * 4.5 + aSeed * 30.0);
        vAlpha   = uOpacity * scrollFade * (0.82 + 0.18 * aScale);
      }
    `;

    const fragmentShader = `
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      uniform vec3 uChamberCenter;
      varying float vAlpha;
      varying float vShimmer;
      varying vec3 vWorldPos;

      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        float dist = length(coord);
        if (dist > 0.5) discard;

        // Soft edge antialiasing
        float edgeAlpha = smoothstep(0.50, 0.40, dist);

        // Volumetric Z-depth shading relative to chamber center
        float depthMix = clamp((vWorldPos.z - uChamberCenter.z + 0.20) / 0.40, 0.0, 1.0);

        // Architectural silver palette: cooler/darker silver core, pure bright highlight, subtle dark rim
        vec3 darkRimCol    = vec3(0.13, 0.15, 0.19); // Subtle dark rim / drop shadow
        vec3 coolSilverCol = vec3(0.44, 0.49, 0.58); // Cooler, darker architectural silver core
        vec3 brightIceCol  = vec3(0.98, 0.99, 1.00); // Luminous crystalline highlight

        // 1. Core color with front-to-back depth grading
        vec3 baseCol = mix(coolSilverCol, brightIceCol, depthMix * 0.62 + vShimmer * 0.38);

        // 2. Subtle dark rim / shadow towards particle outer edge
        float rimFactor = smoothstep(0.24, 0.48, dist) * 0.60;
        vec3 col = mix(baseCol, darkRimCol, rimFactor);

        // 3. Crisp bright specular highlight (offset slightly towards top overhead ring)
        vec2 specCoord = coord - vec2(0.0, -0.07);
        float spec = smoothstep(0.24, 0.02, length(specCoord));
        col = mix(col, vec3(1.0, 1.0, 1.0), spec * (0.65 + 0.35 * depthMix));

        gl_FragColor = vec4(col, vAlpha * edgeAlpha);
      }
    `;

    this.material = new THREE.ShaderMaterial({
      uniforms:       this.uniforms,
      vertexShader:   vertexShader,
      fragmentShader: fragmentShader,
      transparent:    true,
      depthWrite:     false,
      blending:       THREE.NormalBlending,
    });

    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.7, -14), 16.0);

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.group.add(this.points);
  }

  /* ══════════════════════════════════════════
     MORPHING CONTROLS (Inside Stage)
  ══════════════════════════════════════════ */
  /**
   * Switches to target icon shape with fluid curl-noise morph.
   *
   * @param {number} newIndex - 0: GitHub, 1: LinkedIn, 2: Email
   * @param {number} duration - Transition duration in seconds (default 1.35s)
   */
  switchIcon(newIndex, duration = 1.35) {
    if (newIndex === this.currentIndex && !this.isMorphing) return;
    if (newIndex < 0 || newIndex > 2) return;

    this.targetIndex = newIndex;
    this.isMorphing = true;
    if (typeof this.onIconChange === 'function') {
      this.onIconChange(newIndex);
    }

    const prevAttr   = this.geometry.attributes.aPrevIconPos;
    const targetAttr = this.geometry.attributes.aTargetIconPos;
    const N          = this.particleCount;

    const sourceData = this.iconTargets[this.currentIndex];
    const targetData = this.iconTargets[newIndex];

    for (let i = 0; i < N * 3; i++) {
      prevAttr.array[i]   = sourceData[i];
      targetAttr.array[i] = targetData[i];
    }
    prevAttr.needsUpdate   = true;
    targetAttr.needsUpdate = true;

    gsap.killTweensOf(this.uniforms.uMorphProgress);
    this.uniforms.uMorphProgress.value = 0.0;

    gsap.to(this.uniforms.uMorphProgress, {
      value: 1.0,
      duration: duration,
      ease: 'power2.inOut',
      onComplete: () => {
        this.currentIndex = newIndex;
        this.isMorphing = false;
      },
    });
  }

  nextIcon() {
    const next = (this.currentIndex + 1) % 3;
    this.switchIcon(next);
  }

  prevIcon() {
    const prev = (this.currentIndex + 2) % 3;
    this.switchIcon(prev);
  }

  /* ══════════════════════════════════════════
     SCROLL SYNCHRONIZATION (Module 3)
  ══════════════════════════════════════════ */
  /**
   * Scroll progress hook called every frame by the continuous scrub driver.
   *
   * @param {number} p Overall scroll progress from 0.0 (Igloo) to 1.0 (Contact Stage).
   */
  setProgress(p) {
    if (this.isDebugMode) return;

    const clampedP = THREE.MathUtils.clamp(p, 0.0, 1.0);
    this.uniforms.uScrollProgress.value = clampedP;

    // Particles become visible once igloo begins dissolving at P > 0.12
    this.group.visible = clampedP > 0.12;
  }

  setDebugMode(active) {
    this.isDebugMode = active;
    if (active) {
      this.uniforms.uScrollProgress.value = 1.0;
      this.group.visible = true;
    } else {
      this.group.visible = this.uniforms.uScrollProgress.value > 0.12;
    }
  }

  /* ══════════════════════════════════════════
     UPDATE (called every frame in render loop)
  ══════════════════════════════════════════ */
  update(delta, elapsed) {
    if (!this.group.visible) return;

    this.uniforms.uTime.value = elapsed;

    // Subtle 3D tilt tracking mouse and gentle breathing hover
    const targetTiltX = Math.sin(elapsed * 0.5) * 0.06 + this.mouse.x * 0.15;
    const targetTiltY = -this.mouse.y * 0.10;

    this._tilt.x = THREE.MathUtils.lerp(this._tilt.x, targetTiltX, 0.06);
    this._tilt.y = THREE.MathUtils.lerp(this._tilt.y, targetTiltY, 0.06);
  }

  onResize() {
    if (this.uniforms?.uPixelRatio && typeof window !== 'undefined') {
      this.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2.0);
    }
  }

  dispose() {
    if (typeof window !== 'undefined' && this._onMouseMove) {
      window.removeEventListener('mousemove', this._onMouseMove);
    }
    this.geometry?.dispose();
    this.material?.dispose();
    this.group.clear();
    this.scene.remove(this.group);
  }
}
