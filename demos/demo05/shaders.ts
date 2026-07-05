export const solidVertexShaderSource = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uMVP;
uniform mat3 uNormalMatrix;
varying vec3 vNormal;

void main() {
  vNormal = uNormalMatrix * aNormal;
  gl_Position = uMVP * vec4(aPosition, 1.0);
}
`;

export const solidFragmentShaderSource = `
precision mediump float;
varying vec3 vNormal;
uniform vec3 uLightDir;
uniform vec3 uBaseColor;
uniform float uBandCount;

void main() {
  vec3 n = normalize(vNormal);
  float diffuse = max(dot(n, normalize(uLightDir)), 0.0);
  float banded = floor(diffuse * uBandCount) / uBandCount;
  vec3 color = uBaseColor * (0.2 + banded * 0.9);
  gl_FragColor = vec4(color, 1.0);
}
`;

export const wireVertexShaderSource = `
attribute vec3 aPosition;
uniform mat4 uMVP;

void main() {
  gl_Position = uMVP * vec4(aPosition, 1.0);
}
`;

export const wireFragmentShaderSource = `
precision mediump float;
uniform vec3 uWireColor;

void main() {
  gl_FragColor = vec4(uWireColor, 1.0);
}
`;
