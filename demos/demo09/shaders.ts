export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const metaballFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uAspect;
uniform float uTime;
uniform float uCycleSpeed;
uniform vec2 uCenters[6];
uniform float uRadii[6];
uniform float uThreshold;
uniform sampler2D uPalette;

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);

  float field = 0.0;
  for (int i = 0; i < 6; i++) {
    vec2 d = p - uCenters[i];
    float dist2 = dot(d, d) + 0.0008;
    field += (uRadii[i] * uRadii[i]) / dist2;
  }

  float edge = smoothstep(uThreshold, uThreshold + 0.5, field);
  float t = fract(min(field, 4.0) * 0.22 + uTime * uCycleSpeed);
  vec3 color = texture2D(uPalette, vec2(t, 0.5)).rgb * edge;

  gl_FragColor = vec4(color, 1.0);
}
`;
