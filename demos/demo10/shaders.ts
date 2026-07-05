export const ballVertexShaderSource = `
attribute vec2 aPosition;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uAspect;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  vec2 world = uCenter + aPosition * uRadius;
  gl_Position = vec4(world.x / uAspect, world.y, 0.0, 1.0);
}
`;

export const ballFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uSpin;
uniform sampler2D uTex;

void main() {
  vec2 p = vUv - 0.5;
  float c = cos(uSpin);
  float s = sin(uSpin);
  vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + 0.5;
  gl_FragColor = texture2D(uTex, rp);
}
`;
