export const particleVertexShaderSource = `
attribute vec2 aPosition;
attribute float aLife;
attribute vec3 aColor;
uniform float uAspect;
varying float vLife;
varying vec3 vColor;

void main() {
  vLife = aLife;
  vColor = aColor;
  gl_Position = vec4(aPosition.x / uAspect, aPosition.y, 0.0, 1.0);
  gl_PointSize = 1.5 + aLife * 7.0;
}
`;

export const particleFragmentShaderSource = `
precision mediump float;
varying float vLife;
varying vec3 vColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float dist = length(d);
  float alpha = smoothstep(0.5, 0.0, dist) * vLife;
  gl_FragColor = vec4(vColor * alpha, alpha);
}
`;
