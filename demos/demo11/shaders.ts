export const fadeVertexShaderSource = `
attribute vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const fadeFragmentShaderSource = `
precision mediump float;
uniform float uFadeAmount;

void main() {
  gl_FragColor = vec4(0.0, 0.0, 0.0, uFadeAmount);
}
`;

export const bobVertexShaderSource = `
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

export const bobFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform vec3 uColor;
uniform sampler2D uTex;

void main() {
  vec4 tex = texture2D(uTex, vUv);
  gl_FragColor = vec4(uColor * tex.rgb, tex.a);
}
`;
