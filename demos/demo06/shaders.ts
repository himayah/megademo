export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const rotozoomFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform float uAspect;
uniform float uRotSpeed;
uniform float uZoomSpeed;
uniform float uBaseZoom;
uniform float uTileCount;
uniform vec3 uColorA;
uniform vec3 uColorB;

void main() {
  vec2 p = (vUv - 0.5);
  p.x *= uAspect;

  float angle = uTime * uRotSpeed;
  float zoom = uBaseZoom + sin(uTime * uZoomSpeed) * uBaseZoom * 0.55;
  float c = cos(angle);
  float s = sin(angle);
  vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c) * zoom;

  vec2 tile = fract(rp);
  float checker = mod(floor(rp.x * uTileCount) + floor(rp.y * uTileCount), 2.0);

  float dist = length(rp) * 0.15;
  vec3 base = mix(uColorA, uColorB, checker);
  vec3 shade = base * (1.0 - clamp(dist, 0.0, 0.65));

  float diagGlow = sin((tile.x + tile.y) * 10.0 - uTime * 4.0) * 0.5 + 0.5;
  shade += diagGlow * 0.06;

  gl_FragColor = vec4(shade, 1.0);
}
`;
