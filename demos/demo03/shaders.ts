export const starVertexShaderSource = `
attribute vec3 aStarPos;
uniform float uAspect;
uniform float uBaseSize;
varying float vBrightness;

void main() {
  float persp = 1.0 / aStarPos.z;
  vec2 pos = aStarPos.xy * persp;
  pos.x /= uAspect;
  gl_Position = vec4(pos, 0.0, 1.0);
  gl_PointSize = clamp(uBaseSize * persp, 1.0, 10.0);
  vBrightness = clamp(persp * 0.6, 0.0, 1.0);
}
`;

export const starFragmentShaderSource = `
precision mediump float;
varying float vBrightness;
uniform vec3 uTint;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float alpha = smoothstep(1.0, 0.0, d);
  gl_FragColor = vec4(uTint * vBrightness, alpha);
}
`;

export const logoVertexShaderSource = `
attribute vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const logoFragmentShaderSource = `
precision mediump float;
uniform vec3 uColor;

void main() {
  gl_FragColor = vec4(uColor, 1.0);
}
`;
