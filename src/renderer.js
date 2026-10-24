/**
 * renderer.js — Sets up Three.js WebGLRenderer + EffectComposer
 * Uses Three.js's built-in post-processing addons (no external lib needed).
 * Implements: UnrealBloom, custom chromatic aberration + film grain via shaders.
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }     from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass }     from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass }     from 'three/addons/postprocessing/OutputPass.js';

/* ─── Custom Film + Chroma + Vignette shader ─── */
const FilmGrainShader = {
  name: 'FilmGrainShader',
  uniforms: {
    tDiffuse:   { value: null },
    uTime:      { value: 0 },
    uGrain:     { value: 0.02 },
    uChroma:    { value: 0.002 },
    uVignette:  { value: 0.22 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uChroma;
    uniform float uVignette;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv;

      // Chromatic aberration (radial, masked at extreme edges to prevent border clamping fringes)
      vec2 dir   = uv - vec2(0.5);
      float dist = length(dir);
      float edgeMask = smoothstep(0.0, 0.08, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
      vec2 offset = normalize(dir) * dist * dist * uChroma * edgeMask;

      float r = texture2D(tDiffuse, clamp(uv + offset, vec2(0.001), vec2(0.999))).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, clamp(uv - offset, vec2(0.001), vec2(0.999))).b;

      vec3 col = vec3(r, g, b);

      // Film grain
      float noise = rand(uv + fract(uTime * 0.01)) * 2.0 - 1.0;
      col += noise * uGrain;

      // Soft atmospheric mist vignetting toward icy fog palette (#B8BEC9)
      vec3 fogCol = vec3(0.722, 0.745, 0.788);
      float edgeDist = smoothstep(0.4, 0.95, dist * 1.2);
      col = mix(col, fogCol, edgeDist * uVignette * 0.7);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0xB8BEC9, 1.0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping      = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  return renderer;
}

export function createComposer(renderer, scene, camera) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const composer = new EffectComposer(renderer);

  // 1. Render pass
  composer.addPass(new RenderPass(scene, camera));

  // 2. Bloom — tuned for foggy grey scene so highlights bloom softly without washing out fog
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(w, h),
    0.65,  // strength
    0.45,  // radius
    0.8    // threshold
  );
  composer.addPass(bloomPass);

  // 3. Film grain + chroma + vignette
  const filmPass = new ShaderPass(FilmGrainShader);
  composer.addPass(filmPass);

  // 4. Output (tone mapping + color space conversion)
  composer.addPass(new OutputPass());

  return { composer, bloomPass, filmPass };
}

/* ─── Resize ─── */
export function onResize(renderer, composer, camera) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
