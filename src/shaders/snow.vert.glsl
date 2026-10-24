// Vertex shader — snow particles
varying float vAlpha;
varying float vSize;

uniform float uTime;

void main() {
  // Pass size to fragment
  vSize = size;
  vAlpha = opacity;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = size * (300.0 / -mvPosition.z);
  gl_Position  = projectionMatrix * mvPosition;
}
