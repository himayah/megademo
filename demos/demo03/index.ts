import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram } from '../common/gl-helpers.js';
import { rotate2D } from '../common/mat4.js';
import {
  starVertexShaderSource,
  starFragmentShaderSource,
  logoVertexShaderSource,
  logoFragmentShaderSource,
} from './shaders.js';
import { generateRandomParams, type Demo03Params, type LogoShape } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

function buildBaseShape(shape: LogoShape): [number, number][] {
  if (shape === 'diamond') {
    return [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ];
  }
  if (shape === 'triangle') {
    const pts: [number, number][] = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      pts.push([Math.cos(a), Math.sin(a)]);
    }
    return pts;
  }
  const pts: [number, number][] = [];
  const spikes = 5;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 1 : 0.45;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 240 };
  const aspect = resolution.width / resolution.height;

  let gl: WebGLRenderingContext;
  let starProgram: WebGLProgram;
  let logoProgram: WebGLProgram;
  let starBuffer: WebGLBuffer;
  let logoBuffer: WebGLBuffer;
  let audioHandle: AudioHandle | null = null;
  let params: Demo03Params;
  let baseShape: [number, number][];

  let starData: Float32Array;
  let logoData: Float32Array;
  let lastTime = 0;

  let starAStarPos = 0;
  let starUAspect: WebGLUniformLocation | null = null;
  let starUBaseSize: WebGLUniformLocation | null = null;
  let starUTint: WebGLUniformLocation | null = null;

  let logoAPosition = 0;
  let logoUColor: WebGLUniformLocation | null = null;

  function resetStar(index: number, farSide: boolean): void {
    starData[index * 3 + 0] = (Math.random() * 2 - 1) * 1.2;
    starData[index * 3 + 1] = (Math.random() * 2 - 1) * 1.2;
    starData[index * 3 + 2] = farSide ? 1.0 : Math.random();
  }

  return {
    name: 'Starfield + Vector Logo',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo03Params)
          : generateRandomParams();

      baseShape = buildBaseShape(params.logoShape);

      starProgram = createProgram(gl, starVertexShaderSource, starFragmentShaderSource);
      logoProgram = createProgram(gl, logoVertexShaderSource, logoFragmentShaderSource);

      starData = new Float32Array(params.starCount * 3);
      for (let i = 0; i < params.starCount; i++) {
        resetStar(i, false);
      }
      starBuffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, starBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, starData, gl.DYNAMIC_DRAW);

      logoData = new Float32Array(baseShape.length * 2);
      logoBuffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, logoBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, logoData, gl.DYNAMIC_DRAW);

      starAStarPos = gl.getAttribLocation(starProgram, 'aStarPos');
      starUAspect = gl.getUniformLocation(starProgram, 'uAspect');
      starUBaseSize = gl.getUniformLocation(starProgram, 'uBaseSize');
      starUTint = gl.getUniformLocation(starProgram, 'uTint');

      logoAPosition = gl.getAttribLocation(logoProgram, 'aPosition');
      logoUColor = gl.getUniformLocation(logoProgram, 'uColor');

      lastTime = 0;
      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      const dt = Math.min(0.1, time - lastTime);
      lastTime = time;

      for (let i = 0; i < params.starCount; i++) {
        starData[i * 3 + 2] -= dt * params.starSpeed;
        if (starData[i * 3 + 2] <= 0.02) {
          resetStar(i, true);
        }
      }

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0.0, 0.0, 0.02, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(starProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, starBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, starData);
      gl.enableVertexAttribArray(starAStarPos);
      gl.vertexAttribPointer(starAStarPos, 3, gl.FLOAT, false, 0, 0);
      gl.uniform1f(starUAspect, aspect);
      gl.uniform1f(starUBaseSize, 3.0);
      gl.uniform3f(starUTint, params.starTint[0], params.starTint[1], params.starTint[2]);
      gl.drawArrays(gl.POINTS, 0, params.starCount);

      const angle = time * params.logoRotationSpeed;
      for (let i = 0; i < baseShape.length; i++) {
        const [x, y] = baseShape[i];
        const [rx, ry] = rotate2D(angle, x, y);
        logoData[i * 2 + 0] = (rx * params.logoScale) / aspect;
        logoData[i * 2 + 1] = ry * params.logoScale;
      }
      gl.useProgram(logoProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, logoBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, logoData);
      gl.enableVertexAttribArray(logoAPosition);
      gl.vertexAttribPointer(logoAPosition, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3f(logoUColor, params.logoColor[0], params.logoColor[1], params.logoColor[2]);
      gl.drawArrays(gl.LINE_LOOP, 0, baseShape.length);

      gl.disable(gl.BLEND);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(starProgram);
      gl.deleteProgram(logoProgram);
      gl.deleteBuffer(starBuffer);
      gl.deleteBuffer(logoBuffer);
    },
  };
}
