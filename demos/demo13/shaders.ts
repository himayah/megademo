export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const kaleidoscopeFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uAspect;
uniform float uTime;
uniform float uSegments;
uniform float uRotationSpeed;
uniform float uFreqA;
uniform float uFreqB;
uniform float uFreqC;
uniform float uCycleSpeed;
uniform sampler2D uPalette;

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float r = length(p);
  float theta = atan(p.y, p.x);

  float wedge = 6.28318530718 / uSegments;
  float a = mod(theta, wedge);
  a = abs(a - wedge * 0.5);
  a += uTime * uRotationSpeed;

  vec2 sp = vec2(cos(a), sin(a)) * r;

  float v = sin(sp.x * uFreqA + uTime);
  v += sin(sp.y * uFreqB - uTime * 1.2);
  v += sin((sp.x + sp.y) * uFreqC + uTime * 0.6);
  v += sin(r * 8.0 - uTime * 3.0);

  float t = v * 0.125 + 0.5 + uTime * uCycleSpeed;
  vec3 color = texture2D(uPalette, vec2(fract(t), 0.5)).rgb;
  gl_FragColor = vec4(color, 1.0);
}
`;
