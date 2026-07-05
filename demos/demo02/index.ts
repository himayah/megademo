import type { DemoModule, AudioHandle } from '../../shared/types.js';
import {
  createProgram,
  createFullscreenQuad,
  bindFullscreenQuad,
  makePaletteTexture,
} from '../common/gl-helpers.js';
import { quadVertexShaderSource, plasmaFragmentShaderSource } from './shaders.js';
import { generateRandomParams, type Demo02Params } from './params.js';
import { startMusic } from './music.js';

export { generateRandomParams };

export default function createDemo(): DemoModule {
  let gl: WebGLRenderingContext;
  let program: WebGLProgram;
  let quadBuffer: WebGLBuffer;
  let paletteTexture: WebGLTexture;
  let audioHandle: AudioHandle | null = null;
  let params: Demo02Params;

  let aPosition = 0;
  let uTime: WebGLUniformLocation | null = null;
  let uA: WebGLUniformLocation | null = null;
  let uB: WebGLUniformLocation | null = null;
  let uC: WebGLUniformLocation | null = null;
  let uD: WebGLUniformLocation | null = null;
  let uZoom: WebGLUniformLocation | null = null;
  let uCycleSpeed: WebGLUniformLocation | null = null;
  let uPalette: WebGLUniformLocation | null = null;

  return {
    name: 'Plasma + Color Cycling',
    resolution: { width: 320, height: 200 },

    async init(glContext, audioCtx, audioDestination, incomingParams) {
      gl = glContext;
      params =
        incomingParams && Object.keys(incomingParams).length > 0
          ? (incomingParams as Demo02Params)
          : generateRandomParams();

      program = createProgram(gl, quadVertexShaderSource, plasmaFragmentShaderSource);
      quadBuffer = createFullscreenQuad(gl);
      paletteTexture = makePaletteTexture(gl, params.palette);

      aPosition = gl.getAttribLocation(program, 'aPosition');
      uTime = gl.getUniformLocation(program, 'uTime');
      uA = gl.getUniformLocation(program, 'uA');
      uB = gl.getUniformLocation(program, 'uB');
      uC = gl.getUniformLocation(program, 'uC');
      uD = gl.getUniformLocation(program, 'uD');
      uZoom = gl.getUniformLocation(program, 'uZoom');
      uCycleSpeed = gl.getUniformLocation(program, 'uCycleSpeed');
      uPalette = gl.getUniformLocation(program, 'uPalette');

      audioHandle = startMusic(audioCtx, audioDestination, params);
    },

    render(time) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(program);
      bindFullscreenQuad(gl, quadBuffer, aPosition);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uA, params.a);
      gl.uniform1f(uB, params.b);
      gl.uniform1f(uC, params.c);
      gl.uniform1f(uD, params.d);
      gl.uniform1f(uZoom, params.zoom);
      gl.uniform1f(uCycleSpeed, params.cycleSpeed);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, paletteTexture);
      gl.uniform1i(uPalette, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },

    dispose() {
      audioHandle?.stop();
      gl.deleteProgram(program);
      gl.deleteBuffer(quadBuffer);
      gl.deleteTexture(paletteTexture);
    },
  };
}
