export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const plasmaFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform float uA;
uniform float uB;
uniform float uC;
uniform float uD;
uniform float uZoom;
uniform float uCycleSpeed;
uniform sampler2D uPalette;

void main() {
  vec2 p = (vUv - 0.5) * uZoom;
  float v = sin(p.x * uA + uTime);
  v += sin(p.y * uB + uTime * 1.3);
  v += sin((p.x + p.y) * uC + uTime * 0.7);
  v += sin(sqrt(p.x * p.x + p.y * p.y) * uD - uTime * 1.5);
  float t = v * 0.125 + 0.5;
  float cycleOffset = uTime * uCycleSpeed;
  vec3 color = texture2D(uPalette, vec2(fract(t + cycleOffset), 0.5)).rgb;
  gl_FragColor = vec4(color, 1.0);
}
`;
