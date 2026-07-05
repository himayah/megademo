export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const copperFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform float uBarCount;
uniform float uBarSpeed;
uniform sampler2D uPalette;

void main() {
  float y = vUv.y;
  float barPos = fract(y * uBarCount - uTime * uBarSpeed);
  float dist = abs(barPos - 0.5) * 2.0;
  float bar = pow(clamp(1.0 - dist, 0.0, 1.0), 4.0);
  float hueShift = floor(y * uBarCount) / uBarCount;
  vec3 base = texture2D(uPalette, vec2(fract(hueShift + uTime * 0.05), 0.5)).rgb;
  vec3 color = base * (0.12 + bar * 1.3);
  gl_FragColor = vec4(color, 1.0);
}
`;

export const scrollerFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform float uScrollSpeed;
uniform float uAmplitude;
uniform float uFreq;
uniform sampler2D uTex;

void main() {
  float bandBottom = 0.62;
  float bandTop = 0.92;
  if (vUv.y < bandBottom || vUv.y > bandTop) {
    discard;
  }
  float bandV = (vUv.y - bandBottom) / (bandTop - bandBottom);
  float wave = sin(vUv.x * uFreq * 6.28318 + uTime * 2.0) * uAmplitude;
  float sampleV = clamp(bandV + wave, 0.0, 1.0);
  float sampleU = fract(vUv.x + uTime * uScrollSpeed * 0.15);
  vec4 texColor = texture2D(uTex, vec2(sampleU, sampleV));
  if (texColor.a < 0.05) {
    discard;
  }
  gl_FragColor = texColor;
}
`;
