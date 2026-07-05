import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad, createTexture } from '../common/gl-helpers.js';
import { quadVertexShaderSource, bumpFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo04Params, type BumpPattern } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

const MAP_SIZE = 128;

function buildHeightMapData(pattern: BumpPattern, count: number): Uint8Array {
  const data = new Uint8Array(MAP_SIZE * MAP_SIZE);

  if (pattern === 'blobs') {
    const blobs: { x: number; y: number; r: number }[] = [];
    for (let i = 0; i < count; i++) {
      blobs.push({
        x: Math.random() * MAP_SIZE,
        y: Math.random() * MAP_SIZE,
        r: MAP_SIZE * (0.08 + Math.random() * 0.1),
      });
    }
    for (let y = 0; y < MAP_SIZE; y++) {
      for (let x = 0; x < MAP_SIZE; x++) {
        let h = 0;
        for (const blob of blobs) {
          const dx = x - blob.x;
          const dy = y - blob.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          h += Math.max(0, 1 - dist / blob.r);
        }
        data[y * MAP_SIZE + x] = Math.min(255, Math.round(h * 180));
      }
    }
  } else {
    for (let y = 0; y < MAP_SIZE; y++) {
      for (let x = 0; x < MAP_SIZE; x++) {
        const v =
          Math.sin((x / MAP_SIZE) * Math.PI * 2 * count) *
          Math.sin((y / MAP_SIZE) * Math.PI * 2 * Math.max(1, count * 0.5));
        data[y * MAP_SIZE + x] = Math.round((v * 0.5 + 0.5) * 255);
      }
    }
  }

  return data;
}

function buildBaseColorData(colorA: [number, number, number], colorB: [number, number, number]): Uint8Array {
  const cell = 16;
  const data = new Uint8Array(MAP_SIZE * MAP_SIZE * 4);
  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      const isA = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0;
      const color = isA ? colorA : colorB;
      const idx = (y * MAP_SIZE + x) * 4;
      data[idx + 0] = Math.round(color[0] * 255);
      data[idx + 1] = Math.round(color[1] * 255);
      data[idx + 2] = Math.round(color[2] * 255);
      data[idx + 3] = 255;
    }
  }
  return data;
}

export default function createDemo(): DemoModule {
  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let heightMapTexture: WebGLTexture;
  let baseTexture: WebGLTexture;
  let audioHandle: AudioHandle | null = null;
  let params: Demo04Params;

  let aPosition = 0;
  let uHeightMap: WebGLUniformLocation | null = null;
  let uBaseTex: WebGLUniformLocation | null = null;
  let uLightPos: WebGLUniformLocation | null = null;
  let uDistortion: WebGLUniformLocation | null = null;

  return {
    name: 'Bump Map + Texture Distortion',
    resolution: { width: 320, height: 200 },

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo04Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, bumpFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);

      heightMapTexture = createTexture(
        gl,
        MAP_SIZE,
        MAP_SIZE,
        gl.LUMINANCE,
        buildHeightMapData(params.bumpPattern, params.bumpCount)
      );
      baseTexture = createTexture(
        gl,
        MAP_SIZE,
        MAP_SIZE,
        gl.RGBA,
        buildBaseColorData(params.baseColorA, params.baseColorB)
      );

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uHeightMap = gl.getUniformLocation(program, 'uHeightMap');
      uBaseTex = gl.getUniformLocation(program, 'uBaseTex');
      uLightPos = gl.getUniformLocation(program, 'uLightPos');
      uDistortion = gl.getUniformLocation(program, 'uDistortion');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(program);
      bindFullscreenQuad(gl, quadBuffer, aPosition);

      const lightX = 0.5 + Math.cos(time * params.lightSpeed) * params.lightRadius;
      const lightY = 0.5 + Math.sin(time * params.lightSpeed) * params.lightRadius;
      gl.uniform2f(uLightPos, lightX, lightY);
      gl.uniform1f(uDistortion, params.distortion);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, heightMapTexture);
      gl.uniform1i(uHeightMap, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, baseTexture);
      gl.uniform1i(uBaseTex, 1);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(quadBuffer);
      gl.deleteTexture(heightMapTexture);
      gl.deleteTexture(baseTexture);
    },
  };
}
