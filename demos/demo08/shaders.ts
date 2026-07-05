export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const fireFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uIntensity;
uniform sampler2D uPalette;

void main() {
  float t = texture2D(uIntensity, vUv).r;
  vec3 color = texture2D(uPalette, vec2(clamp(t, 0.0, 1.0), 0.5)).rgb;
  gl_FragColor = vec4(color, 1.0);
}
`;
