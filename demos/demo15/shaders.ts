export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const moireFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uAspect;
uniform float uTime;
uniform float uFreq1;
uniform float uFreq2;
uniform float uSpeed1;
uniform float uSpeed2;
uniform float uDriftSpeed;
uniform float uDriftAmount;
uniform float uCycleSpeed;
uniform float uStrobeRate;
uniform float uStrobeStrength;
uniform sampler2D uPalette;

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);

  vec2 centerA = vec2(sin(uTime * uDriftSpeed) * uDriftAmount, cos(uTime * uDriftSpeed * 0.7) * uDriftAmount);
  vec2 centerB = -centerA;

  float d1 = length(p - centerA);
  float d2 = length(p - centerB);

  float ring1 = sin(d1 * uFreq1 - uTime * uSpeed1);
  float ring2 = sin(d2 * uFreq2 - uTime * uSpeed2);
  float v = ring1 * ring2;

  float t = fract(v * 0.5 + 0.5 + uTime * uCycleSpeed);
  vec3 color = texture2D(uPalette, vec2(t, 0.5)).rgb;

  float strobe = step(0.94, fract(uTime * uStrobeRate)) * uStrobeStrength;
  color = mix(color, vec3(1.0), strobe);

  gl_FragColor = vec4(color, 1.0);
}
`;
