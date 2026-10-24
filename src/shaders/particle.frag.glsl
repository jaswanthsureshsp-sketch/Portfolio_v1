// Fragment — project particle cloud
uniform vec3  uColor;
uniform vec3  uColorB;
uniform float uTime;

varying float vRandom;
varying float vAlpha;

void main() {
  // Soft circle
  float d = length(gl_PointCoord - vec2(0.5));
  float a = 1.0 - smoothstep(0.3, 0.5, d);
  if (a < 0.01) discard;

  // Mix two glow colours based on random
  vec3 col = mix(uColor, uColorB, vRandom);
  // Subtle pulse
  float pulse = 0.85 + 0.15 * sin(uTime * 1.2 + vRandom * 6.28);
  col *= pulse;

  gl_FragColor = vec4(col, a * vAlpha * 0.9);
}
