// Fragment shader — snow particles
uniform vec3 uColor;
varying float vAlpha;

void main() {
  // Soft circular particle
  float d = length(gl_PointCoord - vec2(0.5));
  float a = 1.0 - smoothstep(0.35, 0.5, d);
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor, a * vAlpha);
}
