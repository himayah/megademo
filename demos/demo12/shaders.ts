export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const floorFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform float uAspect;
uniform float uTime;
uniform float uSpeed;
uniform float uStrafeSpeed;
uniform float uStrafeAmount;
uniform float uCellScale;
uniform float uHorizonY;
uniform vec3 uFloorColorA;
uniform vec3 uFloorColorB;
uniform vec3 uSkyColorTop;
uniform vec3 uSkyColorBottom;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  p.x *= uAspect;

  if (p.y > uHorizonY) {
    float skyT = clamp((p.y - uHorizonY) / (1.0 - uHorizonY), 0.0, 1.0);
    gl_FragColor = vec4(mix(uSkyColorBottom, uSkyColorTop, skyT), 1.0);
    return;
  }

  float t = max(uHorizonY - p.y, 0.005);
  float dist = 1.0 / t;
  float strafeX = sin(uTime * uStrafeSpeed) * uStrafeAmount;
  float worldX = p.x * dist + strafeX;
  float worldZ = dist + uTime * uSpeed;

  float checker = mod(floor(worldX * uCellScale) + floor(worldZ * uCellScale), 2.0);
  vec3 floorColor = mix(uFloorColorA, uFloorColorB, checker);

  float fog = clamp(1.0 / (1.0 + dist * 0.05), 0.0, 1.0);
  vec3 color = mix(uSkyColorBottom, floorColor, fog);

  gl_FragColor = vec4(color, 1.0);
}
`;
