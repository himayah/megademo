export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const tunnelFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform float uAspect;
uniform float uSpinSpeed;
uniform float uMoveSpeed;
uniform float uDepthScale;
uniform float uRingCount;
uniform vec3 uColorA;
uniform vec3 uColorB;

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float radius = length(p) + 0.0001;
  float angle = atan(p.y, p.x);

  float depth = uDepthScale / radius;
  float u = angle / 6.28318530718 + uTime * uSpinSpeed;
  float v = depth - uTime * uMoveSpeed;

  float ring = mod(floor(v * uRingCount) + floor(u * uRingCount * 2.0), 2.0);
  vec3 color = mix(uColorA, uColorB, ring);

  float pulse = sin(v * 3.0 - uTime * 6.0) * 0.5 + 0.5;
  color += pulse * 0.08;

  float fog = clamp(1.0 / (1.0 + depth * 0.08), 0.0, 1.0);
  color *= fog;

  float core = smoothstep(0.0, 0.07, radius);
  color *= core;

  gl_FragColor = vec4(color, 1.0);
}
`;
