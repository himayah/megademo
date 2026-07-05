export const quadVertexShaderSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const bumpFragmentShaderSource = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uHeightMap;
uniform sampler2D uBaseTex;
uniform vec2 uLightPos;
uniform float uDistortion;

void main() {
  vec2 texel = vec2(1.0 / 128.0, 1.0 / 128.0);
  float hL = texture2D(uHeightMap, vUv - vec2(texel.x, 0.0)).r;
  float hR = texture2D(uHeightMap, vUv + vec2(texel.x, 0.0)).r;
  float hD = texture2D(uHeightMap, vUv - vec2(0.0, texel.y)).r;
  float hU = texture2D(uHeightMap, vUv + vec2(0.0, texel.y)).r;
  vec2 normal = vec2(hL - hR, hD - hU);

  vec2 distortedUv = vUv + normal * uDistortion;
  vec3 baseColor = texture2D(uBaseTex, distortedUv).rgb;

  vec3 n = normalize(vec3(normal * 4.0, 1.0));
  vec2 toLight = uLightPos - vUv;
  vec3 lightDir = normalize(vec3(toLight * 3.0, 0.6));
  float diffuse = max(dot(n, lightDir), 0.0);
  float specular = pow(diffuse, 8.0) * 0.5;

  vec3 color = baseColor * (0.25 + diffuse * 0.9) + vec3(specular);
  gl_FragColor = vec4(color, 1.0);
}
`;
