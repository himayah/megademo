import type { DemoModule, AudioHandle } from '../../shared/types.js';
import { createProgram, createFullscreenQuad, bindFullscreenQuad, makePaletteTexture } from '../common/gl-helpers.js';
import { quadVertexShaderSource, fireFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo08Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

const FIRE_W = 80;
const FIRE_H = 50;

export default function createDemo(): DemoModule {
  const resolution = { width: 320, height: 200 };

  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let intensityTexture: WebGLTexture;
  let paletteTexture: WebGLTexture;
  let audioHandle: AudioHandle | null = null;
  let params: Demo08Params;

  let fireBuffer: Uint8Array;

  let aPosition = 0;
  let uIntensity: WebGLUniformLocation | null = null;
  let uPalette: WebGLUniformLocation | null = null;

  function stepFire(): void {
    for (let x = 0; x < FIRE_W; x++) {
      fireBuffer[x] = Math.random() < params.sparkChance ? 255 : Math.floor(Math.random() * 180);
    }
    for (let y = FIRE_H - 1; y >= 1; y--) {
      const rowBelow = (y - 1) * FIRE_W;
      const row = y * FIRE_W;
      for (let x = 0; x < FIRE_W; x++) {
        const below = fireBuffer[rowBelow + x];
        const left = x > 0 ? fireBuffer[rowBelow + x - 1] : below;
        const right = x < FIRE_W - 1 ? fireBuffer[rowBelow + x + 1] : below;
        const below2 = y - 2 >= 0 ? fireBuffer[(y - 2) * FIRE_W + x] : below;
        const decay = params.decayMin + Math.random() * (params.decayMax - params.decayMin);
        const val = (below * 2 + left + right + below2) / 5 - decay;
        fireBuffer[row + x] = val < 0 ? 0 : val;
      }
    }
  }

  return {
    name: 'Fire Effect',
    resolution,

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo08Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, fireFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      paletteTexture = makePaletteTexture(gl, params.palette);

      fireBuffer = new Uint8Array(FIRE_W * FIRE_H);
      for (let i = 0; i < 40; i++) stepFire();

      intensityTexture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, intensityTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, FIRE_W, FIRE_H, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, fireBuffer);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uIntensity = gl.getUniformLocation(program, 'uIntensity');
      uPalette = gl.getUniformLocation(program, 'uPalette');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render() {
      for (let i = 0; i < params.simStepsPerFrame; i++) stepFire();

      gl.bindTexture(gl.TEXTURE_2D, intensityTexture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, FIRE_W, FIRE_H, gl.LUMINANCE, gl.UNSIGNED_BYTE, fireBuffer);

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);

      gl.useProgram(program);
      bindFullscreenQuad(gl, quadBuffer, aPosition);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, intensityTexture);
      gl.uniform1i(uIntensity, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, paletteTexture);
      gl.uniform1i(uPalette, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(quadBuffer);
      gl.deleteTexture(intensityTexture);
      gl.deleteTexture(paletteTexture);
    },
  };
}
