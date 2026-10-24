// Vertex — project particle cloud
attribute float aSize;
attribute float aRandom;

uniform float uTime;
uniform float uMorph;  // 0..1 morph factor between shapes

varying float vRandom;
varying float vAlpha;

void main() {
  vRandom = aRandom;

  // Gentle idle float
  vec3 p = position;
  p.y += sin(uTime * 0.4 + aRandom * 6.28) * 0.04;
  p.x += cos(uTime * 0.3 + aRandom * 3.14) * 0.02;

  vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aSize * (400.0 / -mvPos.z);
  gl_Position  = projectionMatrix * mvPos;

  // Fade by distance
  float dist = length(mvPos.xyz);
  vAlpha = 1.0 - smoothstep(4.0, 12.0, dist);
}
